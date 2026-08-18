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

    assert analyzed.normalized_url == "http://redacted@example.com/path"
    assert analyzed.original_url == "HTTP://redacted@ExAmPlE.com:80/path"
    assert analyzed.features["has_at_symbol"] == 1
    assert "secret" not in analyzed.normalized_url


def test_https_does_not_reduce_risk_score() -> None:
    http = analyze_url("http://accounts-login.example.com/verify").features
    https = analyze_url("https://accounts-login.example.com/verify").features

    assert score_features(http).score == score_features(https).score


def test_identifies_ip_shortener_and_risky_extension() -> None:
    analyzed = analyze_url("http://192.0.2.4/signin/update.exe")

    assert analyzed.features["uses_ip_address"] == 1
    assert analyzed.features["suspicious_extension"] == 1
    assert analyzed.indicators


def test_risk_categories_follow_documented_thresholds() -> None:
    safe = score_features(analyze_url("https://example.com").features)
    risky = score_features(analyze_url("https://127.0.0.1/login@example.com").features)

    assert (safe.score, safe.prediction, safe.category) == (0, "safe", "low")
    assert risky.score >= 60
    assert risky.prediction == "phishing"
    assert risky.category in {"high", "critical"}


def test_local_hostname_is_flagged_as_nonpublic() -> None:
    analyzed = analyze_url("http://metadata.google.internal/latest")

    assert analyzed.features["uses_local_hostname"] == 1
    assert any("local or reserved" in item for item in analyzed.indicators)
