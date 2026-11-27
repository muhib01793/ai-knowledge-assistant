import { apiClient } from './api';
import { Conversation, Message, DocumentSource } from '../types';
import Cookies from 'js-cookie';

export const chatService = {
  async listConversations(): Promise<Conversation[]> {
    const res = await apiClient.get('/conversations');
    return res.data;
  },

  async getConversation(id: string): Promise<Conversation> {
    const res = await apiClient.get(`/conversations/${id}`);
    return res.data;
  },

  async createConversation(title?: string): Promise<Conversation> {
    const res = await apiClient.post('/conversations', { title });
    return res.data;
  },

  async deleteConversation(id: string): Promise<void> {
    await apiClient.delete(`/conversations/${id}`);
  },

  async sendQuestion(conversationId: string, question: string, documentIds?: string[]) {
    const res = await apiClient.post('/chat', {
      conversationId,
      question,
      documentIds,
    });
    return res.data;
  },

  streamQuestion(
    conversationId: string,
    question: string,
    onToken: (token: string) => void,
    onSources: (sources: DocumentSource[]) => void,
    onDone: () => void,
    onError: (err: string) => void,
    documentIds?: string[]
  ) {
    const token = Cookies.get('accessToken');
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

    fetch(`${apiUrl}/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        conversationId,
        question,
        documentIds,
      }),
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('Streaming connection failed');
        }
        const reader = response.body?.getReader();
        if (!reader) return;

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6).trim();
              if (!dataStr) continue;
              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.type === 'token') {
                  onToken(parsed.content);
                } else if (parsed.type === 'sources') {
                  onSources(parsed.sources);
                } else if (parsed.type === 'done') {
                  onDone();
                } else if (parsed.type === 'error') {
                  onError(parsed.error);
                }
              } catch (e) {
                // Ignore chunk parse edges
              }
            }
          }
        }
      })
      .catch((err) => onError(err.message));
  },
};
