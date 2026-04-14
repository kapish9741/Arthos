import axios from 'axios';
import type { Holding, HoldingInput, NftHolding } from '@/types/portfolio';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// An expired or invalid token sends the user back to sign in.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if ((status === 401 || status === 403) && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

// Pulls the backend's `{ error }` message out of an axios error.
export function apiErrorMessage(error: unknown, fallback = 'Something went wrong') {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error ?? (error.response ? fallback : "Couldn't reach the server");
  }
  return error instanceof Error ? error.message : fallback;
}

export const authApi = {
  signup: async (email: string, password: string, name: string) => {
    const res = await api.post('/auth/signup', { email, password, name });
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
    }
    return res.data;
  },
  login: async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
    }
    return res.data;
  },
  logout: () => {
    localStorage.removeItem('token');
  }
};

export interface Profile {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export const profileApi = {
  get: async () => (await api.get<Profile>('/auth/profile')).data,
  update: async (changes: { name?: string; email?: string; password?: string }) =>
    (await api.put<{ user: Profile }>('/auth/profile', changes)).data.user,
};

export const portfolioApi = {
  holdings: async () => (await api.get<Holding[]>('/portfolio/holdings')).data,
  addHolding: async (holding: HoldingInput) =>
    (await api.post<Holding>('/portfolio/holdings', holding)).data,
  updateHolding: async (id: number, holding: HoldingInput) =>
    (await api.put<Holding>(`/portfolio/holdings/${id}`, holding)).data,
  removeHolding: async (id: number) => {
    await api.delete(`/portfolio/holdings/${id}`);
  },
  nfts: async () => (await api.get<NftHolding[]>('/portfolio/nfts')).data,
  removeNft: async (id: number) => {
    await api.delete(`/portfolio/nfts/${id}`);
  },
};

export const watchlistApi = {
  list: async () => (await api.get<string[]>('/watchlist')).data,
  add: async (coinId: string) => {
    await api.post('/watchlist', { coinId });
  },
  remove: async (coinId: string) => {
    await api.delete(`/watchlist/${encodeURIComponent(coinId)}`);
  },
};

export default api;
