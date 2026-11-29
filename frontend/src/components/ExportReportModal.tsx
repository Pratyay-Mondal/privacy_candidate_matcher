import React, { useState } from 'react';
import { X, Download, Copy, Check, FileText, Code2, ShieldCheck } from 'lucide-react';
import { CandidateEvaluation } from '../lib/types';
import { exportEvaluationsApi } from '../lib/api';
import { Language, translations } from '../lib/i18n';

interface ExportReportModalProps {
  lang: Language;
  evaluations: CandidateEvaluation[];
  jobDescription: string;
  modelUsed: string;
  isDemoMode: boolean;
  onClose: () => void;
}

export const ExportReportModal: React.FC<ExportReportModalProps> = ({
  lang,
  evaluations,
  jobDescription,
  modelUsed,
  isDemoMode,
  onClose,
}) => {
  const t = translations[lang].exportModal;
  const rt = translations[lang].ranking;
  const [format, setFormat] = useState<'markdown' | 'json'>('markdown');
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const generateMarkdownPreview = () => {
    const lines = [
      t.reportTitle,
      `**${t.generated}** ${new Date().toUTCString()}`,
      `**${t.engine}** ${modelUsed} ${isDemoMode ? rt.demoMode : rt.localOllama}`,
      `**${t.compliance}** EU GDPR / DSGVO Art. 25 & EU AI Act (0 bytes to cloud)`,
      '',
      t.jobReq,
      '```',
      jobDescription.trim() || 'N/A',
      '```',
      '',
      t.leaderboard,
      ''
    ];

    evaluations.forEach((cand, idx) => {
      lines.push(`### #${idx + 1} ${cand.pseudonym} — ${t.score} ${cand.match_score}/100`);
      lines.push(`- **${t.source}** \`${cand.filename}\``);
      lines.push(`- **${t.matched}** ${cand.matched_skills.join(', ') || t.none}`);
      lines.push(`- **${t.missing}** ${cand.missing_skills.join(', ') || t.none}`);
      lines.push('');
      lines.push(t.assessment);
      lines.push(cand.summary);
      lines.push('');
      lines.push(t.questions);
      cand.interview_questions.forEach((q, qIdx) => {
        lines.push(`  ${qIdx + 1}. ${q}`);
      });
      lines.push('');
      lines.push('---');
      lines.push('');
    });

    return lines.join('\n');
  };

  const previewContent = format === 'markdown'
    ? generateMarkdownPreview()
    : JSON.stringify(
        {
          job_description: jobDescription,
          model_used: modelUsed,
          is_demo_mode: isDemoMode,
          evaluations,
          generated_at: new Date().toISOString()
        },
        null,
        2
      );

  const handleCopy = () => {
    navigator.clipboard.writeText(previewContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    try {
      setIsExporting(true);
      const res = await exportEvaluationsApi(
        evaluations,
        jobDescription,
        modelUsed,
        isDemoMode,
        format
      );

      const content = typeof res.data === 'string' ? res.data : JSON.stringify(res.data, null, 2);
      const blob = new Blob([content], {
        type: format === 'json' ? 'application/json' : 'text/markdown;charset=utf-8'
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `datenschutz_match_report_${Date.now()}.${format === 'json' ? 'json' : 'md'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export download error:', err);
      const blob = new Blob([previewContent], {
        type: format === 'json' ? 'application/json' : 'text/markdown;charset=utf-8'
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `datenschutz_match_report_${Date.now()}.${format === 'json' ? 'json' : 'md'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-4xl w-full h-[84vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">{t.title}</h3>
              <p className="text-sm text-slate-600">{t.subtitle}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2.5">
            <span className="font-semibold text-slate-700">{t.formatLabel}</span>
            <div className="flex rounded-lg bg-slate-200/80 p-1 text-xs font-semibold">
              <button
                onClick={() => setFormat('markdown')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition ${
                  format === 'markdown' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Markdown (.md)</span>
              </button>
              <button
                onClick={() => setFormat('json')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition ${
                  format === 'json' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Code2 className="w-4 h-4" />
                <span>JSON (.json)</span>
              </button>
            </div>
          </div>

          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 transition shadow-xs"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
            <span>{copied ? t.copied : t.copy}</span>
          </button>
        </div>

        {/* Preview Code View */}
        <div className="flex-1 overflow-y-auto p-5 bg-slate-900 text-slate-100 font-mono text-sm leading-relaxed select-all">
          <pre>{previewContent}</pre>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-white flex items-center justify-between">
          <div className="text-sm text-slate-600 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{t.footerNote}</span>
          </div>

          <div className="flex items-center space-x-2.5">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              {t.cancel}
            </button>
            <button
              onClick={handleDownload}
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition shadow-sm disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? t.exporting : t.download(format.toUpperCase())}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
