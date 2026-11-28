import { create } from 'zustand';
import { api } from '../services/api';

export const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('marina_token') || null,
  isAuthenticated: Boolean(localStorage.getItem('marina_token')),
  isLoading: true,

  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('marina_token', data.token);
    set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false });
    return data.user;
  },

  fetchMe: async () => {
    const token = localStorage.getItem('marina_token');
    if (!token) {
      set({ user: null, isAuthenticated: false, isLoading: false });
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data.user, isAuthenticated: true, isLoading: false });
      return data.user;
    } catch {
      localStorage.removeItem('marina_token');
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
      return null;
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network error on logout
    }
    localStorage.removeItem('marina_token');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
