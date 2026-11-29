import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, X, Terminal, Cpu, Sparkles } from 'lucide-react';
import { OllamaHealthResponse } from '../lib/types';
import { Language, translations } from '../lib/i18n';

interface OllamaStatusBarProps {
  lang: Language;
  health: OllamaHealthResponse;
  selectedModel: string;
  onSelectModel: (model: string) => void;
  demoFallback: boolean;
  onToggleDemoFallback: (enabled: boolean) => void;
  onRefreshHealth: () => void;
}

export const OllamaStatusBar: React.FC<OllamaStatusBarProps> = ({
  lang,
  health,
  selectedModel,
  onSelectModel,
  demoFallback,
  onToggleDemoFallback,
  onRefreshHealth,
}) => {
  const [showModal, setShowModal] = useState(false);
  const t = translations[lang].statusBar;

  const isConnected = health.ollama_running;
  const models = health.supported_models && health.supported_models.length > 0
    ? health.supported_models
    : ['gemma4:latest', 'qwen2.5:7b', 'llama3.1:8b', 'mistral-nemo'];

  return (
    <>
      <div className="bg-slate-100/80 border-b border-slate-200 py-2.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm">
          {/* Status Badge */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowModal(true)}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-semibold transition-all shadow-xs ${
                isConnected && !demoFallback
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 hover:bg-emerald-200/80'
                  : 'bg-amber-100 text-amber-950 border border-amber-300 hover:bg-amber-200/80'
              }`}
              title={t.setupTitleAttr}
            >
              {isConnected && !demoFallback ? (
                <>
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
                  </span>
                  <span>{t.ollamaConnected}</span>
                  {health.available_models.length > 0 && (
                    <span className="bg-emerald-200 text-emerald-950 px-2 py-0.5 rounded-full text-xs font-semibold">
                      {health.available_models.length}{' '}
                      {health.available_models.length > 1 ? t.modelPlural : t.modelSingular}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-amber-700" />
                  <span>{demoFallback ? t.demoActive : t.ollamaOffline}</span>
                </>
              )}
            </button>

            <button
              onClick={onRefreshHealth}
              className="text-slate-600 hover:text-slate-900 font-medium underline underline-offset-2 transition"
              title={t.refreshTitle}
            >
              {t.refresh}
            </button>
          </div>

          {/* Model Selector and Demo Toggle */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-2">
              <label htmlFor="model-select" className="text-slate-700 font-medium flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-slate-600" />
                <span>{t.localModel}</span>
              </label>
              <select
                id="model-select"
                value={selectedModel}
                onChange={(e) => onSelectModel(e.target.value)}
                disabled={demoFallback}
                className="bg-white border border-slate-300 text-slate-900 text-sm rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:bg-slate-100 font-mono shadow-xs"
              >
                {models.map((m) => (
                  <option key={m} value={m}>
                    {m} {m === 'gemma4:latest' || m === 'gemma4' ? t.installedStandard : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-2 pl-3 border-l border-slate-300">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={demoFallback}
                  onChange={(e) => onToggleDemoFallback(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
                <span className="ml-2.5 text-sm font-medium text-slate-700 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>{t.demoFallbackMode}</span>
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Setup Instructions Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-5">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                <Terminal className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{t.modalTitle}</h3>
                <p className="text-sm text-slate-600">{t.modalSubtitle}</p>
              </div>
            </div>

            <div className="space-y-4 text-sm text-slate-700">
              <div>
                <p className="font-semibold text-slate-900 mb-1">{t.step1Title}</p>
                <p className="text-slate-600 mb-2">
                  {t.step1Desc}{' '}
                  <a
                    href="https://ollama.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 underline font-medium"
                  >
                    https://ollama.com
                  </a>
                </p>
              </div>

              <div>
                <p className="font-semibold text-slate-900 mb-1.5">{t.step2Title}</p>
                <div className="bg-slate-900 text-slate-100 p-3 rounded-lg font-mono text-xs select-all flex items-center justify-between">
                  <code>ollama pull gemma4</code>
                </div>
                <p className="text-xs text-slate-600 mt-1.5">{t.step2Desc}</p>
              </div>

              <div>
                <p className="font-semibold text-slate-900 mb-1.5">{t.step3Title}</p>
                <div className="bg-slate-900 text-slate-100 p-3 rounded-lg font-mono text-xs select-all">
                  <code>ollama serve</code>
                </div>
                <p className="text-xs text-slate-600 mt-1.5">
                  {t.step3DescPrefix} <code>http://localhost:11434</code>. {t.step3DescSuffix}
                </p>
              </div>

              <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl text-blue-900">
                <p className="font-semibold flex items-center gap-1.5 mb-1">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                  {t.demoNoteTitle}
                </p>
                <p className="text-xs text-blue-900 leading-relaxed">{t.demoNoteDesc}</p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
