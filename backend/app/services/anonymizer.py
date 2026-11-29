import os
import re
from typing import List, Dict, Tuple, Set, Optional

# Disable tldextract network fetching by patching to offline snapshot
import tldextract
_orig_init = tldextract.TLDExtract.__init__
def _offline_init(self, *args, **kwargs):
    kwargs["suffix_list_urls"] = ()
    kwargs["fallback_to_snapshot"] = True
    _orig_init(self, *args, **kwargs)
tldextract.TLDExtract.__init__ = _offline_init

from presidio_analyzer import AnalyzerEngine, PatternRecognizer, Pattern
from presidio_analyzer.nlp_engine import NlpEngineProvider
from presidio_anonymizer import AnonymizerEngine

from app.models.schemas import PIIEntity, AnonymizationResult, AnonymizationStats

TECH_AND_DOMAIN_WHITELIST: Set[str] = {
    # Programming languages & Frameworks
    "python", "javascript", "typescript", "react", "next.js", "vue", "angular",
    "fastapi", "flask", "django", "pytorch", "tensorflow", "keras", "scikit-learn",
    "pandas", "numpy", "matplotlib", "seaborn", "tableau", "power bi", "sql",
    "postgresql", "mysql", "mongodb", "redis", "docker", "kubernetes", "git",
    "html", "css", "tailwind", "bootstrap", "graphql", "rest", "api", "linux",
    "aws", "azure", "gcp", "ollama", "langchain", "llamaindex", "huggingface",
    "transformers", "nlp", "rag", "ai", "ml", "ci/cd", "node.js",
    # Resume structural & common terms (German & English)
    "jahr", "jahre", "jahre erfahrung", "erfahrung", "berufserfahrung", "kenntnisse",
    "ausbildung", "studium", "werkstudent", "praktikum", "deutsch", "englisch",
    "deutschland", "germany", "remote", "hybrid", "vor ort", "bachelor", "master",
    "informatik", "computer science", "adresse", "telefon", "kontakt", "e-mail",
    "email", "profil", "projekte", "interessen", "zertifikate", "lebenslauf",
    "bewerbung", "curriculum vitae", "resume", "skills", "mobiltelefon", "festnetz"
}

