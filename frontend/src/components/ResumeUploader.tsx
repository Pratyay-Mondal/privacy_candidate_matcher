import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, Trash2, Sparkles } from 'lucide-react';
import { SAMPLE_RESUMES } from '../lib/sampleData';
import { Language, translations } from '../lib/i18n';

export interface UploadedResumeItem {
  id: string;
  file: File;
  name: string;
  size: number;
  isSample?: boolean;
}

interface ResumeUploaderProps {
  lang: Language;
  files: UploadedResumeItem[];
  onFilesChange: (files: UploadedResumeItem[]) => void;
  disabled?: boolean;
}

export const ResumeUploader: React.FC<ResumeUploaderProps> = ({
  lang,
  files,
  onFilesChange,
  disabled = false,
}) => {
  const t = translations[lang].uploader;
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(Array.from(e.target.files));
      e.target.value = '';
    }
  };

  const addFiles = (newFiles: File[]) => {
    const validFiles = newFiles.filter(
      (f) => f.name.toLowerCase().endsWith('.pdf') || f.name.toLowerCase().endsWith('.txt')
    );
    const newItems: UploadedResumeItem[] = validFiles.map((f) => ({
      id: `${f.name}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      file: f,
      name: f.name,
      size: f.size,
    }));
    onFilesChange([...files, ...newItems]);
  };

  const handleLoadSamples = () => {
    const sampleItems: UploadedResumeItem[] = SAMPLE_RESUMES.map((s) => {
      const blob = new Blob([s.content], { type: 'text/plain' });
      const f = new File([blob], s.name, { type: 'text/plain' });
      return {
        id: `sample-${s.name}-${Date.now()}`,
        file: f,
        name: s.name,
        size: blob.size,
        isSample: true,
      };
    });
    onFilesChange(sampleItems);
  };

  const handleRemove = (id: string) => {
    onFilesChange(files.filter((f) => f.id !== id));
  };

  const handleClearAll = () => {
    onFilesChange([]);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <UploadCloud className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">{t.title}</h2>
            <p className="text-xs sm:text-sm text-slate-600">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={handleLoadSamples}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition disabled:opacity-50"
            title={t.loadSamplesTitle}
          >
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>{t.loadSamples}</span>
          </button>

          {files.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              disabled={disabled}
              className="p-1.5 text-slate-500 hover:text-red-600 rounded-lg hover:bg-slate-100 transition"
              title={t.clearAllTitle}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Drag & Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${isDragging
            ? 'border-blue-500 bg-blue-50/70 scale-[0.99]'
            : 'border-slate-300 hover:border-slate-400 bg-slate-50/60 hover:bg-slate-50'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.txt"
          onChange={handleFileSelect}
          className="hidden"
          disabled={disabled}
        />
        <div className="flex flex-col items-center justify-center space-y-2">
          <UploadCloud className={`w-9 h-9 ${isDragging ? 'text-blue-600' : 'text-slate-400'}`} />
          <p className="text-sm font-medium text-slate-800">
            {t.dragPrefix} <span className="text-blue-600 font-semibold">.PDF</span> {t.dragOr}{' '}
            <span className="text-blue-600 font-semibold">.TXT</span> {t.dragSuffix}
          </p>
          <p className="text-xs text-slate-500">{t.dragSubtext}</p>
        </div>
      </div>

      {/* Uploaded Files List */}
      {files.length > 0 && (
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between text-sm text-slate-700 font-semibold">
            <span>{t.readyLabel(files.length)}</span>
          </div>

          <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
            {files.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm transition hover:bg-slate-100/80"
              >
                <div className="flex items-center space-x-2.5 truncate">
                  <FileText className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <span className="font-mono text-slate-800 truncate">{item.name}</span>
                  {item.isSample && (
                    <span className="px-2 py-0.5 text-xs font-semibold bg-indigo-100 text-indigo-700 rounded-md">
                      {t.sampleBadge}
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-2.5 flex-shrink-0">
                  <span className="text-xs text-slate-500 font-medium">{formatSize(item.size)}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(item.id);
                    }}
                    disabled={disabled}
                    className="text-slate-500 hover:text-red-600 p-1 rounded-lg hover:bg-slate-200 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
