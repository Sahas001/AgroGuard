# AgroGuard: Backend

Flask API that serves the trained YOLOv8 classifier in `models/best.pt`. It recognises 14 corn, potato, rice and wheat leaf conditions plus an "invalid" class for images that aren't a supported crop leaf. Disease descriptions and treatments come from `data/disease_treatments.json`.

## Running

-   **Development:** `python main.py` (http://127.0.0.1:5000)
-   **Production:** `docker build -t agroguard-backend . && docker run -p 8000:8000 agroguard-backend`
    (Gunicorn, CPU-only PyTorch). Without Docker: `gunicorn main:app --bind 0.0.0.0:8000 --threads 4 --timeout 120`.

## Environment Variables

| Variable          | Default          | Purpose                                                              |
| ----------------- | ---------------- | -------------------------------------------------------------------- |
| `PORT`            | `5000` / `8000`  | Port to listen on (`python main.py` / Docker)                        |
| `CORS_ORIGINS`    | `*`              | Comma-separated frontend origins allowed to call the API             |
| `SECRET_KEY`      | random           | Flask secret key                                                     |
| `MAX_UPLOAD_MB`   | `10`             | Largest accepted image                                               |
| `WEB_CONCURRENCY` | `1`              | Gunicorn workers (Docker). Each worker loads its own copy of the model |
| `MIN_CONFIDENCE`  | `0.5`            | Predictions below this probability are rejected as uncertain         |
| `FLASK_DEBUG`     | `0`              | Set to `1` for Flask debug mode with `python main.py`                |

## Endpoints

#### `/` `[GET]`

**Request**

```json
{}
```

**Response**

```json
{
    "status": true,
    "message": "Connected to the server."
}
```
_StatusCode = 200_

#### `/disease/predict` `[POST]`

| Parameter(s) | MimeType              |
| ------------ | --------------------- |
| `Form`       | `multipart/form-data` |
| `image`      | `image/jpeg`, `image/png`, `image/webp`, `image/bmp` |

**Request**

```json
{
    "image": "FileData,image/*"
}
```

**Response**

-   On success (`200`)

    ```json
    {
        "status": true,
        "data": {
            "class": "Potato___Late_Blight",
            "species": "potato",
            "disease": "Late Blight",
            "healthy": false,
            "confidence": 0.9987,
            "descriptions": {
                "symptoms": "string",
                "conditions": "string",
                "pathogen": "string"
            },
            "treatments": {
                "Treatment name": "string"
            }
        }
    }
    ```

    For a healthy leaf, `healthy` is `true`, `disease` is `"Healthy"` and `treatments` holds general care tips.

-   On failure

    ```json
    {
        "status": false,
        "reason": "invalid",
        "message": "This doesn't look like a corn, potato, rice or wheat leaf."
    }
    ```

-   Status codes

    | StatusCode | Meaning                                                                 |
    | ---------- | ----------------------------------------------------------------------- |
    | 200        | Success                                                                 |
    | 400        | No image in the request                                                 |
    | 413        | Image too large                                                         |
    | 415        | Not a JPG, PNG, WEBP or BMP image                                       |
    | 422        | Image couldn't be analyzed. `reason` says why (see below)               |

    `reason` values for `422`:

    | reason       | Meaning                                                      |
    | ------------ | ------------------------------------------------------------ |
    | `invalid`    | The model classified the image as not a supported crop leaf |
    | `uncertain`  | The top prediction's confidence is below `MIN_CONFIDENCE`    |
    | `unknown`    | The predicted class has no entry in the treatment data       |
    | `unreadable` | The file couldn't be decoded as an image                     |
