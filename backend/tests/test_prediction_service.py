from app.services import prediction_service
from app.services.url_analyzer import analyze_url


class SafeClassifier:
    classes_ = ["safe", "phishing"]

    def predict(self, rows: list[list[float]]) -> list[str]:
        return ["safe"]

    def predict_proba(self, rows: list[list[float]]) -> list[list[float]]:
        return [[0.99, 0.01]]


def test_model_cannot_override_a_more_severe_rule_assessment(monkeypatch) -> None:
    monkeypatch.setattr(prediction_service, "_load_model", lambda: SafeClassifier())
    features = analyze_url("http://metadata.google.internal/latest").features

    assessment, confidence, confidence_kind, model_prediction, influences = (
        prediction_service.predict(features)
    )

    assert assessment.prediction == "suspicious"
    assert assessment.score >= 30
    assert confidence == 0.99
    assert confidence_kind == "model"
    assert model_prediction == "safe"
    assert influences == []
