import os
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

RESUMES = [
    {
        "filename_base": "resume_1_ai_student",
        "title": "Lebenslauf — Lukas Schmidt",
        "text": """Lebenslauf: Lukas Schmidt
Kontakt:
E-Mail: lukas.schmidt@uni-wuerzburg.de
Telefon: +49 176 98765432
Adresse: Am Hubland 12, 97074 Würzburg, Deutschland
LinkedIn: https://www.linkedin.com/in/lukas-schmidt-ai
GitHub: https://github.com/lukas-schmidt

Akademische Ausbildung:
- M.Sc. Artificial Intelligence & Informatik, Universität Würzburg (2023 – vorauss. 2025)
  Schwerpunkte: Deep Learning, Natural Language Processing, Lokale Sprachmodelle.
- B.Sc. Informatik, Julius-Maximilians-Universität Würzburg (2019 – 2023)
  Bachelorarbeit: "Evaluierung lokaler LLMs zur DSGVO-konformen Textklassifikation" (Note 1.3).

Praktische Erfahrung & Projekte:
- Studentische Hilfskraft KI-Entwicklung, Lehrstuhl für Informatik (2023 – Heute):
  * Aufbau einer lokalen RAG-Pipeline mit PyTorch, LangChain und Ollama (Qwen2.5 und Llama 3).
  * Entwicklung von High-Throughput FastAPI Microservices zur Textinferenz.
  * Containerisierung der Inferenz-Workloads mit Docker und PostgreSQL pgvector.
- Full-Stack Web-Entwickler (Freiberuflich, 2022 – 2023):
  * Entwicklung responsiver Webapplikationen mit Next.js, React, TypeScript und Tailwind CSS.
  * Integration von REST-APIs und Zustandsverwaltung mit Zustand/TanStack Query.

Technische Kenntnisse:
- Programmiersprachen: Python (Experte), TypeScript, JavaScript, SQL.
- KI & Backend: FastAPI, PyTorch, Ollama, Hugging Face, LangChain, RAG-Architekturen.
- Frontend & Styling: React, Next.js, Tailwind CSS, HTML5, CSS3.
- Tools & Dev: Docker, Git, Linux, PostgreSQL, CI/CD.
- Sprachen: Deutsch (Muttersprache), Englisch (Fließend / C1).
"""
    },
    {
        "filename_base": "resume_2_frontend_dev",
        "title": "Lebenslauf — Sophie Weber",
        "text": """Lebenslauf: Sophie Weber
Kontakt:
E-Mail: sophie.weber@tum.de
Telefon: 089 45678901
Adresse: Leopoldstraße 45, 80802 München, Deutschland
LinkedIn: https://www.linkedin.com/in/sophie-weber-frontend
GitHub: https://github.com/sophieweber

Akademische Ausbildung:
- B.Sc. Informatik, Technische Universität München (TUM) (2021 – 2024)
  Schwerpunkt: Software Engineering, Human-Computer Interaction (HCI) und Web-Architekturen.

Praktische Erfahrung & Projekte:
- Frontend-Entwicklerin (Werkstudentin), Digital Media Munich GmbH (2023 – 2024):
  * Konzeption und Implementierung modularer UI-Komponenten mit React 18, Next.js (App Router) und TypeScript.
  * Styling und Designsysteme mit Tailwind CSS und Shadcn/ui.
  * Optimierung von Core Web Vitals und Barrierefreiheit (a11y) nach WCAG-Standards.
- Universitätsprojekt "Campus Navigator" (2023):
  * Entwicklung einer interaktiven Web-App zur Raumsuche mit TypeScript und REST API Anbindung.
  * CI/CD Automatisierung mit GitHub Actions und Vercel.

Technische Kenntnisse:
- Frontend: TypeScript, JavaScript (ES6+), React, Next.js, Tailwind CSS, Redux Toolkit, CSS/SCSS.
- Backend & Datenbanken: REST APIs, Grundlagen Python, Node.js, SQLite.
- Tools: Git, Figma, Docker (Grundkenntnisse), Webpack/Vite.
- Sprachen: Deutsch (Muttersprache), Englisch (Sehr gut / B2+).
"""
    },
    {
        "filename_base": "resume_3_data_analyst",
        "title": "Lebenslauf — Florian Fischer",
        "text": """Lebenslauf: Florian Fischer
Kontakt:
E-Mail: f.fischer@berlin-tech.de
Telefon: +49 30 12345678
Adresse: Friedrichstraße 102, 10117 Berlin, Deutschland
Website: https://florianfischer.dev
GitHub: https://github.com/ffischer-data

Akademische Ausbildung:
- B.Sc. Wirtschaftsinformatik & Data Analytics, Hochschule für Wirtschaft Berlin (2020 – 2023)
  Schwerpunkt: Business Intelligence, Statistische Datenanalyse, Informationssysteme.

Praktische Erfahrung & Projekte:
- Junior Data Analyst, E-Commerce Analytics Berlin (2023 – Heute):
  * Erstellung interaktiver Management-Dashboards mit Tableau und Power BI.
  * Extraktion, Transformation und Bereinigung großer Datensätze mit Python (Pandas, NumPy) und SQL.
  * Statistische A/B-Testanalysen und Konversionsratenoptimierung.
- Praktikant Business Intelligence, Retail Systems GmbH (2022 – 2023):
  * Entwicklung komplexer SQL-Abfragen in PostgreSQL und Snowflake Data Warehouses.
  * Automatisierte ETL-Berichterstattung mit Python-Skripten und Cron-Jobs.

Technische Kenntnisse:
- Datenanalyse: SQL (PostgreSQL, MySQL), Python (Pandas, NumPy, Matplotlib), Tableau, Power BI, Excel.
- Entwicklung & Web: Grundlegende Python Skripte, Git, Bash.
- Methoden: ETL-Pipelines, deskriptive & explorative Statistik, A/B-Testing.
- Sprachen: Deutsch (Muttersprache), Englisch (Gut / B2).
"""
    }
]

