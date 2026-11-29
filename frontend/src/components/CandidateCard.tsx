import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  HelpCircle,
  FileText,
  UserCheck,
  Award
} from 'lucide-react';
import { CandidateEvaluation } from '../lib/types';
import { Language, translations } from '../lib/i18n';

interface CandidateCardProps {
  lang: Language;
  rank: number;
  candidate: CandidateEvaluation;
  onOpenPrivacyDiff: (candidate: CandidateEvaluation) => void;
}

export const CandidateCard: React.FC<CandidateCardProps> = ({
  lang,
  rank,
  candidate,
  onOpenPrivacyDiff,
}) => {
  const t = translations[lang].card;
  const [isExpanded, setIsExpanded] = useState(true);

  const getScoreBadgeClass = (score: number) => {
    if (score >= 75) {
      return 'bg-emerald-50 text-emerald-800 border-emerald-300 ring-emerald-500/20';
    }
    if (score >= 50) {
      return 'bg-amber-50 text-amber-800 border-amber-300 ring-amber-500/20';
    }
    return 'bg-rose-50 text-rose-800 border-rose-300 ring-rose-500/20';
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md">
      {/* Top Banner / Summary */}
      <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/80 bg-slate-50/60">
        <div className="flex items-start sm:items-center space-x-3.5">
          <div className="flex-shrink-0 w-9 h-9 rounded-full bg-slate-900 text-white font-bold text-sm flex items-center justify-center shadow-xs">
            #{rank}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-blue-600" />
                <span>{candidate.pseudonym}</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-md text-xs font-mono text-slate-700 bg-slate-100 border border-slate-300">
                {candidate.filename}
              </span>
            </div>

            <p className="text-sm text-slate-600 mt-1">{t.subtitle}</p>
          </div>
        </div>

        {/* Match Score & Actions */}
        <div className="flex flex-wrap items-center gap-3 self-end sm:self-center">
          <div
            className={`inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-xl border ring-2 font-bold text-base shadow-xs ${getScoreBadgeClass(
              candidate.match_score
            )}`}
          >
            <Award className="w-4 h-4" />
            <span>{candidate.match_score} / 100 {t.matchLabel}</span>
          </div>

          {candidate.anonymization_result && (
            <button
              onClick={() => onOpenPrivacyDiff(candidate)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-xl bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 shadow-xs transition"
              title={t.privacyDiffTitle}
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>{t.privacyDiff}</span>
            </button>
          )}

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-200/70 transition"
            title={isExpanded ? t.collapse : t.expand}
          >
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Details */}
      {isExpanded && (
        <div className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Matched Skills */}
            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200">
              <h4 className="text-sm font-bold text-emerald-950 mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{t.matchedSkills(candidate.matched_skills.length)}</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {candidate.matched_skills.length > 0 ? (
                  candidate.matched_skills.map((skill, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg text-sm font-medium bg-emerald-100 text-emerald-900 border border-emerald-200"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-slate-500 italic">{t.noMatchedSkills}</span>
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
              <h4 className="text-sm font-bold text-amber-950 mb-3 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>{t.missingSkills(candidate.missing_skills.length)}</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {candidate.missing_skills.length > 0 ? (
                  candidate.missing_skills.map((skill, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg text-sm font-medium bg-amber-100 text-amber-950 border border-amber-200"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-slate-500 italic">{t.noMissingSkills}</span>
                )}
              </div>
            </div>
          </div>

          {/* Objective Summary */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-600" />
              <span>{t.summaryTitle}</span>
            </h4>
            <p className="text-sm sm:text-base text-slate-800 leading-relaxed">{candidate.summary}</p>
          </div>

          {/* 3 Tailored Technical Interview Questions */}
          <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200">
            <h4 className="text-sm font-bold text-blue-950 mb-3 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-blue-600" />
              <span>{t.questionsTitle}</span>
            </h4>
            <ul className="space-y-2.5 text-sm sm:text-base text-slate-800">
              {candidate.interview_questions.map((q, idx) => (
                <li key={idx} className="flex items-start space-x-2.5">
                  <span className="font-bold text-blue-700 flex-shrink-0">{idx + 1}.</span>
                  <span className="leading-relaxed">{q}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
