import pytest

from app.services.risk_scoring import score_features
from app.services.url_analyzer import InvalidURL, analyze_url


@pytest.mark.parametrize(
    "value",
