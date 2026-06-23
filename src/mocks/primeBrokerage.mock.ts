import type {
  CollateralPoolDto,
  CollateralEligibilityDto,
  SubstitutionRequestDto,
  MarginCallV2Dto,
  LiquidationWaterfallDto,
  LiquidationAuditEventDto,
} from '../types/primeBrokerage';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const now = new Date();
const future = (days: number) => new Date(now.getTime() + days * 86_400_000).toISOString();
const past   = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();

const HEDGE_FUND   = 'HedgeFund::canton-etf-0.1.0';
const PRIME_BROKER = 'PrimeBroker::canton-etf-0.1.0';
const CUSTODIAN    = 'Custodian::canton-etf-0.1.0';
const RISK_MGR     = 'RiskManager::canton-etf-0.1.0';

// ---------------------------------------------------------------------------
// Mock Collateral Pools
// ---------------------------------------------------------------------------

export const MOCK_POOLS: CollateralPoolDto[] = [
  {
    contractId: 'mock-pool-001::canton-etf-0.1.0',
    hedgeFund: HEDGE_FUND,
    custodian: CUSTODIAN,
    riskManager: RISK_MGR,
    totalValue: 12_450_000,
    lastRevaluedAt: past(0.1),
    positions: [
      {
        positionId: 'pos-001-mmf',
        postingParty: HEDGE_FUND,
        asset: {
          type: 'MMF',
          fundName: 'Fidelity Government Money Market',
          shareClass: 'Institutional',
          navPerShare: 1.00,
          quantity: 5_000_000,
        },
        haircut: { rate: 0.005 },
        valuedAt: past(0.1),
      },
      {
        positionId: 'pos-002-treasury',
        postingParty: HEDGE_FUND,
        asset: {
          type: 'TREASURY',
          cusip: '912828YV6',
          maturityDate: '2026-02-15',
          faceValue: 5_000_000,
          issuer: 'US Treasury',
          accruedInterest: 12_500,
        },
        haircut: { rate: 0.02 },
        valuedAt: past(0.1),
      },
      {
        positionId: 'pos-003-btc',
        postingParty: HEDGE_FUND,
        asset: {
          type: 'BTC',
          custodianRef: 'CUST-BTC-REF-001',
          walletAddress: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
          quantity: 35.5,
          spotPrice: 67_800,
          volatility30d: 0.42,
        },
        haircut: { rate: 0.15 },
        valuedAt: past(0.05),
      },
    ],
  },
  {
    contractId: 'mock-pool-002::canton-etf-0.1.0',
    hedgeFund: HEDGE_FUND,
    custodian: CUSTODIAN,
    riskManager: RISK_MGR,
    totalValue: 3_200_000,
    lastRevaluedAt: past(1),
    positions: [
      {
        positionId: 'pos-004-mmf',
        postingParty: HEDGE_FUND,
        asset: {
          type: 'MMF',
          fundName: 'Vanguard Federal Money Market',
          shareClass: 'Admiral',
          navPerShare: 1.00,
          quantity: 3_200_000,
        },
        haircut: { rate: 0.005 },
        valuedAt: past(1),
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Mock Eligibility Schedules
// ---------------------------------------------------------------------------

export const MOCK_ELIGIBILITY: CollateralEligibilityDto[] = [
  {
    contractId: 'mock-elig-001::canton-etf-0.1.0',
    primeBroker: PRIME_BROKER,
    hedgeFund: HEDGE_FUND,
    scheduleId: 'SCHED-PB-HF-001',
    acceptsTreasuries: true,
    acceptsBitcoin: true,
    acceptsMMF: true,
    maxBtcConcentration: 0.20,
    maxTreasuryConc: 0.60,
    maxMmfConcentration: 0.80,
    minHaircutAdjValue: 1_000_000,
  },
  {
    contractId: 'mock-elig-002::canton-etf-0.1.0',
    primeBroker: PRIME_BROKER,
    hedgeFund: HEDGE_FUND,
    scheduleId: 'SCHED-PB-HF-002',
    acceptsTreasuries: true,
    acceptsBitcoin: false,       // no BTC on this schedule — triggers ✕ in UI
    acceptsMMF: true,
    maxBtcConcentration: 0.00,
    maxTreasuryConc: 0.70,
    maxMmfConcentration: 0.90,
    minHaircutAdjValue: 500_000,
  },
];

// ---------------------------------------------------------------------------
// Mock Substitution Requests
// ---------------------------------------------------------------------------

export const MOCK_SUBSTITUTIONS: SubstitutionRequestDto[] = [
  {
    contractId: 'mock-sub-001::canton-etf-0.1.0',
    hedgeFund: HEDGE_FUND,
    primeBroker: PRIME_BROKER,
    custodian: CUSTODIAN,
    riskManager: RISK_MGR,
    requestId: 'SUB-REQ-001',
    outgoingPosId: 'pos-003-btc',
    outgoingAsset: {
      type: 'BTC',
      custodianRef: 'CUST-BTC-REF-001',
      walletAddress: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
      quantity: 10.0,
      spotPrice: 67_800,
      volatility30d: 0.42,
    },
    incomingAsset: {
      type: 'TREASURY',
      cusip: '912828Z37',
      maturityDate: '2027-05-15',
      faceValue: 750_000,
      issuer: 'US Treasury',
      accruedInterest: 3_200,
    },
    incomingHaircut: { rate: 0.02 },
    poolCid: 'mock-pool-001::canton-etf-0.1.0',
    approvalComment: null,
    status: 'PENDING',
    rejectionReason: null,
    createdAt: past(1),
    updatedAt: past(1),
  },
  {
    contractId: 'mock-sub-002::canton-etf-0.1.0',
    hedgeFund: HEDGE_FUND,
    primeBroker: PRIME_BROKER,
    custodian: CUSTODIAN,
    riskManager: RISK_MGR,
    requestId: 'SUB-REQ-002',
    outgoingPosId: 'pos-002-treasury',
    outgoingAsset: {
      type: 'TREASURY',
      cusip: '912828YV6',
      maturityDate: '2026-02-15',
      faceValue: 2_000_000,
      issuer: 'US Treasury',
      accruedInterest: 5_000,
    },
    incomingAsset: {
      type: 'MMF',
      fundName: 'BlackRock Liquidity Funds',
      shareClass: 'Institutional',
      navPerShare: 1.00,
      quantity: 2_000_000,
    },
    incomingHaircut: { rate: 0.005 },
    poolCid: 'mock-pool-001::canton-etf-0.1.0',
    approvalComment: 'Approved — incoming MMF meets concentration limits',
    status: 'APPROVED_BY_BROKER',
    rejectionReason: null,
    createdAt: past(3),
    updatedAt: past(2),
  },
  {
    contractId: 'mock-sub-003::canton-etf-0.1.0',
    hedgeFund: HEDGE_FUND,
    primeBroker: PRIME_BROKER,
    custodian: CUSTODIAN,
    riskManager: RISK_MGR,
    requestId: 'SUB-REQ-003',
    outgoingPosId: 'pos-001-mmf',
    outgoingAsset: {
      type: 'MMF',
      fundName: 'Fidelity Government Money Market',
      shareClass: 'Institutional',
      navPerShare: 1.00,
      quantity: 1_000_000,
    },
    incomingAsset: {
      type: 'BTC',
      custodianRef: 'CUST-BTC-REF-002',
      walletAddress: 'bc1q9h6yzpnkwq8vx2jlf6d3p7s4m5n8r0t1u2v3w',
      quantity: 15.0,
      spotPrice: 67_800,
      volatility30d: 0.42,
    },
    incomingHaircut: { rate: 0.15 },
    poolCid: 'mock-pool-001::canton-etf-0.1.0',
    approvalComment: null,
    status: 'REJECTED',
    rejectionReason: 'BTC concentration would exceed 20% schedule limit',
    createdAt: past(5),
    updatedAt: past(4),
  },
];

// ---------------------------------------------------------------------------
// Mock Margin Calls
// ---------------------------------------------------------------------------

export const MOCK_MARGIN_CALLS_V2: MarginCallV2Dto[] = [
  {
    contractId: 'mock-mc-v2-001::canton-etf-0.1.0',
    primeBroker: PRIME_BROKER,
    hedgeFund: HEDGE_FUND,
    riskManager: RISK_MGR,
    callId: 'MC-2026-001',
    poolCid: 'mock-pool-001::canton-etf-0.1.0',
    requiredCoverage: 2_000_000,
    currentCoverage: 1_200_000,    // 60% covered — yellow progress bar
    shortfall: 800_000,
    responseDeadline: future(1),   // due tomorrow — urgent but not past due
    status: 'ISSUED',
    issuedAt: past(2),
    updatedAt: past(2),
  },
  {
    contractId: 'mock-mc-v2-002::canton-etf-0.1.0',
    primeBroker: PRIME_BROKER,
    hedgeFund: HEDGE_FUND,
    riskManager: RISK_MGR,
    callId: 'MC-2026-002',
    poolCid: 'mock-pool-001::canton-etf-0.1.0',
    requiredCoverage: 500_000,
    currentCoverage: 500_000,      // 100% — green bar
    shortfall: 0,
    responseDeadline: past(1),
    status: 'SATISFIED',
    issuedAt: past(7),
    updatedAt: past(1),
  },
  {
    contractId: 'mock-mc-v2-003::canton-etf-0.1.0',
    primeBroker: PRIME_BROKER,
    hedgeFund: HEDGE_FUND,
    riskManager: RISK_MGR,
    callId: 'MC-2026-003',
    poolCid: 'mock-pool-002::canton-etf-0.1.0',
    requiredCoverage: 1_500_000,
    currentCoverage: 300_000,      // 20% — red bar, past due
    shortfall: 1_200_000,
    responseDeadline: past(2),     // past due → triggers ⚠ and Declare Default button
    status: 'ISSUED',
    issuedAt: past(5),
    updatedAt: past(5),
  },
  {
    contractId: 'mock-mc-v2-004::canton-etf-0.1.0',
    primeBroker: PRIME_BROKER,
    hedgeFund: HEDGE_FUND,
    riskManager: RISK_MGR,
    callId: 'MC-2026-004',
    poolCid: 'mock-pool-002::canton-etf-0.1.0',
    requiredCoverage: 900_000,
    currentCoverage: 0,
    shortfall: 900_000,
    responseDeadline: past(10),
    status: 'DEFAULTED',
    issuedAt: past(15),
    updatedAt: past(10),
  },
];

// ---------------------------------------------------------------------------
// Mock Audit Events
// ---------------------------------------------------------------------------

export const MOCK_AUDIT_EVENTS: LiquidationAuditEventDto[] = [
  {
    contractId: 'mock-audit-001::canton-etf-0.1.0',
    waterfallId: 'WF-2026-001',
    primeBroker: PRIME_BROKER,
    hedgeFund: HEDGE_FUND,
    riskManager: RISK_MGR,
    positionId: 'pos-001-mmf',
    assetClass: 'MMF',
    grossValue: 500_000,
    haircutAdj: 497_500,
    appliedToShortfall: 497_500,
    remainingShortfall: 302_500,
    executedAt: past(0.3),
  },
  {
    contractId: 'mock-audit-002::canton-etf-0.1.0',
    waterfallId: 'WF-2026-001',
    primeBroker: PRIME_BROKER,
    hedgeFund: HEDGE_FUND,
    riskManager: RISK_MGR,
    positionId: 'pos-002-treasury',
    assetClass: 'TREASURY',
    grossValue: 350_000,
    haircutAdj: 343_000,
    appliedToShortfall: 302_500,   // only needed 302.5k — shortfall covered
    remainingShortfall: 0,
    executedAt: past(0.29),
  },
];

// ---------------------------------------------------------------------------
// Mock Liquidation Waterfalls
// ---------------------------------------------------------------------------

export const MOCK_WATERFALLS: LiquidationWaterfallDto[] = [
  {
    contractId: 'mock-wf-001::canton-etf-0.1.0',
    primeBroker: PRIME_BROKER,
    hedgeFund: HEDGE_FUND,
    riskManager: RISK_MGR,
    custodian: CUSTODIAN,
    waterfallId: 'WF-2026-001',
    marginCallCid: 'mock-mc-v2-004::canton-etf-0.1.0',
    poolCid: 'mock-pool-002::canton-etf-0.1.0',
    originalShortfall: 900_000,
    remainingShortfall: 0,
    auditEvents: MOCK_AUDIT_EVENTS,
    status: 'SHORTFALLCOVERED',
    initiatedAt: past(0.4),
    updatedAt: past(0.29),
  },
  {
    contractId: 'mock-wf-002::canton-etf-0.1.0',
    primeBroker: PRIME_BROKER,
    hedgeFund: HEDGE_FUND,
    riskManager: RISK_MGR,
    custodian: CUSTODIAN,
    waterfallId: 'WF-2026-002',
    marginCallCid: 'mock-mc-v2-003::canton-etf-0.1.0',
    poolCid: 'mock-pool-001::canton-etf-0.1.0',
    originalShortfall: 1_200_000,
    remainingShortfall: 1_200_000,
    auditEvents: [],
    status: 'INPROGRESS',          // execute button visible
    initiatedAt: past(0.1),
    updatedAt: past(0.1),
  },
];