from app.services import prediction_service
from app.services.url_analyzer import analyze_url


class SafeClassifier:
    classes_ = ["safe", "phishing"]

    def predict(self, rows: list[list[float]]) -> list[str]:
        return ["safe"]

    def predict_proba(self, rows: list[list[float]]) -> list[list[float]]:
        return [[0.99, 0.01]]


