import io
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert "status" in data
    assert "ollama_running" in data
    assert "default_model" in data
    assert "supported_models" in data
    assert "gemma4:latest" in data["supported_models"] or "gemma4" in data["supported_models"]

def test_anonymize_endpoint_json():
    payload = {
        "text": "Bewerber Max Mustermann, Tel: +49 176 11223344, Email: max@test.de, wohnhaft in 80331 München."
    }
    response = client.post("/api/anonymize", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "+49 176 11223344" not in data["anonymized_text"]
    assert "max@test.de" not in data["anonymized_text"]
    assert "[EMAIL_1]" in data["anonymized_text"]
    assert data["stats"]["total_redacted"] >= 2

def test_evaluate_endpoint_fallback():
    job_desc = (
        "Gesucht wird ein Werkstudent AI & Full-Stack Developer (m/w/d) mit Kenntnissen in "
        "Python, FastAPI, PyTorch und React."
    )
    cv_content = (
        "Lebenslauf: Sophie Weber\n"
        "E-Mail: sophie@example.com\n"
        "Skills: Python, FastAPI, PyTorch, React, Next.js.\n"
        "Ausbildung: M.Sc. Informatik an der TU München.\n"
    )
    files = [
        ("files", ("sophie_cv.txt", io.BytesIO(cv_content.encode("utf-8")), "text/plain"))
    ]
    data = {
        "job_description": job_desc,
        "model_name": "qwen2.5:7b",
        "demo_fallback": "true"
    }
    response = client.post("/api/evaluate", data=data, files=files)
    assert response.status_code == 200
    res_json = response.json()
    assert len(res_json["evaluations"]) == 1
    cand = res_json["evaluations"][0]
    assert cand["match_score"] >= 50
    assert len(cand["matched_skills"]) > 0
    assert len(cand["interview_questions"]) == 3
    assert cand["anonymization_result"] is not None

def test_evaluate_endpoint_fallback_german():
    job_desc = (
        "Gesucht wird ein Werkstudent AI & Full-Stack Developer (m/w/d) mit Kenntnissen in "
        "Python, FastAPI, PyTorch und React."
    )
    cv_content = (
        "Lebenslauf: Sophie Weber\n"
        "E-Mail: sophie@example.com\n"
        "Skills: Python, FastAPI, PyTorch, React, Next.js.\n"
        "Ausbildung: M.Sc. Informatik an der TU München.\n"
    )
    files = [
        ("files", ("sophie_cv.txt", io.BytesIO(cv_content.encode("utf-8")), "text/plain"))
    ]
    data = {
        "job_description": job_desc,
        "model_name": "gemma4:latest",
        "demo_fallback": "true",
        "language": "de"
    }
    response = client.post("/api/evaluate", data=data, files=files)
    assert response.status_code == 200
    cand = response.json()["evaluations"][0]
    assert "Der Kandidat" in cand["summary"]
    assert any("Wie " in q or "Können " in q or "Die Rolle" in q or "Beschreiben" in q for q in cand["interview_questions"])

def test_export_endpoint():
    req_payload = {
        "job_description": "Software Engineer Python",
        "model_used": "qwen2.5:7b",
        "is_demo_mode": True,
        "evaluations": [
            {
                "candidate_id": "cand-01",
                "filename": "test.txt",
                "pseudonym": "Kandidat [PERSON_1]",
                "match_score": 88,
                "matched_skills": ["Python", "FastAPI"],
                "missing_skills": ["Docker"],
                "summary": "Great candidate for the role.",
                "interview_questions": ["Q1?", "Q2?", "Q3?"]
            }
        ],
        "export_format": "markdown"
    }
    response = client.post("/api/export", json=req_payload)
    assert response.status_code == 200
    assert "# DatenschutzMatch" in response.text
    assert "Score: 88/100" in response.text

