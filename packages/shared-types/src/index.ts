export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export enum DocumentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export enum MessageRole {
  USER = 'USER',
  ASSISTANT = 'ASSISTANT',
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface DocumentMetadata {
  id: string;
  userId: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  status: DocumentStatus;
  errorMessage?: string | null;
  pageCount?: number | null;
  wordCount?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentSourceReference {
  documentId: string;
  documentName: string;
  chunkId: string;
  chunkContent: string;
  pageNumber?: number | null;
  similarityScore: number;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  sources?: DocumentSourceReference[] | null;
  createdAt: string;
}

export interface ConversationSummary {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount?: number;
}

export interface StreamEventPayload {
  type: 'token' | 'sources' | 'done' | 'error';
  token?: string;
  sources?: DocumentSourceReference[];
  error?: string;
}
