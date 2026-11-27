'use client';

import React from 'react';
import { Sidebar } from '../../components/layout/sidebar';
import { Header } from '../../components/layout/header';
import { Database, Shield, Cpu } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <Header title="System & AI Settings" />

      <main className="ml-64 p-8 max-w-3xl space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <Cpu className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">AI Engine Configuration</h3>
          </div>
          <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="font-medium">Primary LLM Provider</span>
              <span className="font-mono text-blue-600 dark:text-blue-400">Google Gemini (gemini-1.5-flash)</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="font-medium">Embedding Model</span>
              <span className="font-mono text-blue-600 dark:text-blue-400">Google text-embedding-004 (768-D)</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="font-medium">Max Context Chunks</span>
              <span className="font-mono">Top 5 matches</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="font-medium">Minimum Cosine Similarity</span>
              <span className="font-mono">0.60</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <Database className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Vector Storage & Isolation</h3>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            All document chunks are indexed in PostgreSQL using the pgvector extension with an HNSW/IVFFlat index. Vector searches are strictly partitioned by authenticated user ID.
          </p>
        </div>
      </main>
    </div>
  );
}
