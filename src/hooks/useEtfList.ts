import { useState, useEffect } from 'react';
import type { Role } from '../types';
import { listEtfs } from '../api/etf';

export function useEtfList(role: Role) {
  const [tickers, setTickers] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const AUTH_HEADER = `Bearer dev-${role}`;

  useEffect(() => {
    listEtfs(AUTH_HEADER)
      .then(setTickers)
      .catch(() => setTickers(['CXBT'])) // fallback
      .finally(() => setLoading(false));
  }, [role]);

  return { tickers, loading };
}