import pytest
from app.services.anonymizer import anonymizer_service

def test_scrub_german_phone_and_email():
    text = (
        "Bewerberkontakt: Lukas Schmidt\n"
        "E-Mail: lukas.schmidt@uni-wuerzburg.de\n"
        "Mobiltelefon: +49 176 98765432\n"
        "Festnetz: 089 1234567\n"
    )
    result = anonymizer_service.anonymize_text(text)
    
    assert "lukas.schmidt@uni-wuerzburg.de" not in result.anonymized_text
    assert "+49 176 98765432" not in result.anonymized_text
    assert "[EMAIL_1]" in result.anonymized_text
    assert "[PHONE_1]" in result.anonymized_text

def test_scrub_german_plz_and_address():
    text = (
        "Wohnort: 97074 Würzburg, Am Hubland 12\n"
        "Zweitwohnsitz: PLZ 80331 München\n"
    )
    result = anonymizer_service.anonymize_text(text)
    
    assert "97074" not in result.anonymized_text
    assert "80331" not in result.anonymized_text
    assert "[LOCATION_" in result.anonymized_text

def test_scrub_social_urls():
    text = (
        "Profile:\n"
        "LinkedIn: https://www.linkedin.com/in/lukas-schmidt-ai\n"
        "GitHub: https://github.com/lukas-schmidt\n"
        "Portfolio: https://lukas-schmidt.dev\n"
    )
    result = anonymizer_service.anonymize_text(text)
    
    assert "linkedin.com/in/lukas-schmidt-ai" not in result.anonymized_text
    assert "github.com/lukas-schmidt" not in result.anonymized_text
    assert "[URL_" in result.anonymized_text

def test_tech_whitelist_preserved():
    text = (
        "Kenntnisse:\n"
        "Experte in Python, FastAPI, PyTorch und Docker.\n"
        "Frontend mit React, Next.js, TypeScript und Tailwind CSS.\n"
        "Erfahrung mit lokalen LLMs und RAG Pipelines.\n"
    )
    result = anonymizer_service.anonymize_text(text)
    
    # Crucial: Tech stack must NOT be redacted
    assert "Python" in result.anonymized_text
    assert "FastAPI" in result.anonymized_text
    assert "PyTorch" in result.anonymized_text
    assert "Docker" in result.anonymized_text
    assert "React" in result.anonymized_text
    assert "TypeScript" in result.anonymized_text

def test_entity_consistency():
    text = (
        "Lukas Schmidt hat sich beworben.\n"
        "Bitte kontaktieren Sie Lukas Schmidt per Mail an lukas@example.de.\n"
        "Zweite Mail: lukas@example.de.\n"
    )
    result = anonymizer_service.anonymize_text(text)
    
    # Same email should map to [EMAIL_1] both times
    assert result.anonymized_text.count("[EMAIL_1]") == 2
    assert "[EMAIL_2]" not in result.anonymized_text

