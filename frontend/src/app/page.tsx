import Link from 'next/link';
import { BrainCircuit, ShieldCheck, Zap, Database, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      {/* Navbar */}
      <header className="border-b border-slate-800 px-8 py-5 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-600 rounded-lg">
            <BrainCircuit className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight">AI Knowledge Assistant</span>
        </div>
        <div className="space-x-4">
          <Link
            href="/login"
            className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-5xl mx-auto px-6 py-20 text-center flex-1 flex flex-col items-center justify-center">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-900/40 border border-blue-700/50 text-blue-300 text-xs font-semibold mb-6">
          <Zap className="w-3.5 h-3.5" />
          <span>Next-Gen Enterprise Retrieval-Augmented Generation</span>
        </div>

        <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight leading-tight max-w-4xl">
          Transform Your Enterprise Documents into Intelligent Knowledge
        </h1>

        <p className="mt-6 text-lg text-slate-400 max-w-2xl leading-relaxed">
          Upload PDF and TXT documentation, generate semantic embeddings with Google Gemini, and ask questions with verifiable citations and source links.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <Link
            href="/register"
            className="inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all shadow-lg hover:shadow-blue-500/20"
          >
            <span>Launch Your Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold text-sm transition-all"
          >
            Sign In to Existing Account
          </Link>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 text-left w-full">
          <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-2xl">
            <div className="p-3 bg-blue-950 text-blue-400 rounded-xl w-fit mb-4">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-white">Google Gemini RAG</h3>
            <p className="text-sm text-slate-400 mt-2">
              Leverages text-embedding-004 and Gemini 1.5 Flash for high-speed, grounded generation with token streaming.
            </p>
          </div>

          <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-2xl">
            <div className="p-3 bg-blue-950 text-blue-400 rounded-xl w-fit mb-4">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-white">pgvector Semantic Search</h3>
            <p className="text-sm text-slate-400 mt-2">
              PostgreSQL-native vector similarity retrieval with strict user workspace isolation and source transparency.
            </p>
          </div>

          <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-2xl">
            <div className="p-3 bg-blue-950 text-blue-400 rounded-xl w-fit mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-white">Enterprise Security</h3>
            <p className="text-sm text-slate-400 mt-2">
              JWT token rotation, bcrypt password hashing, RBAC, input sanitization, and isolated user vector ownership.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        Enterprise AI Knowledge Assistant — Production RAG Architecture
      </footer>
    </div>
  );
}
