'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '../../components/layout/sidebar';
import { Header } from '../../components/layout/header';
import { DocumentCard } from '../../components/documents/document-card';
import { documentsService } from '../../services/documents.service';
import { DocumentItem } from '../../types';
import { UploadCloud, FileText } from 'lucide-react';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDocuments = () => {
    documentsService
      .list()
      .then((docs) => setDocuments(docs))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleDelete = async (id: string) => {
    await documentsService.delete(id);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <Header title="Document Library" />

      <main className="ml-64 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Knowledge Documents</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Manage uploaded PDFs and text files processed for vector search
            </p>
          </div>

          <Link
            href="/documents/upload"
            className="flex items-center space-x-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-all shadow-sm"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Document</span>
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-slate-400">Loading documents...</p>
        ) : documents.length === 0 ? (
          <div className="p-16 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
            <FileText className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h4 className="font-semibold text-slate-800 dark:text-slate-200">No documents found</h4>
            <p className="text-xs text-slate-400 mt-1">Upload PDF or TXT files to begin building your knowledge base.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {documents.map((doc) => (
              <DocumentCard key={doc.id} document={doc} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
