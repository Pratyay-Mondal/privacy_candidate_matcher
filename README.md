# DatenschutzMatch — Privacy-First AI Candidate Matcher
> **100% Local LLM Resume Screening & PII Anonymization for German HR Teams (GDPR / DSGVO & EU AI Act Compliant)**

[![GDPR Compliant](https://img.shields.io/badge/GDPR%20%2F%20DSGVO-Art.%205%2C%2025%2C%2032-emerald?style=flat-square)](https://gdpr-info.eu/)
[![EU AI Act](https://img.shields.io/badge/EU%20AI%20Act-High--Risk%20Employment%20Standard-blue?style=flat-square)](https://artificialintelligenceact.eu/)
[![Local LLM](https://img.shields.io/badge/Local%20LLM-Ollama%20(Gemma%204%20%2F%20Qwen%202.5)-indigo?style=flat-square)](https://ollama.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-slate?style=flat-square)](LICENSE)

---

## 1. Executive Summary & Business Problem

German HR departments and recruitment agencies face severe operational friction when evaluating hundreds of candidate CVs:
- **Severe Time Overhead:** Manual CV screening consumes up to 70% of initial recruiting hours.
- **Strict European Data Protection (DSGVO / GDPR):** Transmitting European applicant resumes containing Personally Identifiable Information (PII) — full names, phone numbers, postal addresses, and emails — to third-party cloud APIs violates **GDPR Art. 5 (Data Minimization)**, **Art. 25 (Data Protection by Design)**, and **Art. 44 (Third-Country Transfers)**.
- **EU AI Act (High-Risk Classification):** Under Annex III of the EU AI Act, AI systems used in recruitment and candidate evaluation are categorized as **High-Risk AI Systems**, requiring transparent, bias-free scoring, audit trails, and human oversight.

**DatenschutzMatch** provides an end-to-end, on-premise solution:
1. **In-Memory PDF/TXT Extraction:** Resumes are parsed in volatile RAM without persistent file leaks.
2. **Microsoft Presidio GDPR Scrubbing Layer:** Automatically replaces German phone numbers, German 5-digit postal codes (`PLZ`), email addresses, social profile links, and candidate names with consistent pseudonym tags (`[PERSON_1]`, `[EMAIL_1]`, `[PHONE_1]`, `[LOCATION_1]`, `[URL_1]`).
3. **100% Local Inference via Ollama:** Only scrubbed, bias-free technical content is processed by a local open-weight model (`gemma4:latest` default, or `qwen2.5:7b`, `llama3.1:8b`, `mistral-nemo`). **Zero bytes leave your infrastructure.**
4. **Structured Bias-Free Ranking:** Scores technical qualifications objectively from `0` to `100`, maps matched/missing skills, produces an executive summary, and generates 3 tailored technical interview questions.
5. **Interactive Privacy Audit Diff:** Recruiters and Data Protection Officers can inspect a side-by-side comparison of the raw CV vs. the anonymized text before or after screening.
6. **Bilingual (`EN | DE`) UI & AI Output + Zero-Crash Demo Mode:** Full English/German interface and evaluation output, plus a built-in **Demo Fallback Mode** for instant testing without local model weights.

---

## 2. UI Preview

### Bias-Free Candidate Leaderboard (Local Gemma 4)
![Candidate Leaderboard](docs/screenshots/rankings.png)

### Interactive Datenschutz PII Audit Diff
![Privacy Diff Viewer](docs/screenshots/privacy_diff.png)

### Bilingual German / English Interface
![German UI](docs/screenshots/german_ui.png)

---

## 3. System Architecture

```
+-----------------------------------------------------------------------------------------+
|                                  Next.js 14 Web Frontend                                |
|  - App Router + TypeScript + Tailwind CSS + Bilingual (EN | DE) i18n Toggle             |
|  - Live Ollama Health Indicator & Local Model Switcher (gemma4:latest, qwen2.5:7b)      |
|  - Job Description Input + One-Click Sample Loader ("Werkstudent AI & Full-Stack")       |
|  - Drag & Drop Multi-Resume Uploader (.pdf / .txt) + Sample Candidate Loader            |
|  - Interactive Side-by-Side Datenschutz PII Diff Modal                                  |
|  - Candidate Ranking Leaderboard & One-Click Report Export (Markdown / JSON)            |
+--------------------------------------------+--------------------------------------------+
                                             | REST API (FormData / JSON)
                                             v
+-----------------------------------------------------------------------------------------+
|                                FastAPI Backend Service                                  |
|  - Endpoints: /api/health, /api/anonymize, /api/evaluate, /api/export                   |
|  - CORS & Error Handling Middleware                                                     |
+---------------------+---------------------------------------+---------------------------+
                      |                                       |
                      v                                       v
+-----------------------------------+       +---------------------------------------------+
|    In-Memory Text Extractor       |       |       GDPR PII Anonymization Layer          |
|    - PyPDF Stream Parser          | ----> |       - Microsoft Presidio Analyzer         |
|    - UTF-8 / Multi-Encoding Plain |       |       - Custom German Recognizers:          |
|      Text Normalization           |       |         * DE Phones (+49 / 015-017 / 089)   |
+-----------------------------------+       |         * DE Postal Codes (5-digit PLZ)     |
                                            |         * Social URLs (LinkedIn, GitHub)    |
                                            |         * Whitelist-Protected Tech Skills   |
                                            |         * Entity Consistency ([PERSON_1])   |
                                            +---------------------+-----------------------+
                                                                  |
                                                                  | Anonymized Candidate Text
                                                                  v
+-----------------------------------------------------------------------------------------+
|                          Local LLM Engine & Evaluation Service                          |
|  - Ollama REST API (http://localhost:11434)                                             |
|  - Structured Pydantic v2 JSON Schema Enforcement                                       |
|  - High-Precision Deterministic Fallback Engine (EN & DE) for zero-crash evaluation     |
+-----------------------------------------------------------------------------------------+
```

### Architectural Data Flow & Design Decisions

1. **Presentation Layer (`frontend/` — Next.js 14 App Router, TypeScript, Tailwind CSS):**
   - Communicates directly with the FastAPI backend (`:8000/api`) with CORS enabled, avoiding reverse-proxy socket timeouts on large multi-CV LLM batches.
   - Provides a persistent **`EN | DE`** language toggle (`localStorage` + `i18n.ts`), live Ollama health polling, model switching, interactive **Privacy Diff** inspection, and **Markdown/JSON** audit report export.
2. **API & Extraction Layer (`backend/app/api/routes.py`, `extractor.py`):**
   - Parses uploaded `.pdf` (via `pypdf`) and `.txt` resumes strictly in volatile memory without writing applicant files to disk.
3. **GDPR PII Anonymization Layer (`backend/app/services/anonymizer.py`):**
   - Combines **Microsoft Presidio** (`de_core_news_sm` + `en_core_web_sm` running offline) with custom German regex recognizers for `+49`/`015x–017x`/`089` phone numbers, 5-digit German postal codes (`PLZ`), street addresses, emails, and LinkedIn/GitHub/Xing URLs.
   - Protects technical terms (`Python`, `FastAPI`, `PyTorch`, `Docker`, etc.) via a domain whitelist so skills are never accidentally scrubbed, and maps repeated PII consistently (`[PERSON_1]`, `[EMAIL_1]`, etc.).
4. **Local LLM Inference & Fallback Engine (`ollama_client.py`, `evaluator.py`):**
   - Sends only anonymized text to local Ollama (`/api/generate` with `format="json"` and `think=False` for low-latency structured JSON output on `gemma4:latest`).
   - Validates outputs into Pydantic v2 `CandidateEvaluation` schemas; if Ollama is offline or Demo Mode is toggled on, seamlessly routes to a bilingual (`EN` / `DE`) deterministic skill-matching evaluator.
5. **Containerized Deployment (`docker-compose.yml`):**
   - Separates `frontend` (Node 20 Alpine) and `backend` (Python 3.11 Slim) services, bridging to host Ollama via `host.docker.internal:11434` for native macOS Metal/GPU acceleration.

---

## 4. Quickstart Guide

### Prerequisites
- **Python 3.11+**
- **Node.js 18+ & npm** (or **Docker Desktop**)
- *(Optional for live LLM mode)*: **[Ollama](https://ollama.com/)** installed on your host machine.

### Option A: Running with Docker Compose (Recommended)
```bash
docker compose up -d --build
```
The containerized backend connects seamlessly to your host machine's Ollama instance via `host.docker.internal:11434` (`extra_hosts: ["host.docker.internal:host-gateway"]`).
- **Frontend:** `http://localhost:3000`
- **Backend API & Docs:** `http://localhost:8000/docs`

### Option B: Running Locally (Development)

#### 1. Backend Setup
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

pip install -r requirements.txt
python -m spacy download en_core_web_sm
python -m spacy download de_core_news_sm

# Run unit tests (10/10 passing)
PYTHONPATH=. pytest -v tests/

# Start FastAPI server
PYTHONPATH=. uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

#### 2. Frontend Setup
```bash
cd frontend
npm install
npx tsc --noEmit
npm run dev
```
Open **`http://localhost:3000`** in your browser.

---

## 5. Local Ollama LLM Configuration

DatenschutzMatch works out of the box with its built-in **Demo Fallback Mode** (no downloads required).

To enable live local LLM inference:
```bash
# 1. Start Ollama daemon
ollama serve

# 2. Pull the default model (or qwen2.5:7b / llama3.1:8b)
ollama pull gemma4
```
Refresh `http://localhost:3000` — the status badge turns green (**"Ollama Connected"**) and automatically selects `gemma4:latest`.

---

## 6. Privacy Audit & GDPR Safeguards

| Regulation | Requirement | DatenschutzMatch Implementation |
|---|---|---|
| **DSGVO Art. 5(1)(c)** | Data Minimization | PII is scrubbed before LLM prompt assembly. Only anonymized competencies, educational backgrounds, and project achievements are evaluated. |
| **DSGVO Art. 25** | Privacy by Design | 100% Local Ollama inference. `0 KB` of personal data is transmitted across external networks or cloud APIs. |
| **DSGVO Art. 32** | Security of Processing | Uploaded PDFs are parsed in volatile RAM; raw applicant files are never stored or logged in unencrypted databases. |
| **EU AI Act Annex III** | High-Risk Employment AI Transparency | Side-by-side PII audit diffs, objective qualification scoring (`0–100`), and structured justification summaries. |

---

## 7. Future MLOps & Security Roadmap

1. **High-Throughput vLLM Batching:** Continuous batching with PagedAttention for sub-second multi-CV screening on on-premise GPU clusters.
2. **Automated Evaluation Benchmarking:** RAGAS & Prometheus metrics to monitor scoring consistency across model revisions.
3. **Enterprise RBAC:** Keycloak / Authentik OIDC integration for multi-tenant HR teams (Recruiter, Hiring Manager, Data Protection Officer).
4. **German Works Council (*Betriebsrat*) Export:** Standardized formal reports aligned with § 99 BetrVG.

---

## 8. License

Distributed under the [MIT License](LICENSE).
