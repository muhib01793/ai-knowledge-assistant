import { apiClient } from './api';
import Cookies from 'js-cookie';

export const authService = {
  async register(data: { email: string; password: string; firstName: string; lastName: string }) {
    const res = await apiClient.post('/auth/register', data);
    const { tokens, user } = res.data;
    Cookies.set('accessToken', tokens.accessToken, { expires: 1 });
    Cookies.set('refreshToken', tokens.refreshToken, { expires: 7 });
    return user;
  },

  async login(data: { email: string; password: string }) {
    const res = await apiClient.post('/auth/login', data);
    const { tokens, user } = res.data;
    Cookies.set('accessToken', tokens.accessToken, { expires: 1 });
    Cookies.set('refreshToken', tokens.refreshToken, { expires: 7 });
    return user;
  },

  async logout() {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      Cookies.remove('accessToken');
      Cookies.remove('refreshToken');
    }
  },

  async getCurrentUser() {
    const res = await apiClient.get('/users/me');
    return res.data;
  },
};
