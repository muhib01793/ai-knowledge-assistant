import React from 'react';
import type { Metadata } from 'next';
import '../styles/globals.css';
import { AuthProvider } from '../features/auth/auth-provider';

export const metadata: Metadata = {
  title: 'AI Knowledge Assistant — Enterprise RAG Platform',
  description: 'Enterprise Retrieval-Augmented Generation platform powered by Google Gemini and pgvector.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
