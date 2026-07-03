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
    score += 30 if features["uses_local_hostname"] else 0
    score += min(int(features["suspicious_keyword_count"]), 3) * 10
    score += 25 if features["has_at_symbol"] else 0
    score += 25 if features["uses_shortener"] else 0
    score += 14 if features["suspicious_extension"] else 0
    score += 15 if features["unusual_domain_structure"] else 0
    score += 15 if features["subdomain_count"] >= 4 else 0
    score += 8 if features["hyphen_count"] >= 3 else 0
    score += 8 if features["url_length"] >= 75 else 0
    score += 14 if features["url_length"] >= 150 else 0
    score += 8 if features["query_parameter_count"] >= 6 else 0
    score += 10 if features["special_character_count"] >= 8 else 0
    score += 5 if features["has_nonstandard_port"] else 0
    score = min(score, 100)

    prediction = "safe" if score < 30 else "suspicious" if score < 60 else "phishing"
    category = (
        "low" if score < 30 else "medium" if score < 60 else "high" if score < 80 else "critical"
    )
    return RiskAssessment(score=score, prediction=prediction, category=category)
