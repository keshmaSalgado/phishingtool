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
    required = {"url", "label"}
    if not required.issubset(frame.columns):
        raise ValueError("CSV must contain 'url' and 'label' columns")
    examples: dict[str, tuple[list[float], str]] = {}
    for row_number, row in frame.iterrows():
        try:
            analyzed = analyze_url(str(row["url"]))
            label = _label(row["label"])
        except (InvalidURL, ValueError) as exc:
            raise ValueError(f"Invalid dataset row {row_number + 2}: {exc}") from exc
        existing = examples.get(analyzed.normalized_url)
        if existing and existing[1] != label:
            raise ValueError(f"Conflicting labels for normalized URL at row {row_number + 2}")
        examples[analyzed.normalized_url] = (
            [float(analyzed.features[name]) for name in FEATURE_ORDER],
            label,
        )
    if len(examples) < 4:
        raise ValueError("At least four unique labeled URLs are required")
    rows = list(examples.values())
    return [features for features, _ in rows], [label for _, label in rows], list(examples)


def _evaluate(model: Any, x_test: list[list[float]], y_test: list[str]) -> dict[str, Any]:
    predicted = model.predict(x_test)
    labels = sorted(set(y_test) | set(predicted))
    metrics: dict[str, Any] = {
        "accuracy": float(accuracy_score(y_test, predicted)),
        "precision_macro": float(
            precision_score(y_test, predicted, average="macro", zero_division=0)
        ),
        "recall_macro": float(recall_score(y_test, predicted, average="macro", zero_division=0)),
        "f1_macro": float(f1_score(y_test, predicted, average="macro", zero_division=0)),
        "labels": labels,
        "confusion_matrix": confusion_matrix(y_test, predicted, labels=labels).tolist(),
    }
    if hasattr(model, "predict_proba") and set(y_test) == set(model.classes_):
        probabilities = model.predict_proba(x_test)
        if len(model.classes_) == 2:
            positive_label = model.classes_[1]
            metrics["roc_auc"] = float(
                roc_auc_score(
                    [int(label == positive_label) for label in y_test],
                    probabilities[:, 1],
                )
            )
        else:
            metrics["roc_auc_ovr_macro"] = float(
                roc_auc_score(
                    y_test,
                    probabilities,
                    labels=model.classes_,
                    multi_class="ovr",
                    average="macro",
                )
            )
    return metrics


def train(data_path: Path, model_path: Path) -> dict[str, Any]:
    raw_bytes = data_path.read_bytes()
    frame = pd.read_csv(data_path)
    features, labels, normalized_urls = _dataset_features(frame)
    label_counts = pd.Series(labels).value_counts()
    if label_counts.min() < 2:
        raise ValueError(
            "Every class must contain at least two unique URLs for stratified evaluation"
        )

    class_count = len(label_counts)
    test_count = max(class_count, math.ceil(len(labels) * 0.2))
    if len(labels) - test_count < class_count:
        raise ValueError("Dataset is too small to keep every class in both train and test splits")
    x_train, x_test, y_train, y_test = train_test_split(
        features,
        labels,
        test_size=test_count,
        random_state=42,
        stratify=labels,
    )

    candidates = {
        "random_forest": RandomForestClassifier(
            n_estimators=300,
            max_features="sqrt",
            class_weight="balanced",
            random_state=42,
            n_jobs=-1,
        ),
        "decision_tree": DecisionTreeClassifier(
            max_depth=12,
            class_weight="balanced",
            random_state=42,
        ),
    }
    evaluated = {}
    for name, model in candidates.items():
        model.fit(x_train, y_train)
        evaluated[name] = _evaluate(model, x_test, y_test)
    winner_name = max(evaluated, key=lambda name: evaluated[name]["f1_macro"])
    winner = candidates[winner_name]
    winner.fit(features, labels)
    model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {
            "model": winner,
            "feature_order": list(FEATURE_ORDER),
            "classes": list(winner.classes_),
            "selected_model": winner_name,
            "evaluation": evaluated,
            "dataset_sha256": hashlib.sha256(raw_bytes).hexdigest(),
            "dataset_rows": len(normalized_urls),
        },
        model_path,
    )
    return {
        "selected_model": winner_name,
        "evaluation": evaluated,
        "dataset_rows": len(normalized_urls),
        "dataset_sha256": hashlib.sha256(raw_bytes).hexdigest(),
        "model_path": str(model_path),
    }


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Train and evaluate URL classifiers from real labeled CSV data."
    )
    parser.add_argument("--data", type=Path, default=settings.training_data_path)
    parser.add_argument("--output", type=Path, default=settings.model_path)
    args = parser.parse_args()
    if args.data is None:
        parser.error("Provide --data or set TRAINING_DATA_PATH to a real labeled CSV.")
    report = train(args.data, args.output)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
