import React, { useState } from 'react';
import { X, ShieldCheck, Lock, FileText, CheckCircle2, Copy, Check } from 'lucide-react';
import { AnonymizationResult } from '../lib/types';
import { Language, translations } from '../lib/i18n';

interface PrivacyDiffViewerProps {
  lang: Language;
  candidateName?: string;
  result: AnonymizationResult;
  onClose: () => void;
}

export const PrivacyDiffViewer: React.FC<PrivacyDiffViewerProps> = ({
  lang,
  candidateName = 'Kandidat',
  result,
  onClose,
}) => {
  const t = translations[lang].diffViewer;
  const [activeTab, setActiveTab] = useState<'side-by-side' | 'anonymized' | 'raw'>('side-by-side');
  const [copied, setCopied] = useState(false);

  const handleCopyAnonymized = () => {
    navigator.clipboard.writeText(result.anonymized_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderHighlightedAnonymizedText = (text: string) => {
    const tokenRegex = /(\[(?:PERSON|EMAIL|PHONE|LOCATION|URL|PII)_[0-9]+\])/g;
    const parts = text.split(tokenRegex);

    return parts.map((part, i) => {
      if (part.startsWith('[PERSON_')) {
        return (
          <span key={i} className="inline-block px-2 py-0.5 mx-0.5 rounded font-mono text-xs font-semibold bg-violet-100 text-violet-900 border border-violet-300">
            {part}
          </span>
        );
      }
      if (part.startsWith('[EMAIL_')) {
        return (
          <span key={i} className="inline-block px-2 py-0.5 mx-0.5 rounded font-mono text-xs font-semibold bg-emerald-100 text-emerald-900 border border-emerald-300">
            {part}
          </span>
        );
      }
      if (part.startsWith('[PHONE_')) {
        return (
          <span key={i} className="inline-block px-2 py-0.5 mx-0.5 rounded font-mono text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300">
            {part}
          </span>
        );
      }
      if (part.startsWith('[LOCATION_')) {
        return (
          <span key={i} className="inline-block px-2 py-0.5 mx-0.5 rounded font-mono text-xs font-semibold bg-purple-100 text-purple-900 border border-purple-300">
            {part}
          </span>
        );
      }
      if (part.startsWith('[URL_')) {
        return (
          <span key={i} className="inline-block px-2 py-0.5 mx-0.5 rounded font-mono text-xs font-semibold bg-sky-100 text-sky-900 border border-sky-300">
            {part}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-sm p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-6xl w-full h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-3.5">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-lg font-bold text-slate-900">
                  {t.titlePrefix} — {candidateName}
                </h3>
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {t.cloudBadge}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-0.5">{t.subtitle}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stats & Entity chips */}
        <div className="px-5 py-3 bg-emerald-50/60 border-b border-emerald-200/70 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-emerald-950 flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-emerald-600" />
              <span>{t.redactedLabel(result.stats.total_redacted)}</span>
            </span>

            {Object.entries(result.stats.by_type).map(([type, count]) => (
              <span
                key={type}
                className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-white text-slate-800 border border-slate-300 shadow-2xs"
              >
                {type}: <strong className="text-slate-950">{count}</strong>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex rounded-lg bg-slate-200/80 p-1 text-xs font-semibold">
              <button
                onClick={() => setActiveTab('side-by-side')}
                className={`px-3 py-1 rounded-md transition ${
                  activeTab === 'side-by-side' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.tabSideBySide}
              </button>
              <button
                onClick={() => setActiveTab('anonymized')}
                className={`px-3 py-1 rounded-md transition ${
                  activeTab === 'anonymized' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.tabAnonymized}
              </button>
              <button
                onClick={() => setActiveTab('raw')}
                className={`px-3 py-1 rounded-md transition ${
                  activeTab === 'raw' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.tabRaw}
              </button>
            </div>

            <button
              onClick={handleCopyAnonymized}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 transition"
              title={t.copyAnonymized}
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
              <span>{copied ? t.copied : t.copyAnonymized}</span>
            </button>
          </div>
        </div>

        {/* Content Pane */}
        <div className="flex-1 overflow-hidden p-5 bg-slate-100/70">
          {activeTab === 'side-by-side' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
              <div className="flex flex-col bg-white rounded-xl border border-slate-300 shadow-xs overflow-hidden h-full">
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-sm font-semibold text-slate-800 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-500" />
                    <span>{t.rawHeader}</span>
                  </span>
                  <span className="text-xs text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded font-semibold">
                    {t.neverSentBadge}
                  </span>
                </div>
                <div className="flex-1 p-4 overflow-y-auto font-mono text-sm text-slate-800 whitespace-pre-wrap leading-relaxed select-text">
                  {result.original_text}
                </div>
              </div>

              <div className="flex flex-col bg-white rounded-xl border border-emerald-400 shadow-xs overflow-hidden h-full">
                <div className="px-4 py-2.5 bg-emerald-50 border-b border-emerald-200 text-sm font-semibold text-emerald-950 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>{t.anonymizedHeader}</span>
                  </span>
                  <span className="text-xs text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded font-semibold">
                    {t.gdprBadge}
                  </span>
                </div>
                <div className="flex-1 p-4 overflow-y-auto font-mono text-sm text-slate-900 whitespace-pre-wrap leading-relaxed select-text bg-emerald-50/15">
                  {renderHighlightedAnonymizedText(result.anonymized_text)}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'anonymized' && (
            <div className="bg-white rounded-xl border border-emerald-400 shadow-xs overflow-hidden h-full flex flex-col">
              <div className="px-4 py-2.5 bg-emerald-50 border-b border-emerald-200 text-sm font-semibold text-emerald-950">
                {t.anonymizedSingleHeader}
              </div>
              <div className="flex-1 p-5 overflow-y-auto font-mono text-sm text-slate-900 whitespace-pre-wrap leading-relaxed select-text">
                {renderHighlightedAnonymizedText(result.anonymized_text)}
              </div>
            </div>
          )}

          {activeTab === 'raw' && (
            <div className="bg-white rounded-xl border border-slate-300 shadow-xs overflow-hidden h-full flex flex-col">
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-sm font-semibold text-slate-800">
                {t.rawSingleHeader}
              </div>
              <div className="flex-1 p-5 overflow-y-auto font-mono text-sm text-slate-800 whitespace-pre-wrap leading-relaxed select-text">
                {result.original_text}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-white flex items-center justify-between text-sm text-slate-600">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{t.footerNote}</span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition"
          >
            {t.closeViewer}
          </button>
        </div>
      </div>
    </div>
  );
};
