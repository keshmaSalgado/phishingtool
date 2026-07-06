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
