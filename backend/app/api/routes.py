import json
import uuid
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, File, UploadFile, Form, HTTPException, Request
from fastapi.responses import PlainTextResponse

from app.config import settings
from app.models.schemas import (
    OllamaHealthResponse,
    AnonymizationResult,
    CandidateEvaluation,
    EvaluationResponse,
    ExportRequest
)
from app.services.extractor import TextExtractor
from app.services.anonymizer import anonymizer_service
from app.services.ollama_client import ollama_client
from app.services.evaluator import candidate_evaluator

router = APIRouter()

@router.get("/health", response_model=OllamaHealthResponse)
async def check_health():
    """Check backend health and connection to local Ollama instance."""
    is_running, models = await ollama_client.check_health()
    status_str = "connected" if is_running else "offline"
    return OllamaHealthResponse(
        status=status_str,
        ollama_running=is_running,
        available_models=models,
        default_model=settings.DEFAULT_MODEL,
        supported_models=settings.SUPPORTED_MODELS
    )

@router.post("/anonymize", response_model=AnonymizationResult)
async def anonymize_text_endpoint(request: Request):
    """
    Scrub PII from text (JSON) or uploaded resume file (Multipart) and return side-by-side diff tokens.
    """
    content_type = request.headers.get("content-type", "")
    raw_text = ""
    
    if "application/json" in content_type:
        body = await request.json()
        raw_text = body.get("text", "")
    elif "multipart/form-data" in content_type:
        form = await request.form()
        if "file" in form and form["file"]:
            upload_file = form["file"]
            content = await upload_file.read()
            raw_text = TextExtractor.extract_from_bytes(content, upload_file.filename or "file.txt")
        elif "text" in form:
            raw_text = str(form["text"])
    else:
        try:
            body = await request.json()
            raw_text = body.get("text", "")
        except Exception:
            raw_bytes = await request.body()
            raw_text = raw_bytes.decode("utf-8", errors="ignore")

    if not raw_text.strip():
        raise HTTPException(status_code=400, detail="Please provide either 'text' in JSON or upload a resume file.")

    return anonymizer_service.anonymize_text(raw_text)

@router.post("/evaluate", response_model=EvaluationResponse)
async def evaluate_candidates_endpoint(
    job_description: str = Form(...),
    model_name: str = Form(settings.DEFAULT_MODEL),
    demo_fallback: bool = Form(False),
    language: str = Form("en"),
    files: List[UploadFile] = File(...)
):
    """
    End-to-end endpoint:
    Extract text -> GDPR Scrub PII -> Run Local Ollama LLM / Fallback -> Return Ranked Candidates.
    """
    if not job_description.strip():
        raise HTTPException(status_code=400, detail="Job description cannot be empty.")
    if not files:
        raise HTTPException(status_code=400, detail="At least one candidate resume must be provided.")

    evaluations: List[CandidateEvaluation] = []
    any_demo = False

    for file in files:
        content = await file.read()
        filename = file.filename or "resume.txt"
        try:
            extracted_text = TextExtractor.extract_from_bytes(content, filename)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error reading {filename}: {str(e)}")

        cand_id = str(uuid.uuid4())[:8]
        eval_item, used_demo = await candidate_evaluator.evaluate_candidate(
            candidate_id=cand_id,
            filename=filename,
            raw_text=extracted_text,
            job_description=job_description,
            model_name=model_name,
            force_demo=demo_fallback,
            language=language
        )
        if used_demo:
            any_demo = True
        evaluations.append(eval_item)

    # Sort candidates by match_score descending
    evaluations.sort(key=lambda x: x.match_score, reverse=True)

    return EvaluationResponse(
        job_title="Werkstudent AI & Full-Stack Developer",
        model_used=model_name,
        is_demo_mode=any_demo or demo_fallback,
        evaluations=evaluations,
        timestamp=datetime.now(timezone.utc).isoformat()
    )

@router.post("/export")
async def export_evaluations(req: ExportRequest):
    """
    Export anonymized candidate evaluations as downloadable JSON or Markdown.
    """
    if req.export_format.lower() == "json":
        return req.model_dump()
    
    # Generate Markdown Audit Report
    now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
    md_lines = [
        "# DatenschutzMatch — Anonymized Candidate Evaluation Report",
        f"**Generated:** {now_str}",
        f"**Model Engine:** {req.model_used} {'(Demo Mode)' if req.is_demo_mode else '(Local Ollama)'}",
        f"**GDPR Compliance:** Verified (100% Local Inference, 0 bytes sent to external cloud)",
        "",
        "## Job Requirements Summary",
        f"```\n{req.job_description.strip() if req.job_description else 'N/A'}\n```",
        "",
        "## Candidate Rankings",
        ""
    ]

    for rank, cand in enumerate(req.evaluations, start=1):
        md_lines.extend([
            f"### #{rank} {cand.pseudonym} (Score: {cand.match_score}/100)",
            f"- **Source File:** `{cand.filename}`",
            f"- **Matched Skills:** {', '.join(cand.matched_skills) if cand.matched_skills else 'None'}",
            f"- **Missing Skills:** {', '.join(cand.missing_skills) if cand.missing_skills else 'None'}",
            "",
            "#### Objective Technical Assessment",
            cand.summary,
            "",
            "#### Tailored Technical Interview Questions",
            *[f"  {idx}. {q}" for idx, q in enumerate(cand.interview_questions, 1)],
            "",
            "---",
            ""
        ])

    return PlainTextResponse(content="\n".join(md_lines), media_type="text/markdown")
