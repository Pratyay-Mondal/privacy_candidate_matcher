import React from 'react';
import { Briefcase, Sparkles, Trash2, FileText } from 'lucide-react';
import { SAMPLE_JOB_DESCRIPTION } from '../lib/sampleData';
import { Language, translations } from '../lib/i18n';

interface JobDescriptionInputProps {
  lang: Language;
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}

export const JobDescriptionInput: React.FC<JobDescriptionInputProps> = ({
  lang,
  value,
  onChange,
  disabled = false,
}) => {
  const t = translations[lang].jobInput;
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const chars = value.length;

  const handleLoadSample = () => {
    onChange(SAMPLE_JOB_DESCRIPTION);
  };

  const handleClear = () => {
    onChange('');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">{t.title}</h2>
            <p className="text-xs sm:text-sm text-slate-600">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={handleLoadSample}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition disabled:opacity-50"
            title={t.loadSampleTitle}
          >
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>{t.loadSample}</span>
          </button>

          {value && (
            <button
              type="button"
              onClick={handleClear}
              disabled={disabled}
              className="p-1.5 text-slate-500 hover:text-red-600 rounded-lg hover:bg-slate-100 transition"
              title={t.clearTitle}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="relative">
        <textarea
          rows={9}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder={t.placeholder}
          className="w-full text-sm font-mono bg-slate-50 text-slate-800 border border-slate-300 rounded-xl p-4 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition leading-relaxed disabled:opacity-50 resize-y"
        />
        {!value && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-6 text-center">
            <FileText className="w-9 h-9 text-slate-300 mb-2.5" />
            <p className="text-sm text-slate-500 font-sans max-w-sm">
              {t.emptyPrefix} <strong className="text-blue-600 font-semibold">{t.emptyStrong}</strong> {t.emptySuffix}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 px-1 font-medium">
        <span>{t.langSupported}</span>
        <span>
          {words} {t.words} &bull; {chars} {t.chars}
        </span>
      </div>
    </div>
  );
};
