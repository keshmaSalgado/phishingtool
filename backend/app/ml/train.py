import argparse
import hashlib
import json
import math
from pathlib import Path
from typing import Any

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

from app.core.config import settings
from app.services.prediction_service import FEATURE_ORDER
from app.services.url_analyzer import InvalidURL, analyze_url

LABELS = {
    "safe": "safe",
    "legitimate": "safe",
    "benign": "safe",
    "good": "safe",
    "0": "safe",
    "suspicious": "suspicious",
    "phishing": "phishing",
    "malicious": "phishing",
    "bad": "phishing",
    "1": "phishing",
}


def _label(value: Any) -> str:
    normalized = str(value).strip().lower()
    if normalized not in LABELS:
        raise ValueError(f"Unsupported label {value!r}; use safe, suspicious, or phishing labels")
    return LABELS[normalized]


def _dataset_features(frame: pd.DataFrame) -> tuple[list[list[float]], list[str], list[str]]:
