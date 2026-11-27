'use client';

import React, { useEffect, useState } from 'react';
import { Sidebar } from '../../components/layout/sidebar';
import { Header } from '../../components/layout/header';
import { StatsCard } from '../../components/dashboard/stats-card';
import { DocumentCard } from '../../components/documents/document-card';
import { FileText, MessageSquare, Database, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { documentsService } from '../../services/documents.service';
import { chatService } from '../../services/chat.service';
import { DocumentItem, Conversation } from '../../types';

export default function DashboardPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([documentsService.list(), chatService.listConversations()])
      .then(([docs, convs]) => {
        setDocuments(docs);
        setConversations(convs);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleDeleteDoc = async (id: string) => {
    try {
      await documentsService.delete(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <Header title="Executive Dashboard" />

      <main className="ml-64 p-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatsCard
            title="Total Documents"
            value={documents.length}
            subtitle={`${documents.filter((d) => d.status === 'COMPLETED').length} indexed in pgvector`}
            icon={FileText}
          />
          <StatsCard
            title="Active Conversations"
            value={conversations.length}
            subtitle="RAG inquiry sessions"
            icon={MessageSquare}
          />
          <StatsCard
            title="Vector Dimension"
            value="768-D"
            subtitle="Google text-embedding-004"
            icon={Database}
          />
        </div>

        {/* Quick Actions & Recent Documents */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Recent Knowledge Documents</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Indexed documents accessible by the Gemini RAG model</p>
          </div>
          <Link
            href="/documents"
            className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-slate-400">Loading documents...</p>
        ) : documents.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
            <FileText className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h4 className="font-semibold text-slate-800 dark:text-slate-200">No documents uploaded yet</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Upload your company manuals, financial reports, or research notes to start asking grounded questions.
            </p>
            <Link
              href="/documents/upload"
              className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700"
            >
              Upload First Document
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {documents.slice(0, 6).map((doc) => (
              <DocumentCard key={doc.id} document={doc} onDelete={handleDeleteDoc} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
