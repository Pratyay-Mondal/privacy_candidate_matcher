'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  ArrowRight,
  Loader2,
  AlertCircle,
  Sparkles,
  Info
} from 'lucide-react';
import { Header } from '../components/Header';
import { OllamaStatusBar } from '../components/OllamaStatusBar';
import { JobDescriptionInput } from '../components/JobDescriptionInput';
import { ResumeUploader, UploadedResumeItem } from '../components/ResumeUploader';
import { CandidateRanking } from '../components/CandidateRanking';
import { PrivacyDiffViewer } from '../components/PrivacyDiffViewer';
import { ExportReportModal } from '../components/ExportReportModal';
import {
  OllamaHealthResponse,
  CandidateEvaluation,
  EvaluationResponse,
} from '../lib/types';
import { checkOllamaHealth, evaluateCandidatesApi } from '../lib/api';
import { Language, translations } from '../lib/i18n';

export default function Home() {
  const [lang, setLang] = useState<Language>('en');
  const t = translations[lang].home;

  const [health, setHealth] = useState<OllamaHealthResponse>({
    status: 'offline',
    ollama_running: false,
    available_models: [],
    default_model: 'gemma4:latest',
    supported_models: ['gemma4:latest', 'gemma4', 'qwen2.5:7b', 'llama3.1:8b', 'mistral-nemo'],
  });

  const [selectedModel, setSelectedModel] = useState<string>('gemma4:latest');
  const [demoFallback, setDemoFallback] = useState<boolean>(false);
  const [jobDescription, setJobDescription] = useState<string>('');
  const [resumeFiles, setResumeFiles] = useState<UploadedResumeItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // Results state
  const [evaluations, setEvaluations] = useState<CandidateEvaluation[] | null>(null);
  const [evaluatedModel, setEvaluatedModel] = useState<string>('gemma4:latest');
  const [isEvaluatedDemo, setIsEvaluatedDemo] = useState<boolean>(false);

  // Modals state
  const [diffCandidate, setDiffCandidate] = useState<CandidateEvaluation | null>(null);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);

  // Persist language choice
  useEffect(() => {
    try {
      const saved = localStorage.getItem('datenschutzmatch_lang');
      if (saved === 'de' || saved === 'en') {
        setLang(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleChangeLang = (nextLang: Language) => {
    setLang(nextLang);
    try {
      localStorage.setItem('datenschutzmatch_lang', nextLang);
    } catch {
      // ignore
    }
  };

  // Fetch Ollama health on mount
  const refreshHealth = async () => {
    try {
      const data = await checkOllamaHealth();
      setHealth(data);
      if (data.ollama_running) {
        setDemoFallback(false);
        if (data.available_models.includes('gemma4:latest')) {
          setSelectedModel('gemma4:latest');
        } else if (data.available_models.some((m) => m.startsWith('gemma4'))) {
          const gemmaModel = data.available_models.find((m) => m.startsWith('gemma4'));
          if (gemmaModel) setSelectedModel(gemmaModel);
        } else if (data.available_models.length > 0) {
          setSelectedModel(data.available_models[0]);
        }
      } else {
        setDemoFallback(true);
      }
    } catch {
      setDemoFallback(true);
    }
  };

  useEffect(() => {
    refreshHealth();
  }, []);

  // Submit evaluation
  const handleEvaluate = async () => {
    if (!jobDescription.trim()) {
      setError(t.errNoJob);
      return;
    }
    if (resumeFiles.length === 0) {
      setError(t.errNoFiles);
      return;
    }

    setError(null);
    setIsLoading(true);
    setLoadingStep(t.stepScrubbing);

    const timer = setTimeout(() => {
      setLoadingStep(demoFallback ? t.stepDemo : t.stepLlm(selectedModel));
    }, 900);

    try {
      const formData = new FormData();
      formData.append('job_description', jobDescription);
      formData.append('model_name', selectedModel);
      formData.append('demo_fallback', demoFallback ? 'true' : 'false');
      formData.append('language', lang);

      resumeFiles.forEach((item) => {
        formData.append('files', item.file, item.name);
      });

      const res: EvaluationResponse = await evaluateCandidatesApi(formData);
      setEvaluations(res.evaluations);
      setEvaluatedModel(res.model_used);
      setIsEvaluatedDemo(res.is_demo_mode);
    } catch (err: any) {
      console.error('Evaluation error:', err);
      setError(err.message || t.errGeneric);
    } finally {
      clearTimeout(timer);
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const handleReset = () => {
    setEvaluations(null);
    setError(null);
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Top Header with Language Toggle */}
      <Header lang={lang} onChangeLang={handleChangeLang} />

      {/* Ollama Health & Model Status Bar */}
      <OllamaStatusBar
        lang={lang}
        health={health}
        selectedModel={selectedModel}
        onSelectModel={setSelectedModel}
        demoFallback={demoFallback}
        onToggleDemoFallback={setDemoFallback}
        onRefreshHealth={refreshHealth}
      />

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <span className="font-medium">{error}</span>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-600 hover:text-red-800 font-bold text-lg px-2 py-0.5"
            >
              &times;
            </button>
          </div>
        )}

        {evaluations ? (
          <CandidateRanking
            lang={lang}
            evaluations={evaluations}
            modelUsed={evaluatedModel}
            isDemoMode={isEvaluatedDemo}
            onOpenPrivacyDiff={(cand) => setDiffCandidate(cand)}
            onOpenExportModal={() => setShowExportModal(true)}
            onReset={handleReset}
          />
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <JobDescriptionInput
                lang={lang}
                value={jobDescription}
                onChange={setJobDescription}
                disabled={isLoading}
              />

              <ResumeUploader
                lang={lang}
                files={resumeFiles}
                onFilesChange={setResumeFiles}
                disabled={isLoading}
              />
            </div>

            {/* Screening Action Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span>{t.pipelineReady}</span>
                </h3>
                <p className="text-sm text-slate-600">
                  {t.resumesQueued(resumeFiles.length)} &bull;{' '}
                  {demoFallback ? t.demoEvaluator : t.localViaOllama(selectedModel)} &bull;{' '}
                  {t.onPremise}
                </p>
              </div>

              <button
                type="button"
                onClick={handleEvaluate}
                disabled={isLoading || resumeFiles.length === 0 || !jobDescription.trim()}
                className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold text-white shadow-md transition-all duration-200 ${
                  isLoading
                    ? 'bg-blue-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-[0.98] shadow-blue-500/20'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{loadingStep || t.processing}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>{t.screenButton}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {/* Architecture Explainer Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-100 to-blue-50/60 border border-slate-200 text-sm text-slate-700 space-y-3">
              <div className="flex items-center space-x-2 font-bold text-slate-900 text-base">
                <Info className="w-5 h-5 text-blue-600" />
                <span>{t.explainerTitle}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                <div className="bg-white/90 p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <p className="font-bold text-slate-900 mb-1 text-sm">{t.explainer1Title}</p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{t.explainer1Desc}</p>
                </div>
                <div className="bg-white/90 p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <p className="font-bold text-slate-900 mb-1 text-sm">{t.explainer2Title}</p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{t.explainer2Desc}</p>
                </div>
                <div className="bg-white/90 p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <p className="font-bold text-slate-900 mb-1 text-sm">{t.explainer3Title}</p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{t.explainer3Desc}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Privacy Diff Modal */}
      {diffCandidate && diffCandidate.anonymization_result && (
        <PrivacyDiffViewer
          lang={lang}
          candidateName={diffCandidate.pseudonym}
          result={diffCandidate.anonymization_result}
          onClose={() => setDiffCandidate(null)}
        />
      )}

      {/* Export Report Modal */}
      {showExportModal && evaluations && (
        <ExportReportModal
          lang={lang}
          evaluations={evaluations}
          jobDescription={jobDescription}
          modelUsed={evaluatedModel}
          isDemoMode={isEvaluatedDemo}
          onClose={() => setShowExportModal(false)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-600">
          <p>
            &copy; {new Date().getFullYear()} DatenschutzMatch &bull; {t.footerBuiltWith}
          </p>
          <div className="flex items-center space-x-4">
            <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
              <Lock className="w-4 h-4" />
              <span>{t.footerGdpr}</span>
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-700 font-medium">{t.footerZeroCloud}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
