from functools import lru_cache
from pathlib import Path
from typing import Any

import joblib

from app.core.config import settings
from app.services.risk_scoring import RiskAssessment, score_features

FEATURE_ORDER = (
    "url_length",
    "host_length",
    "dot_count",
    "subdomain_count",
    "hyphen_count",
    "special_character_count",
    "uses_ip_address",
    "uses_private_ip",
    "uses_local_hostname",
    "uses_https",
    "suspicious_keyword_count",
    "has_at_symbol",
    "uses_shortener",
    "unusual_domain_structure",
    "suspicious_extension",
    "query_parameter_count",
    "has_nonstandard_port",
    "path_depth",
)


@lru_cache(maxsize=1)
def _load_model() -> Any | None:
    path = Path(settings.model_path)
    if not path.is_file():
        return None
    artifact = joblib.load(path)
    if not isinstance(artifact, dict) or artifact.get("feature_order") != list(FEATURE_ORDER):
        raise RuntimeError("The configured model artifact has an incompatible feature schema")
    return artifact["model"]


def predict(
    features: dict[str, int | float],
) -> tuple[RiskAssessment, float, str, str | None, list[str]]:
    risk = score_features(features)
    model = _load_model()
    if model is None:
        return risk, min(0.95, 0.55 + risk.score / 250), "heuristic", None, []

    row = [[float(features[name]) for name in FEATURE_ORDER]]
    model_prediction = str(model.predict(row)[0]).lower()
    aliases = {"legitimate": "safe", "benign": "safe", "malicious": "phishing"}
    model_prediction = aliases.get(model_prediction, model_prediction)
    if model_prediction not in {"safe", "suspicious", "phishing"}:
        raise RuntimeError("The configured model returned an unsupported classification")
    severity = {"safe": 0, "suspicious": 1, "phishing": 2}
    prediction = max((model_prediction, risk.prediction), key=severity.__getitem__)
    influences = []
    confidence = 0.5
    if hasattr(model, "predict_proba"):
        probabilities = model.predict_proba(row)[0]
        classes = list(model.classes_)
        prediction_index = classes.index(model_prediction)
        confidence = float(probabilities[prediction_index])
        base_score = float(probabilities[prediction_index])
        sensitivities = []
        for index, name in enumerate(FEATURE_ORDER):
            if row[0][index] == 0:
                continue
            counterfactual = [row[0].copy()]
            counterfactual[0][index] = 0
            counterfactual_score = float(model.predict_proba(counterfactual)[0][prediction_index])
            delta = base_score - counterfactual_score
            if abs(delta) >= 0.01:
                sensitivities.append((abs(delta), name, row[0][index], delta))
        sensitivities.sort(reverse=True)
        influences = [
            f"Setting {name.replace('_', ' ')} from {value:g} to 0 changed the model's "
            f"{model_prediction} score by {delta * 100:+.1f} percentage points."
            for _, name, value, delta in sensitivities[:5]
        ]
    return (
        RiskAssessment(score=risk.score, prediction=prediction, category=risk.category),
        confidence,
        "model",
        model_prediction,
        influences,
    )
