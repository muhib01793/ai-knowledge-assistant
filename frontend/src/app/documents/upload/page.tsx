'use client';

import React from 'react';
import { Sidebar } from '../../../components/layout/sidebar';
import { Header } from '../../../components/layout/header';
import { UploadZone } from '../../../components/documents/upload-zone';
import { documentsService } from '../../../services/documents.service';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function DocumentUploadPage() {
  const handleUpload = async (file: File) => {
    await documentsService.upload(file);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <Header title="Upload Document" />

      <main className="ml-64 p-8 max-w-3xl">
        <Link
          href="/documents"
          className="inline-flex items-center space-x-2 text-sm text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Documents</span>
        </Link>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Ingest New Document</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            Uploaded documents are automatically parsed, split into sentence-bounded chunks, embedded via Google Gemini text-embedding-004, and stored with pgvector.
          </p>

          <UploadZone onUpload={handleUpload} />
        </div>
      </main>
    </div>
  );
}
