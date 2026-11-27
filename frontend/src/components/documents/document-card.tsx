'use client';

import React from 'react';
import { FileText, Trash2, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { DocumentItem } from '../../types';
import { formatBytes, formatDate } from '../../lib/utils';

interface DocumentCardProps {
  document: DocumentItem;
  onDelete: (id: string) => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({ document, onDelete }) => {
  const getStatusBadge = () => {
    switch (document.status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Indexed
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 animate-pulse">
            <Clock className="w-3 h-3 mr-1" />
            Vectorizing
          </span>
        );
      case 'FAILED':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
            <AlertCircle className="w-3 h-3 mr-1" />
            Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
            Pending
          </span>
        );
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:shadow transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between">
          <div className="p-2.5 bg-blue-50 dark:bg-blue-950 rounded-lg text-blue-600 dark:text-blue-400">
            <FileText className="w-6 h-6" />
          </div>
          {getStatusBadge()}
        </div>

        <h3 className="font-semibold text-slate-900 dark:text-white mt-4 text-base line-clamp-1" title={document.originalName}>
          {document.originalName}
        </h3>

        <div className="mt-3 space-y-1 text-xs text-slate-500 dark:text-slate-400">
          <p>Size: {formatBytes(document.size)}</p>
          {document.pageCount && <p>Pages: {document.pageCount}</p>}
          {document.wordCount && <p>Words: {document.wordCount.toLocaleString()}</p>}
          <p>Uploaded: {formatDate(document.createdAt)}</p>
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
        <button
          onClick={() => onDelete(document.id)}
          className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 p-1.5 rounded transition-colors"
          title="Delete document and vector index"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
