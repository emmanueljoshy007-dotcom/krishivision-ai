# KrishiVision AI — Dataset Guide (Phase 3)

## 1. Current Dataset Status
Right now, `ai-service/data/raw/` and `ai-service/models/` are **empty** — no trained model exists yet, and KrishiVision AI **never** fabricates accuracy numbers or fake predictions.

## 2. Important Finding About Public Datasets
Do **not** assume PlantVillage alone solves KrishiVision AI:
- **PlantVillage** focuses mostly on temperate crops (tomato, potato, apple, grape, etc.) with lab-style plain backgrounds. It does **not** cover the full Kerala set of **Banana**, **Coconut**, and **Black Pepper** diseases.
- **PlantDoc** adds real-field backgrounds but still has limited coverage for tropical Kerala plantation crops.

To build a reliable B.Tech final-year model for Kerala, combine:
1. **Verified open agricultural repositories** (check license & label quality carefully before downloading — e.g. Mendeley Data, Zenodo, Kaggle peer-reviewed Banana / Coconut / Black Pepper leaf datasets).
2. **Real Kerala farm photographs** collected with smartphone cameras under daylight and varied backgrounds, verified by an agricultural student/officer/extension reference.
3. **An `Unknown___Other` or out-of-distribution validation set** (random non-leaf photos, soil, walls, other crops) to test confidence thresholding.

## 3. Recommended Folder Layout
Place downloaded & verified class folders under `ai-service/data/raw/` using `<Crop>___<Disease>` naming so the FastAPI service automatically parses crop & disease labels:

```text
ai-service/data/raw/
├── Banana___Healthy/
├── Banana___Sigatoka_Leaf_Spot/
├── Banana___Panama_Wilt/
├── Banana___Bunchy_Top/
├── Coconut___Healthy/
├── Coconut___Bud_Rot/
├── Coconut___Root_Wilt/
├── Coconut___Gray_Leaf_Spot/
├── Black_Pepper___Healthy/
├── Black_Pepper___Quick_Wilt/
├── Black_Pepper___Slow_Wilt/
└── Black_Pepper___Anthracnose/
```

### Preventing Data Leakage (Farm/Plant Grouping)
If you take 5 photos of the same diseased plant, name them with a shared prefix before `__`:
```text
thrissur_farm01_plant03__01.jpg
thrissur_farm01_plant03__02.jpg
```
`ml/prepare_dataset.py` automatically keeps **all** photos sharing that prefix inside the **same** split (`train`, `val`, or `test`) AND removes exact SHA-256 duplicates across folders.

## 4. Exact Step-by-Step Commands
Run inside PowerShell from `d:\KRISHIVISION\ai-service`:

### Step A — Install ML training dependencies
*(Verified available for Python 3.14 on PyPI: `tensorflow 2.22.0`, `scikit-learn 1.10.0`, `opencv-python-headless 5.1.0.95`)*
```powershell
.\.venv\Scripts\Activate.ps1
pip install -r requirements-ml.txt
```

### Step B — Inspect your raw dataset first
```powershell
python ml/prepare_dataset.py --inspect-only
```

### Step C — Build leakage-safe train / val / test splits (70 / 15 / 15)
```powershell
python ml/prepare_dataset.py --raw-dir data/raw --out-dir data/processed --seed 42
```
Outputs:
- `data/processed/train/`, `val/`, `test/`
- `data/processed/dataset_report.json`
- `models/labels.json`

### Step D — Train EfficientNet-B0 (Transfer Learning + Fine-Tuning)
```powershell
python ml/train.py --data-dir data/processed --epochs-head 10 --epochs-finetune 15 --model-version efficientnetb0-v1.0
```
Outputs:
- `models/krishivision_efficientnetb0.keras`
- `models/training_history.json`
- `models/training_curves.png`
- `models/model_metadata.json`

### Step E — Evaluate on held-out Test split
```powershell
python ml/evaluate.py --data-dir data/processed --threshold 0.70
```
Outputs:
- `models/evaluation_report.json` (accuracy, macro/weighted precision, recall, F1, selective accuracy at threshold)
- `models/confusion_matrix.png`

### Step F — Test a single image via CLI & restart FastAPI
```powershell
python ml/predict_cli.py path\to\test_leaf.jpg --crop Banana
```
Once `models/krishivision_efficientnetb0.keras` and `models/labels.json` exist, restart the FastAPI service — `GET /ai/health` will automatically switch to `modelLoaded: true` and `modelEvaluated: true`!
