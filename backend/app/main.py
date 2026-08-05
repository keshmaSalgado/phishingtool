from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded

from app.api.routes import auth, dashboard, scanner, threat_intelligence
from app.core.config import settings
from app.core.limiter import limiter

app = FastAPI(
    title="PhishShield AI API",
    description=(
        "Static URL risk analysis with user-specific history. Scanning never visits submitted URLs."
    ),
    version="0.1.0",
)
app.state.limiter = limiter
app.add_exception_handler(
    RateLimitExceeded,
    lambda request, exc: JSONResponse(
        status_code=429,
