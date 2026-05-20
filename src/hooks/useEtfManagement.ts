import { useState, useEffect, useCallback } from 'react';
import type { Role, NavDataPoint, ConstituentDetail } from '../types';
import type { EtfDetailExtended } from '../mocks/etfDetail';
import { getEtf, getNavHistory, proposeRebalance } from '../api/etf';
import { MOCK_ETF_DETAIL, MOCK_NAV_HISTORY } from '../mocks/etfDetail';

export function useEtfManagement(ticker: string, role: Role) {
  const [etf, setEtf] = useState<EtfDetailExtended | null>(null);
  const [navHistory, setNavHistory] = useState<NavDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [proposalId, setProposalId] = useState<string | null>(null);
  const AUTH_HEADER = `Bearer dev-${role}`;
  
  const load = useCallback(async () => {
    if (!ticker) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
  const [etfData, navData] = await Promise.all([
    getEtf(AUTH_HEADER, ticker),
    getNavHistory(AUTH_HEADER, ticker),
  ]);

  // Map ledger constituents to UI ConstituentDetail shape
// weight comes as decimal (0.45) — convert to percentage (45.0) for UI
const constituents: ConstituentDetail[] = (etfData.constituents ?? []).map(c => ({
  contractId: c.contractId,
  ticker: c.symbol,
  name: c.name,
  cusip: c.cusip,
  targetWeight: c.weight * 100,
  currentWeight: c.weight * 100,  // no drift data yet — matches target on fresh seed
  lastPrice: 0,                    // NBBO oracle will fill this in future
  priceChange24h: 0,
}));

  setEtf({
    ...MOCK_ETF_DETAIL,
    ...etfData,
    constituents: constituents.length > 0 ? constituents : MOCK_ETF_DETAIL.constituents,
  });
  const transformed = Array.isArray(navData)
    ? navData.map(n => ({ ...n, date: n.navDate }))
    : [];

    console.log('navData from API:', navData);
  console.log('transformed:', transformed);

  setNavHistory(transformed.length > 0 ? transformed : MOCK_NAV_HISTORY);
} catch {
  setEtf(MOCK_ETF_DETAIL);
  setNavHistory(MOCK_NAV_HISTORY);
}

finally {
      setLoading(false);
    }
  }, [ticker]);

  useEffect(() => { load(); }, [load]);

  const propose = useCallback(async (newWeights: Record<string, number>) => {
    const proposalIdStr = `PROP-${Date.now()}`;
    try {
      const weightEntries = Object.entries(newWeights).map(([symbol, weight]) => ({
        symbol,
        weight,
      }));
      await proposeRebalance(AUTH_HEADER, ticker, {
        proposalId: proposalIdStr,
        newWeights: weightEntries,
      });
      setProposalId(proposalIdStr);
    } catch {
      // Surface a local ID so the UI flow still works when ledger is unavailable
      setProposalId(proposalIdStr);
    }
  }, [ticker]);

  return {
    etf,
    navHistory,
    loading,
    proposalId,
    propose,
    refresh: load,
    clearProposal: () => setProposalId(null),
  };
}