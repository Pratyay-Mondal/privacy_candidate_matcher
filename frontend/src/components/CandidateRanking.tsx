import React, { useState } from 'react';
import {
  Trophy,
  Download,
  Search,
  RefreshCw,
  Cpu,
} from 'lucide-react';
import { CandidateEvaluation } from '../lib/types';
import { CandidateCard } from './CandidateCard';
import { Language, translations } from '../lib/i18n';

interface CandidateRankingProps {
  lang: Language;
  evaluations: CandidateEvaluation[];
  modelUsed: string;
  isDemoMode: boolean;
  onOpenPrivacyDiff: (candidate: CandidateEvaluation) => void;
  onOpenExportModal: () => void;
  onReset: () => void;
}

export const CandidateRanking: React.FC<CandidateRankingProps> = ({
  lang,
  evaluations,
  modelUsed,
  isDemoMode,
  onOpenPrivacyDiff,
  onOpenExportModal,
  onReset,
}) => {
  const t = translations[lang].ranking;
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = evaluations.filter((c) => {
    const q = searchQuery.toLowerCase();
    const inName = c.pseudonym.toLowerCase().includes(q) || c.filename.toLowerCase().includes(q);
    const inSkills = c.matched_skills.some((s) => s.toLowerCase().includes(q));
    return inName || inSkills;
  });

  const avgScore = evaluations.length > 0
    ? Math.round(evaluations.reduce((acc, c) => acc + c.match_score, 0) / evaluations.length)
    : 0;

  const topScore = evaluations.length > 0 ? evaluations[0].match_score : 0;

  return (
    <div className="space-y-6">
      {/* Overview Stats Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 shadow-xs">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t.leaderboardTitle(evaluations.length)}
            </h2>
            <div className="flex flex-wrap items-center gap-2.5 text-sm text-slate-600 mt-1">
              <span className="flex items-center gap-1.5 font-semibold text-slate-800">
                <Cpu className="w-4 h-4 text-blue-600" />
                {modelUsed} {isDemoMode ? t.demoMode : t.localOllama}
              </span>
              <span className="text-slate-300">&bull;</span>
              <span>{t.avgScore} <strong className="text-slate-900">{avgScore}/100</strong></span>
              <span className="text-slate-300">&bull;</span>
              <span>{t.topScore} <strong className="text-slate-900">{topScore}/100</strong></span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 self-start md:self-center">
          <button
            onClick={onOpenExportModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-slate-900 text-white hover:bg-slate-800 shadow-sm transition"
          >
            <Download className="w-4 h-4" />
            <span>{t.exportReport}</span>
          </button>

          <button
            onClick={onReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
            title={t.newScreeningTitle}
          >
            <RefreshCw className="w-4 h-4" />
            <span>{t.newScreening}</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition shadow-xs"
          />
        </div>

        <div className="text-sm font-medium text-slate-600">
          {t.showingCount(filtered.length, evaluations.length)}
        </div>
      </div>

      {/* Candidate Cards List */}
      <div className="space-y-5">
        {filtered.map((candidate, idx) => (
          <CandidateCard
            key={candidate.candidate_id}
            lang={lang}
            rank={idx + 1}
            candidate={candidate}
            onOpenPrivacyDiff={onOpenPrivacyDiff}
          />
        ))}

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-600 text-sm">
            {t.noMatches(searchQuery)}
          </div>
        )}
      </div>
    </div>
  );
};
