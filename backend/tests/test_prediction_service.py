from app.services import prediction_service
from app.services.url_analyzer import analyze_url


class SafeClassifier:
    classes_ = ["safe", "phishing"]

