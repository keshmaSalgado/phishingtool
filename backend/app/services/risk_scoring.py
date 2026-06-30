from dataclasses import dataclass


@dataclass(frozen=True)
class RiskAssessment:
    score: int
    prediction: str
