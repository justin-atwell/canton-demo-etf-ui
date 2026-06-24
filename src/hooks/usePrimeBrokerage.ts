import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config/config';
import type {
  CollateralPoolDto,
  CollateralEligibilityDto,
  SubstitutionRequestDto,
  MarginCallV2Dto,
  LiquidationWaterfallDto,
  LiquidationAuditEventDto,
  ResponseType,
} from '../types/primeBrokerage';
import {
  MOCK_POOLS,
  MOCK_ELIGIBILITY,
  MOCK_SUBSTITUTIONS,
  MOCK_MARGIN_CALLS_V2,
  MOCK_WATERFALLS,
  MOCK_AUDIT_EVENTS,
} from '../mocks/primeBrokerage.mock';

const BASE = API_BASE_URL;

function authHeader(role: string) {
  return { Authorization: `Bearer dev-${role}` };
}

export function usePrimeBrokerage(role: string) {
  const [pools, setPools] = useState<CollateralPoolDto[]>([]);
  const [eligibilitySchedules, setEligibilitySchedules] = useState<CollateralEligibilityDto[]>([]);
  const [substitutions, setSubstitutions] = useState<SubstitutionRequestDto[]>([]);
  const [marginCalls, setMarginCalls] = useState<MarginCallV2Dto[]>([]);
  const [waterfalls, setWaterfalls] = useState<LiquidationWaterfallDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [usingMock, setUsingMock] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const headers = authHeader(role);

  const clearError = () => setActionError(null);

  const withError = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (e: any) {
      setActionError(e?.response?.data?.message ?? e?.message ?? 'Unknown error');
    }
  };

  // ─── Fetch all ──────────────────────────────────────────────────────────────

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [poolsRes, eligRes, subsRes, callsRes, waterfallsRes] = await Promise.allSettled([
        axios.get(`${BASE}/prime/pools`, { headers }),
        axios.get(`${BASE}/prime/eligibility`, { headers }),
        axios.get(`${BASE}/prime/substitutions`, { headers }),
        axios.get(`${BASE}/prime/margin-calls/active`, { headers }),
        axios.get(`${BASE}/prime/waterfalls`, { headers }),
      ]);
      if (poolsRes.status === 'fulfilled') setPools(poolsRes.value.data);
      if (eligRes.status === 'fulfilled') setEligibilitySchedules(eligRes.value.data);
      if (subsRes.status === 'fulfilled') setSubstitutions(subsRes.value.data);
      if (callsRes.status === 'fulfilled') setMarginCalls(callsRes.value.data);
      if (waterfallsRes.status === 'fulfilled') setWaterfalls(waterfallsRes.value.data);

      // If all failed, fall back to mock
      const allFailed = [poolsRes, eligRes, subsRes, callsRes, waterfallsRes]
        .every(r => r.status === 'rejected');
      if (allFailed) throw new Error('All requests failed');
      setUsingMock(false);
    } catch {
      setPools(MOCK_POOLS);
      setEligibilitySchedules(MOCK_ELIGIBILITY);
      setSubstitutions(MOCK_SUBSTITUTIONS);
      setMarginCalls(MOCK_MARGIN_CALLS_V2);
      setWaterfalls(MOCK_WATERFALLS);
      setUsingMock(true);
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => { refresh(); }, [refresh]);

  // ─── Collateral Pool actions ─────────────────────────────────────────────────

  const revaluePool = async (contractId: string) =>
    withError(async () => {
      await axios.post(`${BASE}/prime/pools/${contractId}/revalue`, {}, { headers });
      await refresh();
    });

  // ─── Substitution actions ────────────────────────────────────────────────────

  const approveSubstitution = async (contractId: string, comment: string) =>
    withError(async () => {
      await axios.post(`${BASE}/prime/substitutions/${contractId}/approve`, { comment }, { headers });
      await refresh();
    });

  const rejectSubstitution = async (contractId: string, reason: string) =>
    withError(async () => {
      await axios.post(`${BASE}/prime/substitutions/${contractId}/reject`, { reason }, { headers });
      await refresh();
    });

  const confirmTransfer = async (contractId: string) =>
    withError(async () => {
      await axios.post(`${BASE}/prime/substitutions/${contractId}/confirm`, {}, { headers });
      await refresh();
    });

  const custodianReject = async (contractId: string, reason: string) =>
    withError(async () => {
      await axios.post(`${BASE}/prime/substitutions/${contractId}/custodian-reject`, { reason }, { headers });
      await refresh();
    });

  // ─── Margin call actions ─────────────────────────────────────────────────────

  const respondToCall = async (contractId: string, responseType: ResponseType, comment: string) =>
    withError(async () => {
      await axios.post(`${BASE}/prime/margin-calls/${contractId}/respond`, { responseType, comment }, { headers });
      await refresh();
    });

  const satisfyCall = async (contractId: string, newCoverage: number) =>
    withError(async () => {
      await axios.post(`${BASE}/prime/margin-calls/${contractId}/satisfy`, { newCoverage }, { headers });
      await refresh();
    });

  const declareDefault = async (contractId: string) =>
    withError(async () => {
      await axios.post(`${BASE}/prime/margin-calls/${contractId}/default`, {}, { headers });
      await refresh();
    });

  const updateCoverage = async (contractId: string, currentCoverage: number) =>
    withError(async () => {
      await axios.post(`${BASE}/prime/margin-calls/${contractId}/coverage`, { currentCoverage }, { headers });
      await refresh();
    });

  // ─── Waterfall actions ───────────────────────────────────────────────────────

  const executeWaterfall = async (contractId: string) =>
    withError(async () => {
      await axios.post(`${BASE}/prime/waterfalls/${contractId}/execute`, [], { headers });
      await refresh();
    });

  const getAuditEvents = async (waterfallId: string): Promise<LiquidationAuditEventDto[]> => {
    try {
      const res = await axios.get(`${BASE}/prime/waterfalls/${waterfallId}/audit-events`, { headers });
      return res.data;
    } catch {
      return MOCK_AUDIT_EVENTS.filter(e => e.waterfallId === waterfallId);
    }
  };

  return {
    pools, eligibilitySchedules, substitutions, marginCalls, waterfalls,
    loading, usingMock, actionError, clearError, refresh,
    revaluePool,
    approveSubstitution, rejectSubstitution, confirmTransfer, custodianReject,
    respondToCall, satisfyCall, declareDefault, updateCoverage,
    executeWaterfall, getAuditEvents,
  };
}