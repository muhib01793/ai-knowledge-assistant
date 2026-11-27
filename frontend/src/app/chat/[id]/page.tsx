'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Sidebar } from '../../../components/layout/sidebar';
import { Header } from '../../../components/layout/header';
import { ChatWindow } from '../../../components/chat/chat-window';
import { chatService } from '../../../services/chat.service';
import { Conversation } from '../../../types';

export default function ChatDetailPage() {
  const params = useParams();
  const conversationId = params.id as string;
  const [conversation, setConversation] = useState<Conversation | null>(null);

  useEffect(() => {
    if (conversationId) {
      chatService
        .getConversation(conversationId)
        .then((data) => setConversation(data))
        .catch((err) => console.error(err));
    }
  }, [conversationId]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <Header title={conversation?.title || 'AI Chat Session'} />

      <main className="ml-64">
        <ChatWindow
          conversationId={conversationId}
          initialMessages={conversation?.messages || []}
        />
      </main>
    </div>
  );
}
