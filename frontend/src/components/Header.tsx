import React from 'react';
import { ShieldCheck, Cpu, Lock, Globe } from 'lucide-react';
import { Language, translations } from '../lib/i18n';

interface HeaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
}

export const Header: React.FC<HeaderProps> = ({ lang, onChangeLang }) => {
  const t = translations[lang].header;

  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-40 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex items-center space-x-3.5 min-w-0">
          <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 flex-shrink-0">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 whitespace-nowrap">
                Datenschutz<span className="text-blue-600">Match</span>
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
                MVP v1.0
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-0.5 truncate">{t.subtitle}</p>
          </div>
        </div>

        {/* Compliance Badges & Language Toggle (Top-Right Corner, single line) */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 flex-shrink-0 self-start lg:self-center whitespace-nowrap">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-xs">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            <span>{t.gdprBadge}</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-800 border border-indigo-200 shadow-xs">
            <Cpu className="w-3.5 h-3.5 text-indigo-600" />
            <span>{t.cloudBadge}</span>
          </div>

          {/* Language Toggle Button */}
          <div
            role="group"
            aria-label={t.languageToggleLabel}
            className="inline-flex items-center bg-slate-100 border border-slate-300 rounded-full p-0.5 shadow-xs ml-1"
          >
            <Globe className="w-3.5 h-3.5 text-slate-600 ml-2 mr-1" />
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              data-testid="lang-en"
              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                lang === 'en'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('de')}
              data-testid="lang-de"
              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                lang === 'de'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              DE
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
