'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Message, DocumentSource } from '../../types';
import { ChatMessage } from './chat-message';
import { ChatInput } from './chat-input';
import { chatService } from '../../services/chat.service';
import { Sparkles, MessageSquare } from 'lucide-react';

interface ChatWindowProps {
  conversationId: string;
  initialMessages?: Message[];
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ conversationId, initialMessages = [] }) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [streamingAnswer, setStreamingAnswer] = useState<string>('');
  const [streamingSources, setStreamingSources] = useState<DocumentSource[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingAnswer]);

  const handleSendMessage = (question: string) => {
    const userMsg: Message = {
      id: `temp-${Date.now()}`,
      conversationId,
      role: 'USER',
      content: question,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsGenerating(true);
    setStreamingAnswer('');
    setStreamingSources([]);

    let currentAnswer = '';
    let currentSources: DocumentSource[] = [];

    chatService.streamQuestion(
      conversationId,
      question,
      (token) => {
        currentAnswer += token;
        setStreamingAnswer(currentAnswer);
      },
      (sources) => {
        currentSources = sources;
        setStreamingSources(sources);
      },
      () => {
        // On done
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            conversationId,
            role: 'ASSISTANT',
            content: currentAnswer,
            sources: currentSources,
            createdAt: new Date().toISOString(),
          },
        ]);
        setStreamingAnswer('');
        setIsGenerating(false);
      },
      (err) => {
        setStreamingAnswer((prev) => prev + `\n\n[Error: ${err}]`);
        setIsGenerating(false);
      }
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950">
      <div className="flex-1 overflow-y-auto p-6 max-w-4xl w-full mx-auto">
        {messages.length === 0 && !isGenerating ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-20">
            <div className="p-4 bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-2xl mb-4">
              <Sparkles className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
              Ask your enterprise knowledge assistant
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mt-2">
              Every answer is synthesized using Google Gemini and strictly grounded in relevant excerpts from your indexed PDF and TXT documents.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((m) => (
              <ChatMessage key={m.id} message={m} />
            ))}

            {isGenerating && (
              <ChatMessage
                message={{
                  id: 'streaming',
                  conversationId,
                  role: 'ASSISTANT',
                  content: streamingAnswer || 'Retrieving context from document vectors...',
                  sources: streamingSources,
                  createdAt: new Date().toISOString(),
                }}
              />
            )}
            <div ref={scrollRef} />
          </div>
        )}
      </div>

      <ChatInput onSend={handleSendMessage} disabled={isGenerating} />
    </div>
  );
};
