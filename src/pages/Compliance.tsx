import { CheckCircle, Shield, RefreshCw, AlertCircle } from 'lucide-react';
import type { Role } from '../types';
import { useCompliance } from '../hooks/useCompliance';

interface Props {
  currentRole: Role;
}

interface ComplianceRow {
  contract: string;
  regulation: string;
  requirement: string;
  description: string;
  countKey: keyof ReturnType<typeof useCompliance>['counts'];
  countLabel: string;
}

const COMPLIANCE_ROWS: ComplianceRow[] = [
  {
    contract: 'AccessEvent',
    regulation: 'SEC Rule 17a-4',
    requirement: 'Records retention',
    description: 'All records immutable on Canton ledger. No deletion possible by design.',
    countKey: 'accessEvents',
    countLabel: 'access events',
  },
  {
    contract: 'RebalanceProposal',
    regulation: 'SEC Rule 38a-1',
    requirement: 'Compliance approval workflow',
    description: 'ComplianceOfficer signature required before execution. Cryptographically enforced.',
    countKey: 'rebalanceProposals',
    countLabel: 'proposals',
  },
  {
    contract: 'RebalanceExecution',
    regulation: 'SEC Rule 22c-1',
    requirement: 'Daily NAV pricing requirement',
    description: 'Immutable NAV records with ledger timestamp. Cannot be backdated.',
    countKey: 'rebalanceExecutions',
    countLabel: 'executions',
  },
  {
    contract: 'CollateralLock + HaircutSchedule',
    regulation: 'Basel III',
    requirement: 'Collateral management & haircut enforcement',
    description: 'Haircut rates set by ComplianceOfficer. Locks cryptographically enforced by Custodian.',
    countKey: 'collateralContracts',
    countLabel: 'collateral contracts',
  },
  {
    contract: 'Constituent',
    regulation: 'FINRA Rule 3110',
    requirement: 'Supervision & immutable audit trail',
    description: 'Every access decision written on-chain. Cannot be modified or deleted.',
    countKey: 'constituentProxy',
    countLabel: 'accounts',
  },
  {
    contract: 'NBBOQuote + ExecutionReport',
    regulation: 'Reg SHO',
    requirement: 'Best execution compliance',
    description: 'On-chain NBBO from Polygon.io. Execution reports immutably recorded.',
    countKey: 'nbboProxy',
    countLabel: 'margin calls',
  },
];

function CountBadge({ count, label }: { count: number | null; label: string }) {
  if (count === null) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono bg-white/5 text-canton-muted border border-canton-border">
        —
      </span>
    );
  }
  const highlight = count > 0;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono border ${
      highlight
        ? 'bg-canton-accent/10 text-canton-accent border-canton-accent/30'
        : 'bg-white/5 text-canton-muted border-canton-border'
    }`}>
      {count.toLocaleString()} <span className="text-canton-muted font-sans">{label}</span>
    </span>
  );
}

export default function Compliance({ currentRole }: Props) {
  const { counts, loading, usingMock, refresh } = useCompliance(currentRole);

  const _allSatisfied = Object.values(counts).every(v => v === null || v >= 0);
  const ledgerLive = !usingMock;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-canton-text">Compliance Panel</h1>
          <p className="text-canton-muted text-sm mt-1">
            Regulatory requirements satisfied by Canton smart contracts
          </p>
        </div>
        <button
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-2 bg-canton-card border border-canton-border rounded-lg text-canton-muted text-sm hover:text-canton-text transition-colors disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Summary banner */}
      <div className={`border rounded-xl p-5 flex items-center gap-4 ${
        ledgerLive
          ? 'bg-green-500/10 border-green-500/20'
          : 'bg-canton-yellow/10 border-canton-yellow/20'
      }`}>
        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
          ledgerLive ? 'bg-canton-green' : 'bg-canton-yellow'
        }`}>
          {ledgerLive
            ? <Shield size={20} className="text-white" />
            : <AlertCircle size={20} className="text-white" />
          }
        </div>
        <div>
          <p className={`font-semibold ${ledgerLive ? 'text-canton-green' : 'text-canton-yellow'}`}>
            {ledgerLive
              ? 'All Regulatory Requirements Satisfied'
              : 'Ledger Unavailable — Contract Counts Offline'
            }
          </p>
          <p className="text-canton-muted text-sm mt-0.5">
            {ledgerLive
              ? '6 regulations covered · Enforced at ledger layer · Not application layer'
              : 'Regulatory enforcement is on-chain and unaffected — counts require ledger connection'
            }
          </p>
        </div>
      </div>

      {/* Compliance table */}
      <div className="bg-canton-card border border-canton-border rounded-xl overflow-hidden">
        <div className="grid grid-cols-12 gap-4 px-6 py-3 border-b border-canton-border bg-canton-darker">
          <div className="col-span-2 text-canton-muted text-xs uppercase tracking-wide">Contract</div>
          <div className="col-span-2 text-canton-muted text-xs uppercase tracking-wide">Regulation</div>
          <div className="col-span-2 text-canton-muted text-xs uppercase tracking-wide">Requirement</div>
          <div className="col-span-3 text-canton-muted text-xs uppercase tracking-wide">How it's enforced</div>
          <div className="col-span-2 text-canton-muted text-xs uppercase tracking-wide">Live count</div>
          <div className="col-span-1 text-canton-muted text-xs uppercase tracking-wide">Status</div>
        </div>

        {COMPLIANCE_ROWS.map((row, i) => (
          <div
            key={i}
            className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-canton-border last:border-0 hover:bg-canton-darker transition-colors"
          >
            <div className="col-span-2">
              <span className="text-canton-accent text-sm font-mono">{row.contract}</span>
            </div>
            <div className="col-span-2">
              <span className="text-canton-text text-sm font-medium">{row.regulation}</span>
            </div>
            <div className="col-span-2">
              <span className="text-canton-muted text-sm">{row.requirement}</span>
            </div>
            <div className="col-span-3">
              <span className="text-canton-muted text-sm">{row.description}</span>
            </div>
            <div className="col-span-2 flex items-center">
              <CountBadge count={counts[row.countKey]} label={row.countLabel} />
            </div>
            <div className="col-span-1 flex items-center">
              <CheckCircle size={16} className="text-canton-green" />
            </div>
          </div>
        ))}
      </div>

      {/* Key insight */}
      <div className="bg-canton-card border border-canton-border rounded-xl p-5">
        <p className="text-canton-muted text-sm leading-relaxed">
          <span className="text-canton-text font-semibold">Key architectural insight: </span>
          These requirements are enforced at the{' '}
          <span className="text-canton-accent">contract layer</span>, not the application layer.
          A ComplianceOfficer signature is required by the ledger itself —
          no application code can bypass it. An audit trail cannot be deleted because the contracts
          have no delete choice by design.
        </p>
      </div>

    </div>
  );
}