import React from 'react';
import { User, Sparkles } from 'lucide-react';
import { Message } from '../../types';
import { SourceCitations } from './source-citations';

export const ChatMessage: React.FC<{ message: Message }> = ({ message }) => {
  const isUser = message.role === 'USER';

  return (
    <div className={`flex space-x-3 py-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm mt-1">
          <Sparkles className="w-4 h-4" />
        </div>
      )}

      <div
        className={`max-w-2xl rounded-2xl px-5 py-4 ${
          isUser
            ? 'bg-blue-600 text-white rounded-br-none shadow-sm'
            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none shadow-sm'
        }`}
      >
        <div className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</div>

        {!isUser && <SourceCitations sources={message.sources} />}
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center flex-shrink-0 mt-1">
          <User className="w-4 h-4" />
        </div>
      )}
    </div>
  );
};
