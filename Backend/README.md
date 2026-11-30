# AgroGuard: Backend

Flask API that serves the trained YOLOv8 classifier in `models/best.pt`.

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

-   On Failure

    ```json
    {
        "status": false,
        "message": "string"
    }
    ```

-   On Success

    ```json
    {
        "status": true,
        "data": {
            "disease": "string", // Disease name,
            "treatments": ["string"] // List of treatments
        }
    }
    ```

-   Expected StatusCode and their meanings.

    | StatusCode | Meaning                |
    | ---------- | ---------------------- |
    | 400        | Bad Request            |
    | 200        | Success                |
    | 413        | Image Too Large        |
    | 415        | Unsupported Media Type |
    | 422        | Cannot Predict Disease |

    _Appropriate reason for the StatusCode will be sent as response under key `message`_
