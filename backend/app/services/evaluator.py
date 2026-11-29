import uuid
import re
from typing import Dict, Any, List, Optional, Tuple
from app.models.schemas import (
    CandidateEvaluation,
    AnonymizationResult,
    EvaluationRequest,
    EvaluationResponse
)
from app.services.anonymizer import anonymizer_service
from app.services.ollama_client import ollama_client
from app.config import settings

TupleEvaluation = Tuple[CandidateEvaluation, bool]

SYSTEM_EVALUATION_PROMPT = """You are an objective, bias-free AI Technical HR Evaluator for German technology companies, operating strictly under EU GDPR and EU AI Act employment standards.
The candidate's personally identifiable information (PII) has been completely anonymized and replaced with tags like [PERSON_1], [LOCATION_1], [EMAIL_1], etc.
Your goal is to evaluate the candidate's technical skills, real-world project impact, and suitability for the job description with zero demographic bias.

You MUST respond strictly with a valid JSON object matching this exact schema:
{
  "match_score": <integer from 0 to 100 representing technical alignment>,
  "matched_skills": [<list of string skills found in both candidate CV and job requirements>],
  "missing_skills": [<list of string required or desired skills missing from candidate CV>],
  "summary": "<2-3 sentence objective technical assessment explaining the rationale for the score>",
  "interview_questions": [
    "<Technical interview question 1 tailored to candidate's verified projects>",
    "<Technical interview question 2 assessing depth in a core requirement>",
    "<Technical interview question 3 exploring an adjacent or missing skill area>"
  ]
}
Do not include any commentary outside the JSON."""

