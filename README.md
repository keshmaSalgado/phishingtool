# PhishShield AI

PhishShield AI is a full-stack URL triage application built with React, TypeScript, FastAPI, PostgreSQL, and scikit-learn. It combines static URL-structure analysis, explainable risk indicators, user-scoped scan history, and optional user-confirmed threat-intelligence lookups.

> **Important:** a low-risk classification is not proof that a website is safe. HTTPS is never used as evidence that a site is trustworthy. The scanner analyzes URL text and does not open or fetch the destination.

## Features

- Static URL parsing, normalization, feature extraction, rule-based risk score (0–100), and readable indicators.
- Optional Random Forest and Decision Tree training/evaluation using a real, operator-supplied labeled CSV.
- JWT authentication with Argon2 password hashes and user-specific scans.
- PostgreSQL/SQLAlchemy schema with Alembic migrations.
- Dashboard charts, scan history search and filters, individual reports, and per-scan deletion.
- Optional VirusTotal and Google Safe Browsing checks. A user must explicitly choose a provider and confirm submission for each URL.
- Responsive light and dark cybersecurity themes with a saved browser preference and a toggle on public, authentication, and workspace views.
- Separate landing, login, registration, dashboard, scanner, results, history, profile, and settings views.
- Docker Compose deployment with PostgreSQL, FastAPI, and an Nginx-served frontend.

## Architecture

```text
Browser
  React + TypeScript + Tailwind + Recharts
        │ same-origin /api (Nginx in Compose; Vite proxy in development)
        ▼
FastAPI ─────────────── PostgreSQL
  │                       SQLAlchemy + Alembic
  ├─ Static URL analysis
  ├─ Risk rules + explanations
  ├─ Optional locally loaded sklearn artifact
  └─ Explicitly requested provider checks only
```

The scanner does not resolve DNS, follow redirects, or make HTTP requests to submitted URLs. The optional provider adapters only call the provider APIs; they do not automatically run when a scan is submitted.

## Technology

| Area | Tools |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide, Framer Motion |
| API | Python, FastAPI, Pydantic, SQLAlchemy, Alembic |
| Authentication | JWT bearer tokens, Argon2 password hashing |
| ML | scikit-learn Random Forest and Decision Tree, pandas, NumPy, Joblib |
| Persistence | PostgreSQL |
| Operations | Docker Compose, Nginx, environment-based configuration |
| Tests | Pytest, Vitest, Testing Library |

## Quick start with Docker

Requirements: Docker Desktop with Docker Compose.

1. Copy `.env.example` to `.env`.
2. Replace `SECRET_KEY` and `POSTGRES_PASSWORD` with strong random values. The example values are for local development only.
3. Start the stack:

   ```powershell
   docker compose up --build
   ```

4. Open:
   - Frontend: <http://localhost:5173>
   - FastAPI documentation: <http://localhost:5173/docs>

The API is bound to `127.0.0.1:8000` for local Vite development; Nginx proxies API and documentation requests when using the Compose frontend. PostgreSQL is bound to localhost for local development. Compose applies the Alembic migration before starting the API.

To stop the stack, use `Ctrl+C`; then `docker compose down`. The named PostgreSQL and model-artifact volumes are retained unless explicitly removed.

## Local development

Use Python 3.12 or newer, Node.js 22.12+ (Node 24 is recommended), npm, and a PostgreSQL server. The checked-in `.env.example` is configured for the Compose database on `localhost:5432`; if that port is occupied, set `POSTGRES_PORT` to an available host port.