class GDPRAnonymizer:
    def __init__(self):
        # Configure Presidio with pre-installed lightweight English and German models
        nlp_configuration = {
            "nlp_engine_name": "spacy",
            "models": [
                {"lang_code": "en", "model_name": "en_core_web_sm"},
                {"lang_code": "de", "model_name": "de_core_news_sm"},
            ],
        }
        provider = NlpEngineProvider(nlp_configuration=nlp_configuration)
        nlp_engine = provider.create_engine()
        self.analyzer = AnalyzerEngine(
            nlp_engine=nlp_engine,
            supported_languages=["en", "de"]
        )
        self.anonymizer = AnonymizerEngine()
        self._setup_custom_recognizers()

    def _setup_custom_recognizers(self):
        """Add specialized recognizers for German phone numbers, German PLZ, URLs, and emails."""
        
        # 1. German Phone Numbers (Mobile: +49 15x/16x/17x, Landline: +49 30..., 089..., 0176-1234567, etc.)
        de_phone_patterns = [
            Pattern(
                name="de_phone_intl",
                regex=r"(\+49|0049)[\s\/\-]?(?:\(0\)\s*)?(?:[1-9]\d{1,4})[\s\/\-]?(?:\d[\s\/\-]?){4,10}\d",
                score=0.95
            ),
            Pattern(
                name="de_phone_mobile",
                regex=r"\b01[567]\d[\s\/\-]?(?:\d[\s\/\-]?){6,8}\b",
                score=0.95
            ),
            Pattern(
                name="de_phone_standard",
                regex=r"\b0[2-9]\d{1,4}[\s\/\-](?:\d[\s\/\-]?){4,8}\b",
                score=0.9
            )
        ]
        de_phone_recognizer_de = PatternRecognizer(
            supported_entity="PHONE_NUMBER",
            patterns=de_phone_patterns,
            name="GermanPhoneRecognizerDe",
            supported_language="de"
        )
        de_phone_recognizer_en = PatternRecognizer(
            supported_entity="PHONE_NUMBER",
            patterns=de_phone_patterns,
            name="GermanPhoneRecognizerEn",
            supported_language="en"
        )
        self.analyzer.registry.add_recognizer(de_phone_recognizer_de)
        self.analyzer.registry.add_recognizer(de_phone_recognizer_en)

        # 2. German Postal Codes (PLZ - 5 consecutive digits, preceded by PLZ, D-, or followed by German city)
        de_plz_patterns = [
            Pattern(
                name="de_plz_prefixed",
                regex=r"\b(?:PLZ|D-)\s*([0-9]{5})\b",
                score=0.95
            ),
            Pattern(
                name="de_plz_city_context",
                regex=r"\b([0-9]{5})\s+(?:München|Munich|Berlin|Hamburg|Frankfurt|Köln|Cologne|Stuttgart|Düsseldorf|Dortmund|Essen|Leipzig|Bremen|Dresden|Hannover|Nürnberg|Nuremberg|Würzburg|Aachen|Bonn|Karlsruhe|Mannheim|Augsburg|Heidelberg|Freiburg|[A-ZÄÖÜ][a-zäöüß]+)\b",
                score=0.95
            )
        ]
        de_plz_recognizer_de = PatternRecognizer(
            supported_entity="LOCATION",
            patterns=de_plz_patterns,
            name="GermanPLZRecognizerDe",
            supported_language="de"
        )
        de_plz_recognizer_en = PatternRecognizer(
            supported_entity="LOCATION",
            patterns=de_plz_patterns,
            name="GermanPLZRecognizerEn",
            supported_language="en"
        )
        self.analyzer.registry.add_recognizer(de_plz_recognizer_de)
        self.analyzer.registry.add_recognizer(de_plz_recognizer_en)

        # 3. Social Profiles & URLs (LinkedIn, GitHub, Xing, portfolios)
        url_patterns = [
            Pattern(
                name="social_linkedin",
                regex=r"(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_\-\.\/]+",
                score=0.98
            ),
            Pattern(
                name="social_github",
                regex=r"(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_\-\.\/]+",
                score=0.98
            ),
            Pattern(
                name="social_xing",
                regex=r"(?:https?:\/\/)?(?:www\.)?xing\.com\/profile\/[A-Za-z0-9_\-\.\/]+",
                score=0.98
            ),
            Pattern(
                name="generic_web_portfolio",
                regex=r"(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9_\-]+\.(?:de|com|io|ai|dev|org|eu)(?:\/[^\s\n\(\)]*)?",
                score=0.85
            )
        ]
        url_recognizer_de = PatternRecognizer(
            supported_entity="URL",
            patterns=url_patterns,
            name="SocialUrlRecognizerDe",
            supported_language="de"
        )
        url_recognizer_en = PatternRecognizer(
            supported_entity="URL",
            patterns=url_patterns,
            name="SocialUrlRecognizerEn",
            supported_language="en"
        )
        self.analyzer.registry.add_recognizer(url_recognizer_de)
        self.analyzer.registry.add_recognizer(url_recognizer_en)

    def anonymize_text(self, text: str) -> AnonymizationResult:
        """
        Analyze text for PII and pseudonymize with consistent entity tags:
        [PERSON_1], [EMAIL_1], [PHONE_1], [LOCATION_1], [URL_1]
        """
        if not text or not text.strip():
            return AnonymizationResult(
                original_text=text,
                anonymized_text=text,
                entities=[],
                stats=AnonymizationStats()
            )

        # Presidio analysis in 'de' and 'en'
        results = self.analyzer.analyze(
            text=text,
            language="de",
            entities=["PERSON", "EMAIL_ADDRESS", "PHONE_NUMBER", "LOCATION", "URL"],
            score_threshold=0.45
        )
        en_results = self.analyzer.analyze(
            text=text,
            language="en",
            entities=["PERSON", "EMAIL_ADDRESS", "PHONE_NUMBER", "LOCATION", "URL"],
            score_threshold=0.45
        )
        results.extend(en_results)

        # Additional regex matches for German specific forms and infallible emails
        additional_spans = self._detect_additional_pii(text)
        
        # Merge and filter against tech & domain whitelist
        all_matches = self._merge_and_filter_matches(results, additional_spans, text)

        # Consistent pseudonymization map
        pseudonym_maps: Dict[str, Dict[str, str]] = {
            "PERSON": {},
            "EMAIL_ADDRESS": {},
            "PHONE_NUMBER": {},
            "LOCATION": {},
            "URL": {}
        }
        counters: Dict[str, int] = {
            "PERSON": 0,
            "EMAIL_ADDRESS": 0,
            "PHONE_NUMBER": 0,
            "LOCATION": 0,
            "URL": 0
        }
        type_tag_map = {
            "PERSON": "PERSON",
            "EMAIL_ADDRESS": "EMAIL",
            "PHONE_NUMBER": "PHONE",
            "LOCATION": "LOCATION",
            "URL": "URL"
        }

        # Sort matches by start position ascending to assign deterministic indices
        ascending_matches = sorted(all_matches, key=lambda x: x["start"])
        extracted_entities: List[PIIEntity] = []

        for m in ascending_matches:
            etype = m["entity_type"]
            if etype not in pseudonym_maps:
                etype = "LOCATION"  # fallback
            
            raw_val = text[m["start"]:m["end"]].strip()
            norm_val = raw_val.lower()

            if norm_val not in pseudonym_maps[etype]:
                counters[etype] += 1
                tag_name = type_tag_map.get(etype, etype)
                pseudonym_maps[etype][norm_val] = f"[{tag_name}_{counters[etype]}]"

            rep = pseudonym_maps[etype][norm_val]
            extracted_entities.append(PIIEntity(
                entity_type=type_tag_map.get(etype, etype),
                start=m["start"],
                end=m["end"],
                text=raw_val,
                replacement=rep
            ))

        # Perform replacement from end to start to preserve accurate character offsets
        sorted_matches = sorted(all_matches, key=lambda x: x["start"], reverse=True)
        anonymized = text
        for m in sorted_matches:
            etype = m["entity_type"]
            if etype not in pseudonym_maps:
                etype = "LOCATION"
            raw_val = text[m["start"]:m["end"]].strip().lower()
            rep = pseudonym_maps[etype].get(raw_val, f"[{type_tag_map.get(etype, 'PII')}]")
            anonymized = anonymized[:m["start"]] + rep + anonymized[m["end"]:]

        # Calculate stats
        by_type_counts: Dict[str, int] = {}
        for ent in extracted_entities:
            by_type_counts[ent.entity_type] = by_type_counts.get(ent.entity_type, 0) + 1

        stats = AnonymizationStats(
            total_redacted=len(extracted_entities),
            by_type=by_type_counts
        )

        return AnonymizationResult(
            original_text=text,
            anonymized_text=anonymized,
            entities=extracted_entities,
            stats=stats
        )

    def _detect_additional_pii(self, text: str) -> List[Dict]:
        """Supplemental regex heuristics for German CVs."""
        spans = []

        # 1. Email priority (highest score 1.0)
        email_pattern = re.compile(
            r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"
        )
        for match in email_pattern.finditer(text):
            spans.append({
                "entity_type": "EMAIL_ADDRESS",
                "start": match.start(),
                "end": match.end(),
                "score": 1.0
            })

        # 2. German Salutations and Names: (Herr / Frau / Dr. / Prof. / M.Sc. / B.Sc.) [Firstname] [Lastname]
        salutation_pattern = re.compile(
            r"\b(?:Herr|Frau|Dr\.|Prof\.|M\.Sc\.|B\.Sc\.)[ \t]+([A-ZÄÖÜ][a-zäöüß]+(?:[ \t]+[A-ZÄÖÜ][a-zäöüß]+)+)\b"
        )
        for match in salutation_pattern.finditer(text):
            spans.append({
                "entity_type": "PERSON",
                "start": match.start(),
                "end": match.end(),
                "score": 0.95
            })

        # 3. German Phone patterns (standalone fallback)
        phone_pattern = re.compile(
            r"(?:\+49|0049|0)[ \t]?(?:[1-9]\d{1,4})[ \t\/\-]?(?:\d[ \t\/\-]?){5,9}\d"
        )
        for match in phone_pattern.finditer(text):
            spans.append({
                "entity_type": "PHONE_NUMBER",
                "start": match.start(),
                "end": match.end(),
                "score": 0.95
            })

        # 4. German Postal Code standalone (5 digits with German city or PLZ/D- prefix)
        plz_city_pattern = re.compile(
            r"\b(?:PLZ[ \t]*|D-)?(\d{5})[ \t]+([A-ZÄÖÜ][a-zäöüß]+)\b"
        )
        for match in plz_city_pattern.finditer(text):
            spans.append({
                "entity_type": "LOCATION",
                "start": match.start(),
                "end": match.end(),
                "score": 0.95
            })

        # 5. Street addresses (e.g. "Am Hubland 12", "Musterstraße 42", "Hauptstr. 7")
        street_pattern = re.compile(
            r"\b[A-ZÄÖÜ][a-zäöüß]+(?:straße|str\.|weg|platz|gasse|allee|damm|ufer|ring)[ \t]+\d+[a-zA-Z]?\b",
            re.IGNORECASE
        )
        for match in street_pattern.finditer(text):
            spans.append({
                "entity_type": "LOCATION",
                "start": match.start(),
                "end": match.end(),
                "score": 0.9
            })

        return spans

    def _merge_and_filter_matches(self, presidio_results, custom_spans: List[Dict], text: str) -> List[Dict]:
        """Merge, filter out false positives from tech whitelist, and deduplicate spans."""
        merged = []
        for res in presidio_results:
            merged.append({
                "entity_type": res.entity_type,
                "start": res.start,
                "end": res.end,
                "score": res.score
            })
        merged.extend(custom_spans)

        # Filter out false positives and clean spans
        filtered = []
        for item in merged:
            matched_span = text[item["start"]:item["end"]].strip()
            norm = matched_span.lower()
            
            # PERSON entities must never contain '@', newlines, or pure numbers
            if item["entity_type"] == "PERSON":
                if "@" in matched_span or "\n" in matched_span or any(char.isdigit() for char in matched_span):
                    continue
                if norm in TECH_AND_DOMAIN_WHITELIST:
                    continue
                if len(norm.split()) == 1 and norm in TECH_AND_DOMAIN_WHITELIST:
                    continue

            # LOCATION entities must never contain '@' or newlines
            if item["entity_type"] == "LOCATION":
                if "@" in matched_span or "\n" in matched_span:
                    continue
                if norm in TECH_AND_DOMAIN_WHITELIST:
                    continue

            # Avoid single character matches or purely punctuation
            if len(matched_span) <= 1:
                continue

            filtered.append(item)

        # Sort: priority to EMAIL_ADDRESS and PHONE_NUMBER, then highest score, then length
        type_priority = {"EMAIL_ADDRESS": 0, "PHONE_NUMBER": 1, "URL": 2, "LOCATION": 3, "PERSON": 4}
        filtered.sort(key=lambda x: (x["start"], type_priority.get(x["entity_type"], 5), -x["score"], -(x["end"] - x["start"])))

        deduped = []
        last_end = -1
        for item in filtered:
            if item["start"] >= last_end:
                deduped.append(item)
                last_end = item["end"]
            elif item["end"] > last_end and (item["start"] < last_end):
                # Overlap: keep the higher priority or higher score
                prev = deduped[-1]
                prev_pri = type_priority.get(prev["entity_type"], 5)
                curr_pri = type_priority.get(item["entity_type"], 5)
                if curr_pri < prev_pri or (curr_pri == prev_pri and item["score"] > prev["score"]):
                    deduped[-1] = item
                    last_end = item["end"]

        return deduped

anonymizer_service = GDPRAnonymizer()
