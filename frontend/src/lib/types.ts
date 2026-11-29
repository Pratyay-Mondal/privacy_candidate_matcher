export interface PIIEntity {
  entity_type: string;
  start: number;
  end: number;
  text: string;
  replacement: string;
}

export interface AnonymizationStats {
  total_redacted: number;
  by_type: Record<string, number>;
}

export interface AnonymizationResult {
  original_text: string;
  anonymized_text: string;
  entities: PIIEntity[];
  stats: AnonymizationStats;
}

export interface CandidateEvaluation {
  candidate_id: string;
  filename: string;
  pseudonym: string;
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  summary: string;
  interview_questions: string[];
  anonymization_result?: AnonymizationResult;
}

export interface EvaluationResponse {
  job_title: string;
  model_used: string;
  is_demo_mode: boolean;
  evaluations: CandidateEvaluation[];
  timestamp: string;
}

export interface OllamaHealthResponse {
  status: 'connected' | 'offline';
  ollama_running: boolean;
  available_models: string[];
  default_model: string;
  supported_models: string[];
}
