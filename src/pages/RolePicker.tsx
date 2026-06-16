import { useState } from 'react';
import type { Role } from '../types';

interface Props {
  onSelect: (role: Role) => void;
}

const ROLES: {
  role: Role;
  label: string;
  description: string;
  permissions: string[];
  color: string;
  dot: string;
}[] = [
  {
    role: 'FundManager',
    label: 'Fund Manager',
    description: 'Create and manage ETFs, propose rebalances, publish NAV',
    permissions: ['ETF Management', 'Rebalancing', 'NAV Publishing', 'Compliance', 'Dashboard'],
    color: 'border-blue-500/40 hover:border-blue-400/70 hover:bg-blue-500/5',
    dot: 'bg-blue-400',
  },
  {
    role: 'ComplianceOfficer',
    label: 'Compliance Officer',
    description: 'Approve rebalance proposals, monitor regulatory status',
    permissions: ['Rebalance Approval', 'Compliance Panel', 'ETF View', 'Dashboard'],
    color: 'border-yellow-500/40 hover:border-yellow-400/70 hover:bg-yellow-500/5',
    dot: 'bg-yellow-400',
  },
  {
    role: 'Custodian',
    label: 'Custodian',
    description: 'Manage collateral accounts, issue locks, confirm substitutions',
    permissions: ['Collateral Monitor', 'Margin Calls', 'Prime Brokerage', 'Dashboard'],
    color: 'border-purple-500/40 hover:border-purple-400/70 hover:bg-purple-500/5',
    dot: 'bg-purple-400',
  },
  {
    role: 'Auditor',
    label: 'Auditor',
    description: 'Read-only access to all ledger activity and audit trail',
    permissions: ['Audit Trail', 'ETF View', 'Collateral View', 'Rebalance View', 'Dashboard'],
    color: 'border-green-500/40 hover:border-green-400/70 hover:bg-green-500/5',
    dot: 'bg-green-400',
  },
  {
    role: 'MarketMaker',
    label: 'Market Maker',
    description: 'Monitor NBBO quotes and execution reports',
    permissions: ['NBBO Feed', 'Compliance', 'Dashboard'],
    color: 'border-orange-500/40 hover:border-orange-400/70 hover:bg-orange-500/5',
    dot: 'bg-orange-400',
  },
  {
    role: 'HedgeFund',
    label: 'Hedge Fund',
    description: 'Post collateral, initiate substitutions, respond to margin calls',
    permissions: ['Collateral Pools', 'Substitutions', 'Margin Calls', 'Prime Brokerage'],
    color: 'border-cyan-500/40 hover:border-cyan-400/70 hover:bg-cyan-500/5',
    dot: 'bg-cyan-400',
  },
  {
    role: 'PrimeBroker',
    label: 'Prime Broker',
    description: 'Issue margin calls, approve substitutions, execute liquidations',
    permissions: ['Margin Calls', 'Substitutions', 'Liquidations', 'Eligibility'],
    color: 'border-rose-500/40 hover:border-rose-400/70 hover:bg-rose-500/5',
    dot: 'bg-rose-400',
  },
  {
    role: 'RiskManager',
    label: 'Risk Manager',
    description: 'Observer access to collateral pools, margin calls, and waterfalls',
    permissions: ['Collateral View', 'Margin Call View', 'Liquidation View', 'Audit Trail'],
    color: 'border-amber-500/40 hover:border-amber-400/70 hover:bg-amber-500/5',
    dot: 'bg-amber-400',
  },
];

export default function RolePicker({ onSelect }: Props) {
  const [hovered, setHovered] = useState<Role | null>(null);
  const [selected, setSelected] = useState<Role | null>(null);

  const handleSelect = (role: Role) => {
    setSelected(role);
    setTimeout(() => onSelect(role), 280);
  };

  return (
    <div className="min-h-screen bg-canton-dark flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden">

      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #e2e8f0 1px, transparent 1px),
            linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
        }}
      />

      {/* Radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-canton-accent/5 blur-[120px] pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="w-px h-8 bg-gradient-to-b from-transparent to-canton-accent/60" />
          <span className="text-canton-accent text-xs font-mono uppercase tracking-[0.25em]">
            Canton Network · DevNet
          </span>
          <div className="w-px h-8 bg-gradient-to-b from-transparent to-canton-accent/60" />
        </div>

        <h1 className="text-canton-text text-4xl font-bold tracking-tight mb-3">
          Canton ETF Platform
        </h1>
        <p className="text-canton-muted text-base max-w-md mx-auto leading-relaxed">
          Tokenized ETF infrastructure on Canton Network.
          Select a role to enter the platform.
        </p>
      </div>

      {/* Role grid */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full max-w-5xl">
        {ROLES.map(({ role, label, description, permissions, color, dot }) => {
          const isSelected = selected === role;
          const isHovered = hovered === role;

          return (
            <button
              key={role}
              onClick={() => handleSelect(role)}
              onMouseEnter={() => setHovered(role)}
              onMouseLeave={() => setHovered(null)}
              disabled={selected !== null}
              className={`
                group relative text-left p-5 rounded-xl border bg-canton-card
                transition-all duration-200 cursor-pointer
                disabled:opacity-50 disabled:cursor-not-allowed
                ${color}
                ${isSelected ? 'scale-[0.98] opacity-60' : 'hover:scale-[1.01]'}
              `}
            >
              {/* Role header */}
              <div className="flex items-center gap-2.5 mb-3">
                <div className={`w-2 h-2 rounded-full ${dot} ${isHovered || isSelected ? 'shadow-lg' : ''}`} />
                <span className="text-canton-text text-sm font-semibold">{label}</span>
              </div>

              {/* Description */}
              <p className="text-canton-muted text-xs leading-relaxed mb-4">
                {description}
              </p>

              {/* Permission pills */}
              <div className="flex flex-wrap gap-1.5">
                {permissions.map(p => (
                  <span
                    key={p}
                    className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/5 text-canton-muted border border-canton-border"
                  >
                    {p}
                  </span>
                ))}
              </div>

              {/* Enter arrow */}
              <div className={`
                absolute bottom-4 right-4 text-canton-muted text-xs font-mono
                transition-all duration-150
                ${isHovered && !selected ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-1'}
              `}>
                enter →
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className="relative z-10 mt-12 text-center">
        <p className="text-canton-muted text-xs font-mono">
          LDAP-as-first-class-ledger-objects · 16 Daml contracts · 61 passing tests
        </p>
      </div>

    </div>
  );
}