```powershell
Copy-Item .env.example .env
# Edit .env and replace SECRET_KEY and POSTGRES_PASSWORD.
py -3.12 -m pip install -r backend\requirements.txt
docker compose up -d db
py -3.12 -m alembic -c backend\alembic.ini upgrade head
py -3.12 -m uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

In another terminal:

```powershell
npm install
npm run dev
```

The Vite server runs on <http://localhost:5173> and proxies `/api`, `/docs`, `/redoc`, and `/openapi.json` to the local API at port 8000.

If Python 3.12 is not installed, use the available Python launcher version with compatible wheels (for example `py -3.14` on Windows).

## Environment configuration

`.env.example` lists supported variables. Important values:

| Variable | Purpose |
|---|---|
| `APP_ENV` | `development` or `production`; production requires a configured secret. |
| `SECRET_KEY` | JWT signing key; use a random value of at least 32 characters. |
| `DATABASE_URL` | SQLAlchemy PostgreSQL URL. Compose overrides the host with its database service. |
| `POSTGRES_PASSWORD` | Local Compose database password. Change it before deployment. |
| `POSTGRES_PORT` | Host port for the local Compose database; defaults to `5432`. |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Maximum bearer-token lifetime. |
| `FRONTEND_ORIGINS` | Comma-separated CORS origins. Restrict this to the deployed frontend origin. |
| `VIRUSTOTAL_API_KEY` | Optional server-side key; never put it in frontend configuration. |
| `GOOGLE_SAFE_BROWSING_API_KEY` | Optional server-side key; never put it in frontend configuration. |
| `MODEL_PATH` | Trusted local Joblib artifact path. No model is included by default. |
| `TRAINING_DATA_PATH` | Optional path to operator-provided labeled URL CSV data. |

The API signing key and provider keys are not compiled into the frontend. The browser keeps its short-lived bearer token in `sessionStorage`; as with any browser-stored token, an XSS vulnerability could expose it, so keep dependencies patched and preserve the restrictive content security policy.

## API

All application endpoints are under `/api`. Interactive Swagger documentation is available at `/docs`.

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Register a user; password must be at least 12 characters. |
| `POST` | `/api/auth/login` | Exchange email/password for a short-lived bearer token. |
| `GET` | `/api/auth/me` | Return the authenticated user's profile. |
| `POST` | `/api/scanner/scan` | Validate and analyze a URL; saves a scan for the authenticated user. |
| `GET` | `/api/scanner/history` | Search/filter the current user's scans with pagination. |
| `GET` | `/api/scanner/{scan_id}` | Retrieve a scan owned by the current user. |
| `DELETE` | `/api/scanner/{scan_id}` | Delete an owned scan and dependent provider results. |
| `GET` | `/api/dashboard/stats` | User-specific totals by classification. |
| `GET` | `/api/dashboard/recent-scans` | Recent user scans. |
| `GET` | `/api/dashboard/risk-distribution` | User-specific score-band distribution. |
| `GET` | `/api/dashboard/scan-history` | User-specific daily scan counts. |
| `POST` | `/api/threat-intelligence/check` | Explicitly submit a saved scan to one selected provider. |

Protected routes require `Authorization: Bearer <access_token>`. Scanner input accepts absolute HTTP(S) URLs (or a hostname, which is treated as HTTPS for parsing); non-web schemes, invalid ports, control characters, malformed domains, and URLs longer than 2048 characters are rejected. URL user-info credentials are redacted before persistence. Scan responses distinguish `confidence_kind: "heuristic"` from `"model"` and include extracted features and only the indicators actually detected. For a model-backed scan, the report also shows one-feature sensitivity probes: each non-zero input is set to zero with other inputs held fixed; these are not causal explanations and may miss feature interactions. A more severe static-rule assessment can raise the final label above the raw classifier output.

Threat-intelligence requests require a saved scan ID and `confirm_external_submission: true`. They return provider status separately from the local prediction, including `not_configured`, `not_found`, `rate_limited`, and provider failure states. Private/non-global IP literals and local/reserved hostnames are rejected. Do not submit confidential URLs: provider retention and analysis are controlled by the external provider.

## Machine-learning data and evaluation

No URL dataset, trained model, or performance numbers are bundled. The application starts with transparent rule-based scoring and labels that mode as `heuristic`. A real labeled dataset must be supplied before the ML model is enabled.

The training CSV must contain:

```csv
url,label
https://example.org/,safe
https://some-labeled-phishing-url.invalid/,phishing
```

Use a properly sourced dataset with documented provenance, collection date, label definitions, and license. Do not use synthetic/random labels as performance evidence, and do not commit datasets containing personal or restricted URLs. Accepted labels include `safe`/`legitimate`/`benign`/`good`/`0`, `suspicious`, and `phishing`/`malicious`/`bad`/`1`. Rows are URL-normalized, duplicate URLs are collapsed, and conflicting labels or invalid input rows fail training instead of being silently dropped.

With Docker, place the CSV at `data/urls.csv` and run:

```powershell
docker compose exec backend python -m app.ml.train --data /app/data/urls.csv --output /app/artifacts/model.joblib
docker compose restart backend
```

The training command makes a stratified holdout split (at least one example per class in each split), compares a class-weighted Random Forest and Decision Tree, selects by macro F1, and writes the evaluation and source-data SHA-256 into the Joblib artifact. It reports accuracy, macro precision/recall/F1, confusion matrices, and binary or multiclass ROC-AUC when applicable. It does not claim that a holdout score proves real-world performance. Training fails when the dataset is too small, labels are unsupported, or examples conflict.

### Evaluation results

**Not evaluated:** no real labeled dataset was supplied with this project. The default installation has no trained model and makes no ML performance claim. Run the training command with a documented dataset to produce actual metrics.

## Database

Alembic manages the initial schema:

- `users`: unique username/email and Argon2 password hash.
- `scans`: owner, original/redacted and normalized URL, verdict, risk score, confidence type, features, indicators, status, and timestamp.
- `threat_intelligence_results`: provider-specific result and timestamp, cascaded with the associated scan.

Foreign keys, uniqueness, risk-score constraints, and user/date indexes are included in the migration under `backend/alembic/versions/`.

## Security considerations

- **No URL fetching:** the scanner parses text only. It never follows redirects, downloads content, executes URLs, or performs DNS resolution.
- **External disclosure is opt-in:** provider checks are separate API requests requiring a positive confirmation for each saved scan. Do not check URLs containing secrets or private information.
- **Private targets:** literal non-global IPs and common local/reserved hostname suffixes are blocked for provider checks. The application does not resolve public-looking domains; do not submit a hostname that may resolve to an internal service. The provider's own handling is outside this application's control.
- **Authentication and authorization:** Argon2 hashes, expiring JWTs, and owner-scoped query filters protect scan history. SQLAlchemy parameterizes database operations.
- **Rate limits:** sensitive endpoints have per-IP limits. The default limiter is process-local; use a shared rate-limit store or an edge gateway for horizontally scaled deployments.
- **Browser and API controls:** CORS origins are configurable; security headers and a restrictive frontend CSP are configured. The API container is not published by the Compose stack.
- **Sensitive URLs:** scans are stored in the user's database history. User-info credentials are redacted, but query strings may contain sensitive tokens. Avoid submitting secrets and restrict database access/retention.
- **Model artifacts:** Joblib/pickle artifacts can execute code when loaded. Only load artifacts trained by a trusted operator; never accept uploaded model files.

## Tests and checks

```powershell
py -3.12 -m pytest -c backend\pyproject.toml backend\tests -q
py -3.12 -m ruff check backend
npm run test
npm run typecheck
npm run build
```

Backend tests use an isolated in-memory SQLite database; the deployed application uses PostgreSQL. Tests cover URL parsing and scoring, password hashing/JWTs, user-scoped API flows, and explicit/private-target threat-check behavior. Frontend tests cover the scanner form's API submission and report navigation.

## Screenshots

![PhishShield AI landing page](./docs/screenshots/landing-page.png)

The responsive application views can be previewed by running the frontend. No verdict screenshot or sample model score is committed: displayed analysis results should come from a real submitted URL and the configured scanner.
