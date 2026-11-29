import json
from typing import Dict, Any, List, Optional, Tuple
import httpx

from app.config import settings

class OllamaClient:
    def __init__(self, base_url: str = settings.OLLAMA_BASE_URL):
        self.base_url = base_url.rstrip("/")

    async def check_health(self) -> Tuple[bool, List[str]]:
        """
        Check if Ollama server is reachable and fetch list of downloaded model tags.
        Returns: (is_running, list_of_model_names)
        """
        try:
            async with httpx.AsyncClient(timeout=3.0) as client:
                res = await client.get(f"{self.base_url}/api/tags")
                if res.status_code == 200:
                    data = res.json()
                    models = [m.get("name") for m in data.get("models", []) if "name" in m]
                    return True, models
        except Exception:
            pass
        return False, []

    async def generate_structured(self, model: str, prompt: str, system_prompt: str) -> Optional[Dict[str, Any]]:
        """
        Query Ollama with format='json' and think=False to get a fast structured JSON response.
        """
        payload: Dict[str, Any] = {
            "model": model,
            "prompt": prompt,
            "system": system_prompt,
            "stream": False,
            "format": "json",
            "think": False,
            "options": {
                "temperature": 0.2,
                "top_p": 0.9,
                "num_predict": 800,
            }
        }
        try:
            async with httpx.AsyncClient(timeout=180.0) as client:
                res = await client.post(f"{self.base_url}/api/generate", json=payload)
                # Fallback if an older Ollama version/model rejects the 'think' parameter
                if res.status_code == 400 and "think" in payload:
                    payload.pop("think", None)
                    res = await client.post(f"{self.base_url}/api/generate", json=payload)

                if res.status_code == 200:
                    data = res.json()
                    raw_response = data.get("response", "")
                    try:
                        return json.loads(raw_response)
                    except json.JSONDecodeError:
                        start = raw_response.find("{")
                        end = raw_response.rfind("}")
                        if start != -1 and end != -1:
                            return json.loads(raw_response[start:end+1])
        except Exception as e:
            print(f"Error querying Ollama ({model}): {e}")
        return None

ollama_client = OllamaClient()
