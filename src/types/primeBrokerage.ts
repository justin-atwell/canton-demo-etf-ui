// ─── Asset Types ────────────────────────────────────────────────────────────

export type AssetTypeName = 'TREASURY' | 'BTC' | 'MMF';

export interface TokenizedTreasuryDto {
  type: 'TREASURY';
  cusip: string;
  maturityDate: string;
  faceValue: number;
  issuer: string;
  accruedInterest: number;
}

export interface BitcoinCollateralDto {
  type: 'BTC';
  custodianRef: string;
  walletAddress: string;
  quantity: number;
  spotPrice: number;
  volatility30d: number;
}

export interface MoneyMarketFundShareDto {
  type: 'MMF';
  fundName: string;
  shareClass: string;
  navPerShare: number;
  quantity: number;
}

export type AssetTypeDto =
  | TokenizedTreasuryDto
  | BitcoinCollateralDto
  | MoneyMarketFundShareDto;

// ─── Haircut & Position ──────────────────────────────────────────────────────

export interface HaircutRateDto {
  rate: number;
}

export interface CollateralPositionDto {
  positionId: string;
  postingParty: string;
  asset: AssetTypeDto;
  haircut: HaircutRateDto;
  valuedAt: string;
}

// ─── Collateral Pool ─────────────────────────────────────────────────────────

export interface CollateralPoolDto {
  contractId: string;
  hedgeFund: string;
  custodian: string;
  riskManager: string;
  positions: CollateralPositionDto[];
  totalValue: number;
  lastRevaluedAt: string | null;
}

// ─── Collateral Eligibility ──────────────────────────────────────────────────

export interface CollateralEligibilityDto {
  contractId: string;
  primeBroker: string;
  hedgeFund: string;
  scheduleId: string;
  acceptsTreasuries: boolean;
  acceptsBitcoin: boolean;
  acceptsMMF: boolean;
  maxBtcConcentration: number;
  maxTreasuryConc: number;
  maxMmfConcentration: number;
  minHaircutAdjValue: number;
}

export interface EligibilityCheckResultDto {
  status: 'ELIGIBLE' | 'INELIGIBLE';
  reason: string | null;
  appliedHaircut: number;
}

// ─── Substitution Request ────────────────────────────────────────────────────

export type SubstitutionStatus = 'PENDING' | 'APPROVED_BY_BROKER' | 'COMPLETED' | 'REJECTED';

export interface SubstitutionRequestDto {
  contractId: string;
  hedgeFund: string;
  primeBroker: string;
  custodian: string;
  riskManager: string;
  requestId: string;
  outgoingPosId: string;
  outgoingAsset: AssetTypeDto;
  incomingAsset: AssetTypeDto;
  incomingHaircut: HaircutRateDto;
  poolCid: string;
  approvalComment: string | null;
  status: SubstitutionStatus;
  rejectionReason: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

// ─── Margin Call ─────────────────────────────────────────────────────────────

export type MarginCallStatus = 'ISSUED' | 'RESPONSERECEIVED' | 'SATISFIED' | 'DEFAULTED';
export type ResponseType = 'POSTADDITIONALCOLLATERAL' | 'INITIATESUBSTITUTION' | 'ACCEPTPARTIALLIQUIDATION';

export interface MarginCallV2Dto {
  contractId: string;
  primeBroker: string;
  hedgeFund: string;
  riskManager: string;
  callId: string;
  poolCid: string;
  requiredCoverage: number;
  currentCoverage: number;
  shortfall: number;
  responseDeadline: string | null;
  status: MarginCallStatus;
  issuedAt: string | null;
  updatedAt: string | null;
}

// ─── Liquidation Waterfall ───────────────────────────────────────────────────

export type WaterfallStatus = 'INPROGRESS' | 'SHORTFALLCOVERED' | 'COLLATERALEXHAUSTED';

export interface LiquidationAuditEventDto {
  contractId: string;
  waterfallId: string;
  primeBroker: string;
  hedgeFund: string;
  riskManager: string;
  positionId: string;
  assetClass: string;
  grossValue: number;
  haircutAdj: number;
  appliedToShortfall: number;
  remainingShortfall: number;
  executedAt: string | null;
}

export interface LiquidationWaterfallDto {
  contractId: string;
  primeBroker: string;
  hedgeFund: string;
  riskManager: string;
  custodian: string;
  waterfallId: string;
  marginCallCid: string;
  poolCid: string;
  originalShortfall: number;
  remainingShortfall: number;
  auditEvents: LiquidationAuditEventDto[];
  status: WaterfallStatus;
  initiatedAt: string | null;
  updatedAt: string | null;
}

// ─── Prime Brokerage Role ────────────────────────────────────────────────────

export type PrimeBrokerageRole = 'HedgeFund' | 'PrimeBroker' | 'Custodian' | 'RiskManager';    