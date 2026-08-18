import pytest

from app.services.risk_scoring import score_features
from app.services.url_analyzer import InvalidURL, analyze_url


@pytest.mark.parametrize(
    "value",
    [
        "",
        "ftp://example.com",
        "https:///missing-host",
        "http://example.com:bad",
        "https://bad host",
    ],
)
def test_rejects_invalid_urls(value: str) -> None:
    with pytest.raises(InvalidURL):
        analyze_url(value)


def test_normalizes_domain_and_redacts_userinfo() -> None:
    analyzed = analyze_url("HTTP://alice:secret@ExAmPlE.com:80/path")