def generate_all():
    out_dir = os.path.dirname(os.path.abspath(__file__))
    styles = getSampleStyleSheet()
    
    # Custom styles
    header_style = ParagraphStyle(
        'HeaderStyle',
        parent=styles['Heading1'],
        fontSize=16,
        leading=20,
        textColor=colors.HexColor("#1e293b"),
        spaceAfter=10
    )
    body_style = ParagraphStyle(
        'BodyStyle',
        parent=styles['Normal'],
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#334155"),
        spaceAfter=6
    )

    for item in RESUMES:
        base_name = item["filename_base"]
        txt_path = os.path.join(out_dir, f"{base_name}.txt")
        pdf_path = os.path.join(out_dir, f"{base_name}.pdf")

        # 1. Write TXT
        with open(txt_path, "w", encoding="utf-8") as f:
            f.write(item["text"])
        print(f"Written: {txt_path}")

        # 2. Write PDF with ReportLab
        doc = SimpleDocTemplate(
            pdf_path,
            pagesize=letter,
            rightMargin=54, leftMargin=54,
            topMargin=54, bottomMargin=54
        )
        story = []
        for line in item["text"].split("\n"):
            line_str = line.strip()
            if not line_str:
                story.append(Spacer(1, 6))
            elif line_str.startswith("Lebenslauf:"):
                story.append(Paragraph(line_str, header_style))
                story.append(Spacer(1, 8))
            elif line_str.endswith(":") and len(line_str) < 35:
                subhead = ParagraphStyle(
                    'SubHead',
                    parent=styles['Heading2'],
                    fontSize=12,
                    leading=16,
                    textColor=colors.HexColor("#2563eb"),
                    spaceBefore=6,
                    spaceAfter=4
                )
                story.append(Paragraph(line_str, subhead))
            else:
                # Sanitize HTML entities for ReportLab Paragraph
                clean_line = line_str.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                story.append(Paragraph(clean_line, body_style))

        doc.build(story)
        print(f"Generated PDF: {pdf_path}")

if __name__ == "__main__":
    generate_all()

