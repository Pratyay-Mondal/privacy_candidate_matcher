from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class PIIEntity(BaseModel):
    entity_type: str
    start: int
    end: int
    text: str
    replacement: str

class AnonymizationStats(BaseModel):
    total_redacted: int = 0
    by_type: Dict[str, int] = Field(default_factory=dict)

class AnonymizationResult(BaseModel):
    original_text: str
    anonymized_text: str
    entities: List[PIIEntity] = Field(default_factory=list)
    stats: AnonymizationStats

class CandidateEvaluation(BaseModel):
    candidate_id: str
    filename: str
    pseudonym: str
    match_score: int = Field(ge=0, le=100, description="Match score from 0 to 100")
    matched_skills: List[str] = Field(default_factory=list)
    missing_skills: List[str] = Field(default_factory=list)
    summary: str
    interview_questions: List[str] = Field(default_factory=list)
    anonymization_result: Optional[AnonymizationResult] = None

class EvaluationRequest(BaseModel):
    job_description: str
    model_name: Optional[str] = "qwen2.5:7b"
    demo_fallback: bool = False

class EvaluationResponse(BaseModel):
    job_title: str = "Candidate Screening"
    model_used: str
    is_demo_mode: bool
    evaluations: List[CandidateEvaluation]
    timestamp: str

class OllamaHealthResponse(BaseModel):
    status: str
    ollama_running: bool
    available_models: List[str] = Field(default_factory=list)
    default_model: str
    supported_models: List[str] = Field(default_factory=list)

class ExportRequest(BaseModel):
    job_description: Optional[str] = ""
    model_used: str = "qwen2.5:7b"
    is_demo_mode: bool = False
    evaluations: List[CandidateEvaluation]
    export_format: str = "markdown"  # "markdown" or "json"

