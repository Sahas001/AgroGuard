from ultralytics.engine.results import Results
from flask import Flask, jsonify, request
from flask_cors import CORS
from utils import isFileAllowed
from typing import Dict, Any
from models import model
from pathlib import Path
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


def predict_image(image_src: str, confidence: float = 0.5) -> str | None:
    """Predict class from the image using the custom trained model.

    Args:
        image_src (str): Path to the image which is to be predicted.

    Returns:
        str | None: Classname of the predicted image.
    """
    with _model_lock:
        results: list[Results] = model(image_src, verbose=False)

    for result in results:
        probs = result.probs
        classes: Dict[int, str | Any] = result.names

        class_ = classes.get(probs.top1, None)
        if isinstance(class_, str):
            return class_ if probs.top1conf > confidence else None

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
            disease_id = predict_image(tmp.name)
        except Exception:
            app.logger.exception("Prediction failed")
            disease_id = None

    if disease_id is None:
        return (
            jsonify(
                {
                    "status": False,
                    "message": "Cannot predict the disease in the image.",
                }
            ),
            422,
        )

    if "Healthy" in disease_id:
        return jsonify({"status": True, "data": {"status": "healthy"}})

    return jsonify({"status": True, "data": DISEASE_TREATMENTS[disease_id]}), 200


if __name__ == "__main__":
    # Local development only. In production run it with gunicorn (see Dockerfile).
    app.run(
        host=os.environ.get("HOST", "127.0.0.1"),
        port=int(os.environ.get("PORT", "5000")),
        debug=os.environ.get("FLASK_DEBUG", "0") == "1",
    )
