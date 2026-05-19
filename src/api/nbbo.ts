import axios from 'axios';

const BASE = 'http://localhost:8080';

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