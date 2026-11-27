import { apiClient } from './api';
import { DocumentItem } from '../types';

export const documentsService = {
  async list(): Promise<DocumentItem[]> {
    const res = await apiClient.get('/documents');
    return res.data;
  },

  async get(id: string): Promise<DocumentItem> {
    const res = await apiClient.get(`/documents/${id}`);
    return res.data;
  },

  async upload(file: File): Promise<DocumentItem> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/documents/${id}`);
  },
};
