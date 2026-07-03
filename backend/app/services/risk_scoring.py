from dataclasses import dataclass


@dataclass(frozen=True)
class RiskAssessment:
    score: int
    prediction: str
    category: str


def score_features(features: dict[str, int | float]) -> RiskAssessment:
    score = 0
    score += 40 if features["uses_ip_address"] else 0
    score += 35 if features["uses_private_ip"] else 0
