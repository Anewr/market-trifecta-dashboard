import axios from 'axios';
import type { MarketToneScore, Snapshot } from '../types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const marketToneApi = {
  calculateScore: async (): Promise<MarketToneScore> => {
    const response = await api.get<MarketToneScore>('/calculate');
    return response.data;
  },

  saveSnapshot: async (snapshot: Snapshot): Promise<{ message: string; path: string }> => {
    const response = await api.post<{ message: string; path: string }>('/snapshots', snapshot);
    return response.data;
  },

  getSnapshots: async (): Promise<Snapshot[]> => {
    const response = await api.get<Snapshot[]>('/snapshots');
    return response.data;
  },
};
