# AgroGuard: Image-Based Plant Disease Detection

**Try it live: [sahas001.github.io/agroguard](https://sahas001.github.io/agroguard/)**

AgroGuard is a web application that identifies diseases in crop leaves from a single photo and recommends how to treat and prevent them. A farmer, agronomist or student uploads a picture of a corn, potato, rice or wheat leaf, and a YOLOv8 image classifier names the disease (or confirms the leaf is healthy). The app then shows the symptoms, the conditions that favour the disease, its cause, and recommended treatment and prevention steps.

It was built as a final-year Bachelor of Engineering in Computer project at United Technical College, Pokhara University, Nepal (June 2024).

![AgroGuard detecting late blight on a potato leaf](docs/images/screenshot.jpg)

## Why

Plant diseases cut crop yields and farmers' incomes, and spotting them by eye is slow and error-prone, especially where expert agronomists are hard to reach. AgroGuard aims to:

-   give farmers a simple interface they can use without training
-   detect plant diseases and pests early, while they can still be managed
-   recommend preventive measures and treatments for each disease

## Features

-   **Disease detection from a photo**: upload, drag and drop, or paste a leaf image.
-   **Treatment and prevention advice**: recommended actions, plus symptoms, favourable conditions and cause for each disease.
-   **Confidence score**: shows how sure the model is, and asks for a better photo when it isn't sure.
-   **Rejects non-leaf photos**: the model has an "invalid" class for images that aren't a supported crop leaf.
-   **Works on phones**: responsive layout, light and dark themes, and installable as a Progressive Web App.

## Supported crops and diseases

| Crop   | Conditions detected                                   |
| ------ | ----------------------------------------------------- |
| Corn   | Common Rust, Gray Leaf Spot, Northern Leaf Blight, Healthy |
| Potato | Early Blight, Late Blight, Healthy                    |
| Rice   | Brown Spot, Leaf Blast, Hispa (insect pest), Healthy  |
| Wheat  | Brown Rust, Yellow Rust, Healthy                      |

## How it works

<img src="docs/images/system-flow.png" alt="System flow: upload image, YOLOv8 classifies it, then show the disease name, causes and solution, or a message if no match is found" width="260" align="right" />

1. The user uploads a leaf photo in the React frontend.
2. The Flask backend runs the YOLOv8 classifier on the image.
3. If the model recognises the leaf with enough confidence, the backend looks up the disease in its treatment database and returns the name, description and recommended treatments.
4. Otherwise it returns a message explaining why the image couldn't be analyzed, for example that it isn't a crop leaf or the model isn't confident enough.

<br clear="right" />

## The model

### Dataset

-   About **10,000 leaf images** of corn (maize), potato, rice and wheat, collected from public Kaggle datasets.
-   Images were labelled and organised with **Roboflow**, then split **70% training, 20% validation and 10% testing**.
-   The data is arranged in the folder-per-class layout that Ultralytics YOLO classification expects.

### Training

<img src="docs/images/training-pipeline.png" alt="Training pipeline: data collection, data preparation, YOLOv8, training, loss function, validation, testing, deployment" width="300" align="right" />

-   Model: **YOLOv8n-cls**, pretrained on ImageNet and fine-tuned with the Ultralytics Python package.
-   100 epochs at 224 x 224 pixels, batch size 16.
-   During training, validation top-1 accuracy rose from 88.2% to **96.8%**. Top-5 accuracy reached 100%.

<br clear="right" />

### Results

Accuracy of the deployed model on the held-out test images, per crop:

| Crop   | Test images | Top-1 accuracy |
| ------ | ----------: | -------------: |
| Corn   |         280 |          99.6% |
| Potato |         173 |           100% |
| Rice   |         217 |          76.5% |
| Wheat  |         248 |           100% |
| **All**|     **918** |      **94.3%** |

Corn, potato and wheat are recognised almost perfectly. Rice is the hardest crop, because brown spot, leaf blast and healthy rice leaves look alike at low resolution. The test set also contains 82 rice neck blast images, which aren't included above: neck blast has treatment information in the app, but the deployed model wasn't trained on it.

## Tech stack

| Part              | Technologies                                               |
| ----------------- | ---------------------------------------------------------- |
| Model             | Python, PyTorch, Ultralytics YOLOv8, Roboflow              |
| Backend           | Flask, Gunicorn, Docker, hosted on Render                  |
| Frontend          | React, TypeScript, Vite, Tailwind CSS, hosted on GitHub Pages |
| Design and tools  | Figma, Visual Studio Code, PyCharm                         |

## Project structure

| Folder              | What's inside                                                                     |
| ------------------- | --------------------------------------------------------------------------------- |
| `Backend/`          | Flask API, the trained model (`models/best.pt`) and the disease and treatment data |
| `Frontend/`         | React app                                                                         |
| `Machine-Learning/` | Training and prediction scripts, plus an earlier corn-only dataset and training run |
| `docs/images/`      | Images used in this README                                                        |

## Running locally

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
    npm run dev                # http://localhost:5173, requests to /api go to the backend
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
    The image uses CPU-only PyTorch (about 2 GB on disk) and runs Gunicorn on `$PORT` (default 8000). One worker uses about 300 MB of RAM, so a 512 MB instance is enough. See [Backend/README.md](Backend/README.md) for the API and environment variables.

2. **Frontend: GitHub Pages**, via `.github/workflows/react-page.yml`.
    - In the repo's Settings > Pages, set the source to **GitHub Actions**.
    - In Settings > Secrets and variables > Actions > **Variables**, add `VITE_API_URL` with your backend's URL.
    - Push to `main` (or run the workflow manually). The site is published at `https://<user>.github.io/AgroGuard/`. Here, [sahas001.github.io/agroguard](https://sahas001.github.io/agroguard/) redirects to it.

    To host it elsewhere, run `VITE_API_URL=<backend url> npm run build` and serve `Frontend/dist`. Set `VITE_BASE_PATH` if it isn't served from `/`.

## Limitations

-   Only the 4 crops and conditions listed above are recognised. Other plants or diseases are rejected or may be misclassified.
-   Accuracy is lower for rice, and best with a close-up of a single, well-lit leaf.
-   AgroGuard is a decision aid, not a diagnosis. Confirm serious outbreaks with a local agricultural extension officer before treating.

## Team

-   [Sachin Acharya](https://github.com/sachin-acharya-projects)
-   [Sahas Timilsina](https://github.com/Sahas001)
-   [Prasiddha Sharma](https://github.com/godrock44)
-   Aviket Gurung
-   Susan Neupane

Bachelor of Engineering in Computer, United Technical College, Faculty of Science and Technology, Pokhara University, Nepal.

## Contributing

Contributions are welcome. Fork the repository, create a branch, make your changes, and open a pull request.

## Acknowledgements

-   [Ultralytics YOLOv8](https://github.com/ultralytics/ultralytics) for the classification model and training tools
-   [Roboflow](https://roboflow.com/) for dataset labelling and splitting
-   The authors of the public Kaggle plant disease datasets used for training