class CandidateEvaluator:
    def __init__(self):
        pass

    async def evaluate_candidate(
        self,
        candidate_id: str,
        filename: str,
        raw_text: str,
        job_description: str,
        model_name: str = settings.DEFAULT_MODEL,
        force_demo: bool = False,
        language: str = "en"
    ) -> TupleEvaluation:
        # Step 1: GDPR PII Scrubbing
        anonymized_result = anonymizer_service.anonymize_text(raw_text)
        
        # Determine pseudonym name
        pseudonym = f"Kandidat {candidate_id.split('-')[0].upper()}"
        for ent in anonymized_result.entities:
            if ent.entity_type == "PERSON":
                pseudonym = f"Kandidat {ent.replacement}"
                break

        # Step 2: Check if Ollama is available or if Demo mode is enabled
        is_demo = force_demo
        llm_response = None
        target_model = model_name

        if not is_demo:
            is_ollama_running, available_models = await ollama_client.check_health()
            
            # Flexible model matching: e.g. "gemma4" matches "gemma4:latest"
            matched_model = None
            for m in available_models:
                if m == model_name or m.split(':')[0] == model_name.split(':')[0]:
                    matched_model = m
                    break

            if not is_ollama_running or not matched_model:
                is_demo = True
            else:
                target_model = matched_model
                lang_instruction = (
                    "Write the 'summary' and 'interview_questions' in German (Deutsch)."
                    if language == "de"
                    else "Write the 'summary' and 'interview_questions' in English."
                )
                prompt = f"""### JOB DESCRIPTION:
{job_description}

### ANONYMIZED CANDIDATE RESUME:
{anonymized_result.anonymized_text}

Evaluate this anonymized candidate strictly based on technical qualifications, relevant projects, and stack alignment. {lang_instruction}"""
                
                llm_response = await ollama_client.generate_structured(
                    model=target_model,
                    prompt=prompt,
                    system_prompt=SYSTEM_EVALUATION_PROMPT
                )
                if not llm_response:
                    is_demo = True

        # Step 3: Parse LLM output or execute Deterministic Fallback Engine
        if not is_demo and llm_response and isinstance(llm_response, dict) and "match_score" in llm_response:
            score = int(llm_response.get("match_score", 50))
            matched = list(llm_response.get("matched_skills", []))
            missing = list(llm_response.get("missing_skills", []))
            summary = str(llm_response.get("summary", "Objective evaluation completed."))
            questions = list(llm_response.get("interview_questions", []))
            if len(questions) < 3:
                extra_qs = (
                    [
                        "Wie würden Sie diese Anwendung für den Produktiveinsatz skalieren?",
                        "Welche Teststrategie verfolgen Sie für kritische API-Endpunkte?"
                    ]
                    if language == "de"
                    else [
                        "How would you approach scaling this application in a production environment?",
                        "What testing strategy do you employ for critical API endpoints?"
                    ]
                )
                questions.extend(extra_qs)
                questions = questions[:3]
        else:
            is_demo = True
            eval_data = self._deterministic_fallback_evaluation(
                anonymized_text=anonymized_result.anonymized_text,
                job_description=job_description,
                language=language
            )
            score = eval_data["match_score"]
            matched = eval_data["matched_skills"]
            missing = eval_data["missing_skills"]
            summary = eval_data["summary"]
            questions = eval_data["interview_questions"]

        evaluation = CandidateEvaluation(
            candidate_id=candidate_id,
            filename=filename,
            pseudonym=pseudonym,
            match_score=max(0, min(100, score)),
            matched_skills=matched,
            missing_skills=missing,
            summary=summary,
            interview_questions=questions,
            anonymization_result=anonymized_result
        )
        return evaluation, is_demo

    def _deterministic_fallback_evaluation(
        self, anonymized_text: str, job_description: str, language: str = "en"
    ) -> Dict[str, Any]:
        """
        High-precision deterministic evaluation fallback that extracts key skill sets
        and matches candidate qualifications against job requirements.
        """
        cv_lower = anonymized_text.lower()
        job_lower = job_description.lower()
        is_de = language == "de"

        skill_catalog = [
            ("Python", "Python", r"\bpython\b"),
            ("FastAPI", "FastAPI", r"\bfastapi\b"),
            ("PyTorch", "PyTorch", r"\bpytorch\b"),
            ("Local LLMs / Ollama", "Lokale LLMs / Ollama", r"\b(?:ollama|local llms?|llms?|open-source llms?|lokale sprachmodelle)\b"),
            ("RAG Architecture", "RAG-Architektur", r"\b(?:rag|retrieval augmented|vector|vektordatenbanken)\b"),
            ("TypeScript", "TypeScript", r"\btypescript\b"),
            ("React / Next.js", "React / Next.js", r"\b(?:react|next\.?js)\b"),
            ("Tailwind CSS", "Tailwind CSS", r"\btailwind\b"),
            ("Docker", "Docker", r"\bdocker\b"),
            ("SQL / Databases", "SQL / Datenbanken", r"\b(?:sql|postgresql|postgres|mysql|sqlite)\b"),
            ("Pandas / Analytics", "Pandas / Datenanalyse", r"\b(?:pandas|data analysis|datenanalyse|tableau)\b"),
            ("REST APIs", "REST-APIs", r"\b(?:rest api|restful|api design|rest-apis)\b"),
            ("Git / CI/CD", "Git / CI/CD", r"\b(?:git|github|ci\/cd|pipeline)\b"),
            ("German Language (B2+)", "Deutsch (B2+)", r"\b(?:deutsch|german|b2|c1|c2|muttersprache)\b"),
            ("English Language", "Englisch", r"\b(?:englisch|english|fluent|fließend)\b"),
        ]

        matched = []
        missing = []
        matched_weights = 0
        total_job_skills = 0
        bonus_suffix = " (Zusatz)" if is_de else " (Bonus)"

        for en_name, de_name, pattern in skill_catalog:
            skill_name = de_name if is_de else en_name
            in_job = bool(re.search(pattern, job_lower, re.IGNORECASE))
            in_cv = bool(re.search(pattern, cv_lower, re.IGNORECASE))

            if in_job:
                total_job_skills += 1
                if in_cv:
                    matched.append(skill_name)
                    matched_weights += 1
                else:
                    missing.append(skill_name)
            elif in_cv:
                matched.append(f"{skill_name}{bonus_suffix}")

        if total_job_skills == 0:
            total_job_skills = 6

        base_score = int((matched_weights / max(1, total_job_skills)) * 85)
        if "master" in cv_lower or "m.sc" in cv_lower:
            base_score += 10
        elif "bachelor" in cv_lower or "b.sc" in cv_lower:
            base_score += 5

        final_score = max(35, min(95, base_score))

        interview_questions = []
        if is_de:
            if any("FastAPI" in s or "Python" in s for s in matched):
                interview_questions.append(
                    "Wie strukturieren Sie asynchrone Endpunkte und Hintergrundaufgaben in FastAPI für hohe Lasten?"
                )
            else:
                interview_questions.append(
                    "Wie würden Sie Python-Backend-Microservices mit einer asynchronen HTTP-API-Schicht integrieren?"
                )

            if any("LLM" in s or "PyTorch" in s for s in matched):
                interview_questions.append(
                    "Können Sie Ihre Erfahrungen beim lokalen Deployment und Quantisieren von LLMs mit Ollama/vLLM ohne Cloud-Abhängigkeit erläutern?"
                )
            elif any("React" in s or "TypeScript" in s for s in matched):
                interview_questions.append(
                    "Wie gestalten Sie typsicheres State-Management und Server-Side-Rendering-Pipelines in Next.js?"
                )
            else:
                interview_questions.append(
                    "Wie gehen Sie bei der explorativen Datenanalyse und der Optimierung komplexer SQL-Abfragen vor?"
                )

            if missing:
                interview_questions.append(
                    f"Die Rolle erfordert Kenntnisse in „{missing[0]}“. Wie schnell könnten Sie sich auf Basis Ihres bisherigen Tech-Stacks in diesen Bereich einarbeiten?"
                )
            else:
                interview_questions.append(
                    "Beschreiben Sie, wie Sie DSGVO-Konformität und Datenschutz bei der Verarbeitung sensibler Bewerberdaten sicherstellen."
                )

            core_matched = [s for s in matched if "(Zusatz)" not in s][:3]
            matched_str = ", ".join(core_matched) if core_matched else "Softwareentwicklung"
            missing_clause = (
                f"Identifizierte Entwicklungsfelder umfassen {', '.join(missing[:2])}."
                if missing
                else "Der Kandidat erfüllt alle wesentlichen Kernanforderungen."
            )
            summary = (
                f"Der Kandidat weist {len(matched)} übereinstimmende Fachkompetenzen mit starkem Fokus auf "
                f"{matched_str} auf. {missing_clause} "
                f"Das technische Gesamtprofil bildet eine solide Grundlage für die Position."
            )
        else:
            if any("FastAPI" in s or "Python" in s for s in matched):
                interview_questions.append(
                    "How do you structure asynchronous endpoints and background tasks in FastAPI to handle high-throughput workloads?"
                )
            else:
                interview_questions.append(
                    "How would you integrate Python backend microservices with an asynchronous HTTP API layer?"
                )

            if any("LLM" in s or "PyTorch" in s for s in matched):
                interview_questions.append(
                    "Can you walk us through your experience deploying and quantizing local LLMs with Ollama/vLLM without cloud dependencies?"
                )
            elif any("React" in s or "TypeScript" in s for s in matched):
                interview_questions.append(
                    "How do you design type-safe component state and server-side rendering pipelines in Next.js?"
                )
            else:
                interview_questions.append(
                    "How do you approach exploratory data analysis and database query optimization in large datasets?"
                )

            if missing:
                interview_questions.append(
                    f"The role involves {missing[0]}. How quickly could you ramp up in this domain based on your existing technical foundation?"
                )
            else:
                interview_questions.append(
                    "Describe how you ensure EU GDPR and data privacy compliance when handling sensitive customer or employee data."
                )

            summary = (
                f"Candidate demonstrates {len(matched)} matched technical proficiencies with strong alignment in "
                f"{', '.join([s for s in matched if 'Bonus' not in s][:3]) or 'software development'}. "
                f"{'Identified growth areas include ' + ', '.join(missing[:2]) + '.' if missing else 'Candidate satisfies all primary core requirements.'} "
                f"Overall technical profile provides a strong basis for the role."
            )

        return {
            "match_score": final_score,
            "matched_skills": matched[:6],
            "missing_skills": missing[:4],
            "summary": summary,
            "interview_questions": interview_questions[:3]
        }

candidate_evaluator = CandidateEvaluator()
