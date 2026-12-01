# AgroGuard: Plant-based Disease Detection System

AgroGuard is an innovative deep-learning-based application designed to identify various diseases affecting plants. By leveraging advanced image processing techniques, it swiftly detects diseases, enabling timely intervention to protect crops. AgroGuard not only identifies diseases but also provides comprehensive information on cures, prevention strategies, and treatments, empowering users to take proactive measures to safeguard their crops.

## Key Features

-   **Disease Identification:** A YOLOv8 image classifier trained on maize leaves detects Common Rust, Gray Leaf Spot and Northern Leaf Blight (or a healthy leaf). It scores 98.7% top-1 accuracy on the 385-image test set.
-   **Comprehensive Information:** Offers detailed insights into identified diseases, including recommended cures, prevention methods, and treatments.
-   **User-Friendly Interface:** An installable React (PWA) frontend for uploading leaf photos and reading results.
-   **API:** A Flask API serves the trained model.

## Technologies Used

-   **Python / Ultralytics YOLOv8:** Model training and inference.
-   **Flask + Gunicorn:** Prediction API (`Backend/`).
-   **React + Vite + Tailwind:** Frontend (`Frontend/`).

## Project Layout

| Folder              | What's inside                                                         |
| ------------------- | --------------------------------------------------------------------- |
| `Backend/`          | Flask API, the trained model (`models/best.pt`) and treatment data    |
| `Frontend/`         | React app                                                             |
| `Machine-Learning/` | Training script, dataset and training run outputs                     |

## Running Locally

1. **Clone the repository**
    ```
    git clone https://github.com/Sahas001/AgroGuard.git
    cd AgroGuard
    ```
2. **Backend** (Python 3.10+)
    ```
    cd Backend
    python -m venv venv
    source venv/bin/activate   # Windows: venv\Scripts\activate
    pip install torch==2.15.0 torchvision==0.29.2 --index-url https://download.pytorch.org/whl/cpu
    pip install -r requirements.txt
    python main.py             # http://127.0.0.1:5000
    ```
3. **Frontend** (Node 20+), in a second terminal
    ```
    cd Frontend
    npm install
    npm run dev                # requests to /api are proxied to the backend
    ```

`make server` and `make client` from the repo root do the same once dependencies are installed.

## Deployment

The backend and frontend are deployed separately.

1. **Backend: Render (free) or any host that runs Docker.**

    **Render:** the repo includes a [`render.yaml`](render.yaml) Blueprint. In the Render Dashboard choose **New > Blueprint**, connect this repo, and apply it. Render builds `Backend/Dockerfile` on the free plan and redeploys when `Backend/` changes on `main`. Free instances sleep after 15 minutes without traffic, so the first request after that takes about a minute.

    **Anywhere else with Docker:**
    ```
    cd Backend
    docker build -t agroguard-backend .
    docker run -p 8000:8000 -e CORS_ORIGINS=https://sahas001.github.io agroguard-backend
    ```
    The image uses CPU-only PyTorch (about 2 GB on disk) and runs Gunicorn on `$PORT` (default 8000). One worker uses about 300 MB of RAM, so a 512 MB instance is enough. See [Backend/README.md](Backend/README.md) for environment variables.

2. **Frontend: GitHub Pages**, via `.github/workflows/react-page.yml`.
    - In the repo's Settings > Pages, set the source to **GitHub Actions**.
    - In Settings > Secrets and variables > Actions > **Variables**, add `VITE_API_URL` with your backend's URL.
    - Push to `main` (or run the workflow manually). The site is published at `https://<user>.github.io/AgroGuard/`.

    To host it elsewhere, run `VITE_API_URL=<backend url> npm run build` and serve `Frontend/dist`. Set `VITE_BASE_PATH` if it isn't served from `/`.

## Usage

1. **Upload Images:** Upload images of plants with suspected diseases.
2. **View Results:** AgroGuard will swiftly process the images and provide information on identified diseases along with recommended actions.
3. **Take Action:** Based on the provided insights, take necessary actions such as applying cures, implementing prevention measures, or treatments to protect your crops.

## AgroGuard Contributor

-   [**Sachin Acharya**](https://github.com/sachin-acharya-projects)
-   [**Sahas Timilsina**](https://github.com/Sahas001)
-   **Aviket Gurung**
-   [**Prasiddha Sharma**](https://github.com/godrock44)

## Contributing

Contributions to AgroGuard are welcome! Here's how you can contribute:

-   Fork the repository.
-   Create a new branch.
-   Make your contributions.
-   Submit a pull request.

<!-- ## License

This project is licensed under the [MIT License](LICENSE). -->

## Acknowledgements

-   Special thanks to the developers and contributors of YOLO, Node.js, Express, React, and Flask for their invaluable contributions to the open-source community.
