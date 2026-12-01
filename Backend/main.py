from ultralytics.engine.results import Results
from flask import Flask, jsonify, request
from flask_cors import CORS
from utils import isFileAllowed
from typing import Dict, Any
from models import model
from pathlib import Path
import numpy as np
import tempfile
import threading
import json
import os

BASE_DIR = Path(__file__).resolve().parent

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", os.urandom(32))
app.config["MAX_CONTENT_LENGTH"] = int(os.environ.get("MAX_UPLOAD_MB", "10")) * 1024 * 1024

# Comma-separated list of allowed frontend origins, e.g.
# "https://sahas001.github.io,http://localhost:5173". Defaults to any origin.
CORS(app, origins=os.environ.get("CORS_ORIGINS", "*").split(","))

with open(BASE_DIR / "data" / "disease_treatments.json") as json_file:
    DISEASE_TREATMENTS: Dict[str, Any] = json.load(json_file)

# The YOLO predictor is not thread-safe, so only one prediction runs at a time
# per worker process.
_model_lock = threading.Lock()

# The first prediction sets up the predictor and takes several seconds; do it
# at startup so the first user request is fast.
model(np.zeros((224, 224, 3), dtype=np.uint8), verbose=False)


# A few classes in the trained model are named differently from the keys in
# disease_treatments.json.
CLASS_ALIASES: Dict[str, str] = {
    "Potato Early blight": "Potato___Early_Blight",
    "Potato Late blight": "Potato___Late_Blight",
    "Potato healthy": "Potato___Healthy",
}

# The model's class for photos that aren't a supported crop leaf.
INVALID_CLASS = "Invalid"

# Predictions below this probability are reported as "can't tell".
MIN_CONFIDENCE = float(os.environ.get("MIN_CONFIDENCE", "0.5"))


def predict_image(image_src: str) -> tuple[str, float] | None:
    """Predict class from the image using the custom trained model.

    Args:
        image_src (str): Path to the image which is to be predicted.

    Returns:
        tuple[str, float] | None: Class name (as used in disease_treatments.json)
        and its probability, or None if the image couldn't be classified.
    """
    with _model_lock:
        results: list[Results] = model(image_src, verbose=False)

    for result in results:
        probs = result.probs
        classes: Dict[int, str | Any] = result.names

        class_ = classes.get(probs.top1, None)
        if not isinstance(class_, str):
            return None
        return CLASS_ALIASES.get(class_, class_), float(probs.top1conf)

    return None


@app.errorhandler(404)
def handlePageMissing(e):
    return jsonify({"status": False, "message": "Not found."}), 404


@app.errorhandler(413)
def handleTooLarge(e):
    return jsonify({"status": False, "message": "Image is too large."}), 413


@app.route("/")
def home():
    return jsonify({"status": True, "message": "Connected to the server."}), 200


@app.route("/disease/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return (
            jsonify(
                {"status": False, "message": "No file part is attached to the request."}
            ),
            400,
        )

    file = request.files["image"]
    if file.filename == "":
        return (
            jsonify(
                {
                    "status": False,
                    "message": "Please select an image before sending the request.",
                }
            ),
            400,
        )

    if not (
        file
        and "image" in (file.mimetype or "").lower()
        and isFileAllowed(file.filename)
    ):
        return (
            jsonify(
                {
                    "status": False,
                    "message": "Only JPG, PNG, WEBP and BMP images are allowed to upload.",
                }
            ),
            415,
        )

    suffix = "." + file.filename.rsplit(".", 1)[1].lower()
    # Each request gets its own temp file, which is removed after prediction.
    with tempfile.NamedTemporaryFile(suffix=suffix) as tmp:
        file.save(tmp)
        tmp.flush()
        try:
            prediction = predict_image(tmp.name)
        except Exception:
            app.logger.exception("Prediction failed")
            prediction = None

    def cannot_predict(reason: str, message: str):
        return jsonify({"status": False, "reason": reason, "message": message}), 422

    if prediction is None:
        return cannot_predict("unreadable", "Cannot read this image. Try another photo.")

    disease_id, confidence = prediction
    if disease_id == INVALID_CLASS:
        return cannot_predict(
            "invalid",
            "This doesn't look like a corn, potato, rice or wheat leaf.",
        )
    if confidence < MIN_CONFIDENCE:
        return cannot_predict(
            "uncertain",
            "Cannot identify the disease in this image with enough confidence.",
        )
    if disease_id not in DISEASE_TREATMENTS:
        app.logger.warning("No treatment data for class %s", disease_id)
        return cannot_predict("unknown", "This disease is not in our database yet.")

    data = {
        **DISEASE_TREATMENTS[disease_id],
        "class": disease_id,
        "healthy": disease_id.endswith("Healthy"),
        "confidence": round(confidence, 4),
    }
    return jsonify({"status": True, "data": data}), 200


if __name__ == "__main__":
    # Local development only. In production run it with gunicorn (see Dockerfile).
    app.run(
        host=os.environ.get("HOST", "127.0.0.1"),
        port=int(os.environ.get("PORT", "5000")),
        debug=os.environ.get("FLASK_DEBUG", "0") == "1",
    )
