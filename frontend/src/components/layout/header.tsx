'use client';

import React from 'react';
import { Bell, Search, Sparkles } from 'lucide-react';
import { useAuth } from '../../features/auth/auth-provider';

export const Header: React.FC<{ title?: string }> = ({ title }) => {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 ml-64 sticky top-0 z-20">
      <div className="flex items-center space-x-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
          {title || 'Knowledge Workspace'}
        </h2>
        <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
          <Sparkles className="w-3 h-3 mr-1" />
          Powered by Gemini 1.5 & pgvector
        </span>
      </div>

      <div className="flex items-center space-x-4">
        <div className="relative hidden sm:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search documents or chats..."
            className="pl-9 pr-4 py-1.5 text-sm rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
          />
        </div>
      </div>
    </header>
  );
};
