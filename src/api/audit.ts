import axios from 'axios';
import type { AccessEvent } from '../types';
import { API_BASE_URL } from '../config/config';
const BASE = API_BASE_URL;

export async function getAccessEvents(authHeader: string): Promise<AccessEvent[]> {
  const { data } = await axios.get(`${BASE}/audit`, {
    headers: { Authorization: authHeader },
  });
  return data;
}