export type Language = 'en' | 'de';

export interface Translations {
  header: {
    subtitle: string;
    gdprBadge: string;
    cloudBadge: string;
    languageToggleLabel: string;
  };
  statusBar: {
    ollamaConnected: string;
    modelSingular: string;
    modelPlural: string;
    demoActive: string;
    ollamaOffline: string;
    setupTitleAttr: string;
    refresh: string;
    refreshTitle: string;
    localModel: string;
    installedStandard: string;
    demoFallbackMode: string;
    modalTitle: string;
    modalSubtitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3DescPrefix: string;
    step3DescSuffix: string;
    demoNoteTitle: string;
    demoNoteDesc: string;
    close: string;
  };
  jobInput: {
    title: string;
    subtitle: string;
    loadSample: string;
    loadSampleTitle: string;
    clearTitle: string;
    placeholder: string;
    emptyPrefix: string;
    emptyStrong: string;
    emptySuffix: string;
    langSupported: string;
    words: string;
    chars: string;
  };
  uploader: {
    title: string;
    subtitle: string;
    loadSamples: string;
    loadSamplesTitle: string;
    clearAllTitle: string;
    dragPrefix: string;
    dragOr: string;
    dragSuffix: string;
    dragSubtext: string;
    readyLabel: (count: number) => string;
    sampleBadge: string;
  };
  home: {
    errNoJob: string;
    errNoFiles: string;
    errGeneric: string;
    stepScrubbing: string;
    stepDemo: string;
    stepLlm: (model: string) => string;
    pipelineReady: string;
    resumesQueued: (count: number) => string;
    demoEvaluator: string;
    localViaOllama: (model: string) => string;
    onPremise: string;
    processing: string;
    screenButton: string;
    explainerTitle: string;
    explainer1Title: string;
    explainer1Desc: string;
    explainer2Title: string;
    explainer2Desc: string;
    explainer3Title: string;
    explainer3Desc: string;
    footerBuiltWith: string;
    footerGdpr: string;
    footerZeroCloud: string;
  };
  ranking: {
    leaderboardTitle: (count: number) => string;
    demoMode: string;
    localOllama: string;
    avgScore: string;
    topScore: string;
    exportReport: string;
    newScreening: string;
    newScreeningTitle: string;
    searchPlaceholder: string;
    showingCount: (shown: number, total: number) => string;
    noMatches: (query: string) => string;
  };
  card: {
    subtitle: string;
    matchLabel: string;
    privacyDiff: string;
    privacyDiffTitle: string;
    collapse: string;
    expand: string;
    matchedSkills: (count: number) => string;
    noMatchedSkills: string;
    missingSkills: (count: number) => string;
    noMissingSkills: string;
    summaryTitle: string;
    questionsTitle: string;
  };
  diffViewer: {
    titlePrefix: string;
    cloudBadge: string;
    subtitle: string;
    redactedLabel: (count: number) => string;
    tabSideBySide: string;
    tabAnonymized: string;
    tabRaw: string;
    copied: string;
    copyAnonymized: string;
    rawHeader: string;
    neverSentBadge: string;
    anonymizedHeader: string;
    gdprBadge: string;
    anonymizedSingleHeader: string;
    rawSingleHeader: string;
    footerNote: string;
    closeViewer: string;
  };
  exportModal: {
    title: string;
    subtitle: string;
    formatLabel: string;
    copied: string;
    copy: string;
    footerNote: string;
    cancel: string;
    exporting: string;
    download: (fmt: string) => string;
    reportTitle: string;
    generated: string;
    engine: string;
    compliance: string;
    jobReq: string;
    leaderboard: string;
    score: string;
    source: string;
    matched: string;
    missing: string;
    none: string;
    assessment: string;
    questions: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    header: {
      subtitle: 'Privacy-First AI Candidate Screening & Ranking for German HR (DSGVO / EU AI Act)',
      gdprBadge: 'GDPR Art. 25 & 32',
      cloudBadge: '0 Bytes to Cloud',
      languageToggleLabel: 'Switch language',
    },
    statusBar: {
      ollamaConnected: 'Ollama Connected',
      modelSingular: 'model',
      modelPlural: 'models',
      demoActive: 'Demo Fallback Mode Active',
      ollamaOffline: 'Ollama Offline — Click for Setup',
      setupTitleAttr: 'Click for setup instructions',
      refresh: 'Refresh',
      refreshTitle: 'Re-check Ollama health',
      localModel: 'Local Model:',
      installedStandard: '(Installed / Standard)',
      demoFallbackMode: 'Demo Fallback Mode',
      modalTitle: 'Local Ollama Setup Guide',
      modalSubtitle: 'How to start local LLM inference without cloud APIs',
      step1Title: '1. Install Ollama (macOS / Linux / Windows)',
      step1Desc: 'Download and install Ollama from',
      step2Title: '2. Pull Recommended Model (Gemma 4 / Qwen 2.5)',
      step2Desc: 'Alternatives: ollama pull qwen2.5:7b or ollama pull llama3.1:8b',
      step3Title: '3. Start the Ollama Service',
      step3DescPrefix: 'Ollama listens on',
      step3DescSuffix: 'Once running, click "Refresh" above!',
      demoNoteTitle: 'Testing without Ollama?',
      demoNoteDesc:
        'You can keep "Demo Fallback Mode" enabled to test full PDF extraction, Presidio PII redaction, and simulated structured candidate scoring immediately without downloading any model weights.',
      close: 'Close',
    },
    jobInput: {
      title: 'Job Description (Stellenanzeige)',
      subtitle: 'Requirements and target skills for the position',
      loadSample: 'Load Sample',
      loadSampleTitle: 'Load realistic sample German HR posting',
      clearTitle: 'Clear text',
      placeholder:
        'Paste job posting here (in German or English)... e.g. Werkstudent AI & Full-Stack Developer (FastAPI, PyTorch, React, Local LLMs)...',
      emptyPrefix: 'Enter target role requirements or click',
      emptyStrong: 'Load Sample',
      emptySuffix: 'above',
      langSupported: 'Language: DE / EN supported',
      words: 'words',
      chars: 'chars',
    },
    uploader: {
      title: 'Candidate CVs (Lebensläufe)',
      subtitle: 'Upload multiple PDF or TXT resumes for batch screening',
      loadSamples: 'Load 3 Sample CVs',
      loadSamplesTitle: 'Load 3 realistic German sample resumes (AI student, Frontend dev, Data analyst)',
      clearAllTitle: 'Clear all uploaded files',
      dragPrefix: 'Drag & drop',
      dragOr: 'or',
      dragSuffix: 'resumes here, or browse',
      dragSubtext: 'Files are parsed in-memory and PII is scrubbed before any model evaluation',
      readyLabel: (count) => `Ready for Anonymization (${count}):`,
      sampleBadge: 'Sample',
    },
    home: {
      errNoJob: 'Please provide a job description first.',
      errNoFiles: 'Please upload or load at least one candidate resume.',
      errGeneric: 'An error occurred during evaluation. Please verify server connection.',
      stepScrubbing: 'Scrubbing PII with Microsoft Presidio & German recognizers...',
      stepDemo: 'Running Deterministic Skill Analysis & Scoring...',
      stepLlm: (model) => `Evaluating with local model (${model})...`,
      pipelineReady: 'Privacy-First AI Pipeline Ready',
      resumesQueued: (count) => `${count} resume${count !== 1 ? 's' : ''} queued`,
      demoEvaluator: 'Demo Fallback Evaluator',
      localViaOllama: (model) => `Local ${model} via Ollama`,
      onPremise: '100% On-Premise',
      processing: 'Processing Candidates...',
      screenButton: 'Anonymize & Screen Candidates',
      explainerTitle: 'How DatenschutzMatch Protects Candidate Privacy:',
      explainer1Title: '1. Text Extraction',
      explainer1Desc:
        'PDFs are extracted entirely in memory with PyPDF. No temporary files are written to disk.',
      explainer2Title: '2. Presidio PII Scrubbing',
      explainer2Desc:
        'Names, emails, German phone numbers, and addresses are replaced with persistent tags ([PERSON_1], etc.).',
      explainer3Title: '3. Local AI Evaluation',
      explainer3Desc:
        'Only anonymized technical content is forwarded to the local Ollama instance (0 bytes sent to external cloud).',
      footerBuiltWith: 'Built with FastAPI, Microsoft Presidio, Ollama & Next.js',
      footerGdpr: 'EU GDPR Art. 5, 25 & 32',
      footerZeroCloud: 'Zero-Cloud AI Architecture',
    },
    ranking: {
      leaderboardTitle: (count) => `Candidate Leaderboard (${count} Screened)`,
      demoMode: '(Demo Mode)',
      localOllama: '(Local Ollama)',
      avgScore: 'Avg Score:',
      topScore: 'Top Score:',
      exportReport: 'Export Report',
      newScreening: 'New Screening',
      newScreeningTitle: 'Screen new batch of resumes',
      searchPlaceholder: 'Search candidate or skill (e.g. FastAPI, Python)...',
      showingCount: (shown, total) => `Showing ${shown} of ${total} candidate${total > 1 ? 's' : ''}`,
      noMatches: (query) => `No candidates matched "${query}". Try a different search term.`,
    },
    card: {
      subtitle: 'Anonymized Technical Screening • Bias-free assessment',
      matchLabel: 'Match',
      privacyDiff: 'Privacy Diff',
      privacyDiffTitle: 'Inspect side-by-side raw vs anonymized text diff',
      collapse: 'Collapse card',
      expand: 'Expand card',
      matchedSkills: (count) => `Matched Technical Skills (${count})`,
      noMatchedSkills: 'No direct matches identified.',
      missingSkills: (count) => `Identified Growth Areas / Missing Skills (${count})`,
      noMissingSkills: 'Satisfies all primary core requirements.',
      summaryTitle: 'Objective Evaluation Summary',
      questionsTitle: '3 Tailored Technical Interview Questions',
    },
    diffViewer: {
      titlePrefix: 'Datenschutz Audit Diff',
      cloudBadge: '100% Local Inference — 0 Bytes Sent to Cloud',
      subtitle: 'Presidio PII Scrubbing Layer • GDPR Art. 5 (Data Minimization) & Art. 25 (Privacy by Design)',
      redactedLabel: (count) => `Redacted PII Entities (${count}):`,
      tabSideBySide: 'Side-by-Side',
      tabAnonymized: 'Anonymized Only',
      tabRaw: 'Raw CV Only',
      copied: 'Copied',
      copyAnonymized: 'Copy Anonymized',
      rawHeader: 'Raw Extracted Resume (Contains PII)',
      neverSentBadge: 'NEVER sent to LLM',
      anonymizedHeader: 'Anonymized Text (Input to Local LLM)',
      gdprBadge: 'GDPR Compliant',
      anonymizedSingleHeader: 'Anonymized Candidate Payload Sent to Local LLM',
      rawSingleHeader: 'Raw Extracted Resume Text (In-Memory Processing Only)',
      footerNote:
        'Presidio NLP Analyzers executed strictly in local RAM. Zero persistent storage of un-redacted PII.',
      closeViewer: 'Close Viewer',
    },
    exportModal: {
      title: 'Export Anonymized Audit Report',
      subtitle: 'GDPR-compliant evaluation documentation for HR hiring committees',
      formatLabel: 'Format:',
      copied: 'Copied',
      copy: 'Copy',
      footerNote: 'Zero personally identifiable information included in export.',
      cancel: 'Cancel',
      exporting: 'Exporting...',
      download: (fmt) => `Download ${fmt}`,
      reportTitle: '# DatenschutzMatch — Anonymized Candidate Evaluation Report',
      generated: 'Generated:',
      engine: 'Engine:',
      compliance: 'Compliance:',
      jobReq: '## Target Job Requirements',
      leaderboard: '## Candidate Leaderboard',
      score: 'Score:',
      source: 'Source:',
      matched: 'Matched Skills:',
      missing: 'Missing Skills:',
      none: 'None',
      assessment: '#### Technical Assessment',
      questions: '#### Interview Questions',
    },
  },
  de: {
    header: {
      subtitle: 'Datenschutzkonformes KI-Recruiting & Ranking (DSGVO / EU AI Act)',
      gdprBadge: 'DSGVO Art. 25 & 32',
      cloudBadge: '0 Bytes in die Cloud',
      languageToggleLabel: 'Sprache wechseln',
    },
    statusBar: {
      ollamaConnected: 'Ollama Verbunden',
      modelSingular: 'Modell',
      modelPlural: 'Modelle',
      demoActive: 'Demo-Fallback-Modus Aktiv',
      ollamaOffline: 'Ollama Offline — Klicken für Einrichtung',
      setupTitleAttr: 'Klicken für Einrichtungsanleitung',
      refresh: 'Aktualisieren',
      refreshTitle: 'Ollama-Status neu prüfen',
      localModel: 'Lokales Modell:',
      installedStandard: '(Installiert / Standard)',
      demoFallbackMode: 'Demo-Fallback-Modus',
      modalTitle: 'Lokale Ollama-Einrichtungsanleitung',
      modalSubtitle: 'Lokale KI-Inferenz ohne Cloud-APIs starten',
      step1Title: '1. Ollama installieren (macOS / Linux / Windows)',
      step1Desc: 'Laden Sie Ollama herunter und installieren Sie es von',
      step2Title: '2. Empfohlenes Modell laden (Gemma 4 / Qwen 2.5)',
      step2Desc: 'Alternativen: ollama pull qwen2.5:7b oder ollama pull llama3.1:8b',
      step3Title: '3. Ollama-Dienst starten',
      step3DescPrefix: 'Ollama lauscht auf',
      step3DescSuffix: 'Klicken Sie danach oben auf „Aktualisieren“!',
      demoNoteTitle: 'Ohne Ollama testen?',
      demoNoteDesc:
        'Sie können den „Demo-Fallback-Modus“ aktiviert lassen, um PDF-Extraktion, Presidio-PII-Anonymisierung und strukturiertes Bewerber-Scoring sofort ohne Modell-Download zu testen.',
      close: 'Schließen',
    },
    jobInput: {
      title: 'Stellenanzeige (Job Description)',
      subtitle: 'Anforderungen und gesuchte Kompetenzen für die Position',
      loadSample: 'Beispiel laden',
      loadSampleTitle: 'Realistische deutsche HR-Stellenanzeige laden',
      clearTitle: 'Text leeren',
      placeholder:
        'Stellenanzeige hier einfügen (Deutsch oder Englisch)... z. B. Werkstudent AI & Full-Stack Developer (FastAPI, PyTorch, React, Lokale LLMs)...',
      emptyPrefix: 'Stellenanforderungen eingeben oder oben auf',
      emptyStrong: 'Beispiel laden',
      emptySuffix: 'klicken',
      langSupported: 'Sprache: DE / EN unterstützt',
      words: 'Wörter',
      chars: 'Zeichen',
    },
    uploader: {
      title: 'Lebensläufe (Candidate CVs)',
      subtitle: 'Mehrere PDF- oder TXT-Lebensläufe für das Batch-Screening hochladen',
      loadSamples: '3 Beispiel-CVs laden',
      loadSamplesTitle: '3 realistische deutsche Beispiel-Lebensläufe laden (KI-Student, Frontend-Dev, Data Analyst)',
      clearAllTitle: 'Alle hochgeladenen Dateien entfernen',
      dragPrefix: 'Dateien hierher ziehen (',
      dragOr: 'oder',
      dragSuffix: ') oder auswählen',
      dragSubtext: 'Dateien werden im Arbeitsspeicher geparst und vor der KI-Auswertung anonymisiert',
      readyLabel: (count) => `Bereit zur Anonymisierung (${count}):`,
      sampleBadge: 'Beispiel',
    },
    home: {
      errNoJob: 'Bitte geben Sie zuerst eine Stellenanzeige ein.',
      errNoFiles: 'Bitte laden Sie mindestens einen Lebenslauf hoch.',
      errGeneric: 'Bei der Auswertung ist ein Fehler aufgetreten. Bitte prüfen Sie die Serververbindung.',
      stepScrubbing: 'Entferne personenbezogene Daten mit Microsoft Presidio...',
      stepDemo: 'Führe deterministische Skill-Analyse & Bewertung durch...',
      stepLlm: (model) => `Bewerte Kandidaten lokal mit Modell (${model})...`,
      pipelineReady: 'Datenschutz-KI-Pipeline Bereit',
      resumesQueued: (count) => `${count} Lebenslauf${count !== 1 ? 'e' : ''} in Warteschlange`,
      demoEvaluator: 'Demo-Fallback-Auswertung',
      localViaOllama: (model) => `Lokal ${model} via Ollama`,
      onPremise: '100 % On-Premise',
      processing: 'Kandidaten werden verarbeitet...',
      screenButton: 'Anonymisieren & Kandidaten bewerten',
      explainerTitle: 'So schützt DatenschutzMatch die Privatsphäre der Bewerber:',
      explainer1Title: '1. Textextraktion',
      explainer1Desc:
        'PDFs werden vollständig im RAM mit PyPDF extrahiert. Es werden keine temporären Dateien gespeichert.',
      explainer2Title: '2. Presidio PII-Anonymisierung',
      explainer2Desc:
        'Namen, E-Mails, deutsche Telefonnummern und Adressen werden durch konsistente Tags ([PERSON_1], etc.) ersetzt.',
      explainer3Title: '3. Lokale KI-Auswertung',
      explainer3Desc:
        'Nur anonymisierte Fachinhalte werden an die lokale Ollama-Instanz gesendet (0 Bytes an externe Clouds).',
      footerBuiltWith: 'Entwickelt mit FastAPI, Microsoft Presidio, Ollama & Next.js',
      footerGdpr: 'EU-DSGVO Art. 5, 25 & 32',
      footerZeroCloud: 'Zero-Cloud-KI-Architektur',
    },
    ranking: {
      leaderboardTitle: (count) => `Kandidaten-Ranking (${count} geprüft)`,
      demoMode: '(Demo-Modus)',
      localOllama: '(Lokales Ollama)',
      avgScore: 'Ø Score:',
      topScore: 'Top Score:',
      exportReport: 'Bericht exportieren',
      newScreening: 'Neues Screening',
      newScreeningTitle: 'Neue Bewerber-Auswahl prüfen',
      searchPlaceholder: 'Kandidat oder Skill suchen (z. B. FastAPI, Python)...',
      showingCount: (shown, total) => `${shown} von ${total} Kandidat${total > 1 ? 'en' : ''} angezeigt`,
      noMatches: (query) => `Keine Kandidaten für „${query}“ gefunden. Versuchen Sie einen anderen Suchbegriff.`,
    },
    card: {
      subtitle: 'Anonymisiertes Fach-Screening • Vorurteilsfreie Bewertung',
      matchLabel: 'Match',
      privacyDiff: 'Datenschutz-Diff',
      privacyDiffTitle: 'Rohdaten vs. anonymisierten Text im Vergleich prüfen',
      collapse: 'Karte einklappen',
      expand: 'Karte ausklappen',
      matchedSkills: (count) => `Übereinstimmende Skills (${count})`,
      noMatchedSkills: 'Keine direkten Übereinstimmungen erkannt.',
      missingSkills: (count) => `Entwicklungsfelder / Fehlende Skills (${count})`,
      noMissingSkills: 'Erfüllt alle wesentlichen Kernanforderungen.',
      summaryTitle: 'Objektive Bewertungszusammenfassung',
      questionsTitle: '3 maßgeschneiderte technische Interviewfragen',
    },
    diffViewer: {
      titlePrefix: 'Datenschutz-Audit-Diff',
      cloudBadge: '100 % Lokale Inferenz — 0 Bytes an Cloud gesendet',
      subtitle: 'Presidio PII-Filter • DSGVO Art. 5 (Datenminimierung) & Art. 25 (Privacy by Design)',
      redactedLabel: (count) => `Geschwärzte PII-Entitäten (${count}):`,
      tabSideBySide: 'Nebeneinander',
      tabAnonymized: 'Nur Anonymisiert',
      tabRaw: 'Nur Original-CV',
      copied: 'Kopiert',
      copyAnonymized: 'Anonymisiert kopieren',
      rawHeader: 'Extrahierter Original-Lebenslauf (Enthält PII)',
      neverSentBadge: 'NIEMALS an LLM gesendet',
      anonymizedHeader: 'Anonymisierter Text (Eingabe für lokales LLM)',
      gdprBadge: 'DSGVO-konform',
      anonymizedSingleHeader: 'Anonymisierte Kandidatendaten für lokales LLM',
      rawSingleHeader: 'Extrahierter Originaltext (Nur im Arbeitsspeicher)',
      footerNote:
        'Presidio NLP-Analyse erfolgt ausschließlich im lokalen RAM. Keine dauerhafte Speicherung ungeschwärzter PII.',
      closeViewer: 'Ansicht schließen',
    },
    exportModal: {
      title: 'Anonymisierten Audit-Bericht exportieren',
      subtitle: 'DSGVO-konforme Bewertungsdokumentation für HR-Auswahlgremien & Betriebsrat',
      formatLabel: 'Format:',
      copied: 'Kopiert',
      copy: 'Kopieren',
      footerNote: 'Keine personenbezogenen Daten im Export enthalten.',
      cancel: 'Abbrechen',
      exporting: 'Exportiere...',
      download: (fmt) => `${fmt} herunterladen`,
      reportTitle: '# DatenschutzMatch — Anonymisierter Kandidaten-Bewertungsbericht',
      generated: 'Erstellt:',
      engine: 'KI-Engine:',
      compliance: 'Datenschutz:',
      jobReq: '## Stellenanforderungen',
      leaderboard: '## Kandidaten-Ranking',
      score: 'Score:',
      source: 'Quelldatei:',
      matched: 'Übereinstimmende Skills:',
      missing: 'Fehlende Skills:',
      none: 'Keine',
      assessment: '#### Objektive Fachbewertung',
      questions: '#### Technische Interviewfragen',
    },
  },
};
