import { OllamaHealthResponse, AnonymizationResult, EvaluationResponse } from './types';

function getApiBase(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '');
  }
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:8000/api`;
  }
  return 'http://127.0.0.1:8000/api';
}

export async function checkOllamaHealth(): Promise<OllamaHealthResponse> {
  try {
    const res = await fetch(`${getApiBase()}/health`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) {
      throw new Error(`Health check returned status ${res.status}`);
    }
    return await res.json();
  } catch {
    return {
      status: 'offline',
      ollama_running: false,
      available_models: [],
      default_model: 'gemma4:latest',
      supported_models: ['gemma4:latest', 'gemma4', 'qwen2.5:7b', 'llama3.1:8b', 'mistral-nemo']
    };
  }
}

export async function anonymizeResume(text: string): Promise<AnonymizationResult> {
  const res = await fetch(`${getApiBase()}/anonymize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
  if (!res.ok) {
    throw new Error(`Failed to anonymize text: ${res.statusText}`);
  }
  return await res.json();
}

export async function evaluateCandidatesApi(formData: FormData): Promise<EvaluationResponse> {
  const res = await fetch(`${getApiBase()}/evaluate`, {
    method: 'POST',
    body: formData
  });
  if (!res.ok) {
    const errText = await res.text();
    try {
      const parsed = JSON.parse(errText);
      throw new Error(parsed.detail || errText);
    } catch {
      throw new Error(errText || `Evaluation failed with status ${res.status}`);
    }
  }
  return await res.json();
}

export async function exportEvaluationsApi(
  evaluations: any[],
  jobDescription: string,
  modelUsed: string,
  isDemoMode: boolean,
  exportFormat: 'markdown' | 'json'
): Promise<{ data: string | object; format: string }> {
  const payload = {
    job_description: jobDescription,
    model_used: modelUsed,
    is_demo_mode: isDemoMode,
    evaluations,
    export_format: exportFormat
  };

  const res = await fetch(`${getApiBase()}/export`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    throw new Error(`Export failed with status ${res.status}`);
  }

  if (exportFormat === 'json') {
    const json = await res.json();
    return { data: json, format: 'json' };
  } else {
    const text = await res.text();
    return { data: text, format: 'markdown' };
  }
}
