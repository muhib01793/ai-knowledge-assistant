'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, CheckCircle2, AlertCircle } from 'lucide-react';

interface UploadZoneProps {
  onUpload: (file: File) => Promise<void>;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onUpload }) => {
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (!acceptedFiles || acceptedFiles.length === 0) return;
      const file = acceptedFiles[0];
      setUploading(true);
      setStatusMessage(null);

      try {
        await onUpload(file);
        setStatusMessage({
          type: 'success',
          text: `"${file.name}" uploaded successfully. Vector ingestion running in background.`,
        });
      } catch (err: any) {
        setStatusMessage({
          type: 'error',
          text: err.response?.data?.message || err.message || 'File upload failed',
        });
      } finally {
        setUploading(false);
      }
    },
    [onUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
          isDragActive
            ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'
            : 'border-slate-300 dark:border-slate-700 hover:border-blue-400 bg-white dark:bg-slate-900'
        }`}
      >
        <input {...getInputProps()} />
        <div className="p-4 bg-blue-50 dark:bg-blue-950/60 rounded-full text-blue-600 dark:text-blue-400 mb-4">
          <UploadCloud className="w-8 h-8" />
        </div>

        <h4 className="text-base font-semibold text-slate-800 dark:text-slate-100">
          {uploading ? 'Uploading and queueing document...' : 'Click or drag PDF & TXT documents here'}
        </h4>

        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-sm">
          Supported files: PDF, TXT (up to 10 MB). Documents will be chunked, parsed, and embedded using Google Gemini.
        </p>
      </div>

      {statusMessage && (
        <div
          className={`mt-4 p-4 rounded-xl flex items-center space-x-3 text-sm ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
              : 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}
    </div>
  );
};
