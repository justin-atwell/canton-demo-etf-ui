import type { CollateralAccount, CollateralLock, MarginCall } from '../types';

// ---------------------------------------------------------------------------
// Mock Collateral Accounts
// ---------------------------------------------------------------------------

export const MOCK_ACCOUNTS: CollateralAccount[] = [
  {
    contractId: 'mock-acct-001::canton-etf-0.1.0',
    accountId: 'ACC-CXBT-001',
    custodian: 'Custodian::canton-etf-0.1.0',
    fundManager: 'FundManager::canton-etf-0.1.0',
    compliance: 'ComplianceOfficer::canton-etf-0.1.0',
    auditor: 'Auditor::canton-etf-0.1.0',
    asset: 'USD',
    balance: 4_750_000,
  },
  {
    contractId: 'mock-acct-002::canton-etf-0.1.0',
    accountId: 'ACC-CETH-001',
    custodian: 'Custodian::canton-etf-0.1.0',
    fundManager: 'FundManager::canton-etf-0.1.0',
    compliance: 'ComplianceOfficer::canton-etf-0.1.0',
    auditor: 'Auditor::canton-etf-0.1.0',
    asset: 'USD',
    balance: 2_100_000,
  },
  {
    contractId: 'mock-acct-003::canton-etf-0.1.0',
    accountId: 'ACC-CSOL-001',
    custodian: 'Custodian::canton-etf-0.1.0',
    fundManager: 'FundManager::canton-etf-0.1.0',
    compliance: 'ComplianceOfficer::canton-etf-0.1.0',
    auditor: 'Auditor::canton-etf-0.1.0',
    asset: 'USD',
    balance: 875_000,
  },
];

// ---------------------------------------------------------------------------
// Mock Collateral Locks
// ---------------------------------------------------------------------------

const now = new Date();
const future = (days: number) =>
  new Date(now.getTime() + days * 86_400_000).toISOString();
const past = (days: number) =>
  new Date(now.getTime() - days * 86_400_000).toISOString();

export const MOCK_LOCKS: CollateralLock[] = [
  {
    contractId: 'mock-lock-001::canton-etf-0.1.0',
    custodian: 'Custodian::canton-etf-0.1.0',
    fundManager: 'FundManager::canton-etf-0.1.0',
    asset: 'USD',
    amount: 500_000,
    reason: 'Rebalance collateral hold — CXBT constituent adjustment',
    expiry: future(7),
    lockedAt: past(1),
  },
  {
    contractId: 'mock-lock-002::canton-etf-0.1.0',
    custodian: 'Custodian::canton-etf-0.1.0',
    fundManager: 'FundManager::canton-etf-0.1.0',
    asset: 'USD',
    amount: 250_000,
    reason: 'Pending margin call settlement — ACC-CETH-001',
    expiry: future(2),
    lockedAt: past(3),
  },
  {
    contractId: 'mock-lock-003::canton-etf-0.1.0',
    custodian: 'Custodian::canton-etf-0.1.0',
    fundManager: 'FundManager::canton-etf-0.1.0',
    asset: 'USD',
    amount: 100_000,
    reason: 'Regulatory reserve — Basel III minimum threshold',
    expiry: past(1),           // intentionally expired to exercise red-path UI
    lockedAt: past(30),
  },
];

// ---------------------------------------------------------------------------
// Mock Margin Calls
// ---------------------------------------------------------------------------

export const MOCK_MARGIN_CALLS: MarginCall[] = [
  {
    contractId: 'mock-mc-001::canton-etf-0.1.0',
    custodian: 'Custodian::canton-etf-0.1.0',
    fundManager: 'FundManager::canton-etf-0.1.0',
    compliance: 'ComplianceOfficer::canton-etf-0.1.0',
    auditor: 'Auditor::canton-etf-0.1.0',
    asset: 'USD',
    amountRequired: 250_000,
    issuedAt: past(3),
    dueBy: future(1),
    status: 'Pending',
  },
  {
    contractId: 'mock-mc-002::canton-etf-0.1.0',
    custodian: 'Custodian::canton-etf-0.1.0',
    fundManager: 'FundManager::canton-etf-0.1.0',
    compliance: 'ComplianceOfficer::canton-etf-0.1.0',
    auditor: 'Auditor::canton-etf-0.1.0',
    asset: 'USD',
    amountRequired: 175_000,
    issuedAt: past(10),
    dueBy: past(3),            // past-due pending → triggers ⚠ red path in UI
    status: 'Pending',
  },
  {
    contractId: 'mock-mc-003::canton-etf-0.1.0',
    custodian: 'Custodian::canton-etf-0.1.0',
    fundManager: 'FundManager::canton-etf-0.1.0',
    compliance: 'ComplianceOfficer::canton-etf-0.1.0',
    auditor: 'Auditor::canton-etf-0.1.0',
    asset: 'USD',
    amountRequired: 400_000,
    issuedAt: past(20),
    dueBy: past(10),
    status: 'Met',
  },
  {
    contractId: 'mock-mc-004::canton-etf-0.1.0',
    custodian: 'Custodian::canton-etf-0.1.0',
    fundManager: 'FundManager::canton-etf-0.1.0',
    compliance: 'ComplianceOfficer::canton-etf-0.1.0',
    auditor: 'Auditor::canton-etf-0.1.0',
    asset: 'USD',
    amountRequired: 600_000,
    issuedAt: past(45),
    dueBy: past(30),
    status: 'Defaulted',
  },
];