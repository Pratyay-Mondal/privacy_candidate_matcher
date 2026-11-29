export const SAMPLE_JOB_DESCRIPTION = `Stellenanzeige: Werkstudent AI & Full-Stack Developer (m/w/d)
Unternehmen: Deutsche KI-Lösungen GmbH
Standort: München / Hybrid (50% Remote)
Arbeitszeit: 15–20 Std. / Woche
Sprachen: Deutsch (fließend / B2+) und Englisch

Über uns:
Wir entwickeln innovative, datenschutzkonforme KI-Lösungen für mittelständische Unternehmen in der DACH-Region. Unsere Kernarchitektur setzt auf lokale Open-Source LLMs, On-Premise Infrastruktur und moderne Web-Frontends, um maximale DSGVO-Konformität zu garantieren.

Ihre Aufgaben:
- Entwicklung und Optimierung von RESTful Microservices mit Python und FastAPI.
- Integration lokaler Sprachmodelle (Ollama, vLLM, Qwen, Llama 3) in bestehende Geschäftsanwendungen.
- Konzeptionierung und Umsetzung moderner, benutzerfreundlicher Web-Oberflächen mit TypeScript, React oder Next.js sowie Tailwind CSS.
- Anbindung von Vektordatenbanken und Aufbau von RAG (Retrieval-Augmented Generation) Pipelines.
- Automatisierung von Bereitstellungsprozessen mittels Docker und CI/CD-Pipelines.
- Sicherstellung strenger Datenschutzstandards (DSGVO Art. 25 & Art. 32 Privacy by Design).

Ihr Profil:
- Eingeschriebener Student (m/w/d) der Informatik, Wirtschaftsinformatik, Data Science, Künstlichen Intelligenz oder eines verwandten Studiengangs.
- Fundierte praktische Programmiererfahrung in Python (FastAPI, PyTorch oder Hugging Face).
- Erfahrung in der Frontend-Entwicklung mit React, Next.js und TypeScript.
- Verständnis für Prompt Engineering, lokales Modell-Hosting (Ollama) und RAG-Architekturen.
- Sicherer Umgang mit Git, Docker und relationalen Datenbanken (PostgreSQL/SQL).
- Ausgeprägtes Qualitätsbewusstsein, analytisches Denkvermögen und Freude an agiler Teamarbeit.`;

export const SAMPLE_RESUMES = [
  {
    name: "resume_1_ai_student.txt",
    label: "Lukas Schmidt (AI Specialist - Würzburg)",
    content: `Lebenslauf: Lukas Schmidt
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
- Sprachen: Deutsch (Muttersprache), Englisch (Fließend / C1).`
  },
  {
    name: "resume_2_frontend_dev.txt",
    label: "Sophie Weber (Frontend Engineer - München)",
    content: `Lebenslauf: Sophie Weber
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
- Sprachen: Deutsch (Muttersprache), Englisch (Sehr gut / B2+).`
  },
  {
    name: "resume_3_data_analyst.txt",
    label: "Florian Fischer (Data Analyst - Berlin)",
    content: `Lebenslauf: Florian Fischer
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
- Sprachen: Deutsch (Muttersprache), Englisch (Gut / B2).`
  }
];

