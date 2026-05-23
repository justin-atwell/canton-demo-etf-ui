import axios from 'axios';

import { API_BASE_URL } from '../config/config';
const BASE = API_BASE_URL;


export interface NBBOQuoteResponse {
  symbol: string;
  bid: number;
  ask: number;
  timestamp: string;
}

export async function getLatestQuotes(
  authHeader: string
): Promise<NBBOQuoteResponse[]> {
  const { data } = await axios.get(`${BASE}/nbbo`, {
    headers: { Authorization: authHeader },
  });
  return data;
}

export async function getQuotesByTicker(
  authHeader: string,
  ticker: string
): Promise<NBBOQuoteResponse[]> {
  const { data } = await axios.get(`${BASE}/nbbo/${ticker}`, {
    headers: { Authorization: authHeader },
  });
  return data;
}