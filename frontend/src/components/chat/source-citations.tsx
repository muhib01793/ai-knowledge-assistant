import React from 'react';
import { BookOpen, FileText } from 'lucide-react';
import { DocumentSource } from '../../types';

interface SourceCitationsProps {
  sources?: DocumentSource[] | null;
}

export const SourceCitations: React.FC<SourceCitationsProps> = ({ sources }) => {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
      <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
        <BookOpen className="w-3.5 h-3.5 text-blue-500" />
        <span>Referenced Document Sources ({sources.length}):</span>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {sources.map((src, idx) => (
          <div
            key={src.chunkId || idx}
            className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700/60 text-xs"
          >
            <div className="flex items-center justify-between font-medium text-slate-700 dark:text-slate-200 mb-1">
              <span className="flex items-center space-x-1.5 truncate max-w-xs">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate">{src.documentName}</span>
                {src.pageNumber && (
                  <span className="text-[10px] text-slate-400 bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded">
                    Page {src.pageNumber}
                  </span>
                )}
              </span>
              <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                {Math.round(src.similarityScore * 100)}% match
              </span>
            </div>

            <p className="text-slate-600 dark:text-slate-300 line-clamp-2 italic font-mono text-[11px]">
              "{src.chunkContent}"
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
