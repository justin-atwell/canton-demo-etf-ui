import { useState } from 'react';
import type { Role } from '../types';
import {
  RefreshCw, AlertTriangle, CheckCircle, Clock,
  ChevronDown, ChevronUp, TrendingDown,
} from 'lucide-react';
import { usePrimeBrokerage } from '../hooks/usePrimeBrokerage';
import type {
  CollateralPoolDto, CollateralEligibilityDto,
  SubstitutionRequestDto, MarginCallV2Dto,
  LiquidationWaterfallDto, LiquidationAuditEventDto,
  ResponseType,
} from '../types/primeBrokerage';

// ─── Shared helpers ──────────────────────────────────────────────────────────

function fmtUSD(v: number) {
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000) return `$${(v / 1_000).toFixed(1)}K`;
  return `$${v.toLocaleString()}`;
}

function fmtDate(d: string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function shortId(id: string) {
  return id.length > 12 ? `…${id.slice(-8)}` : id;
}

function MetricCard({ label, value, sub, highlight }: {
  label: string; value: string; sub?: string;
  highlight?: 'green' | 'yellow' | 'red' | 'accent';
}) {
  const colors = {
    green: 'text-canton-green', yellow: 'text-canton-yellow',
    red: 'text-canton-red', accent: 'text-canton-accent',
  };
  return (
    <div className="bg-canton-card border border-canton-border rounded-lg p-4">
      <p className="text-canton-muted text-xs uppercase tracking-widest mb-1">{label}</p>
      <p className={`text-2xl font-bold tabular-nums ${highlight ? colors[highlight] : 'text-canton-text'}`}>
        {value}
      </p>
      {sub && <p className="text-canton-muted text-xs mt-1">{sub}</p>}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cfg: Record<string, { color: string; bg: string; border: string; icon: React.ReactNode }> = {
    PENDING: { color: 'text-canton-yellow', bg: 'bg-canton-yellow/10', border: 'border-canton-yellow/30', icon: <Clock size={10} /> },
    APPROVED_BY_BROKER: { color: 'text-canton-accent', bg: 'bg-canton-accent/10', border: 'border-canton-accent/30', icon: <CheckCircle size={10} /> },
    COMPLETED: { color: 'text-canton-green', bg: 'bg-canton-green/10', border: 'border-canton-green/30', icon: <CheckCircle size={10} /> },
    REJECTED: { color: 'text-canton-red', bg: 'bg-canton-red/10', border: 'border-canton-red/30', icon: <AlertTriangle size={10} /> },
    ISSUED: { color: 'text-canton-yellow', bg: 'bg-canton-yellow/10', border: 'border-canton-yellow/30', icon: <Clock size={10} /> },
    RESPONSERECEIVED: { color: 'text-canton-accent', bg: 'bg-canton-accent/10', border: 'border-canton-accent/30', icon: <Clock size={10} /> },
    SATISFIED: { color: 'text-canton-green', bg: 'bg-canton-green/10', border: 'border-canton-green/30', icon: <CheckCircle size={10} /> },
    DEFAULTED: { color: 'text-canton-red', bg: 'bg-canton-red/10', border: 'border-canton-red/30', icon: <AlertTriangle size={10} /> },
    INPROGRESS: { color: 'text-canton-yellow', bg: 'bg-canton-yellow/10', border: 'border-canton-yellow/30', icon: <Clock size={10} /> },
    SHORTFALLCOVERED: { color: 'text-canton-green', bg: 'bg-canton-green/10', border: 'border-canton-green/30', icon: <CheckCircle size={10} /> },
    COLLATERALEXHAUSTED: { color: 'text-canton-red', bg: 'bg-canton-red/10', border: 'border-canton-red/30', icon: <AlertTriangle size={10} /> },
  };
  const c = cfg[status] ?? { color: 'text-canton-muted', bg: 'bg-white/5', border: 'border-white/10', icon: null };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold border ${c.color} ${c.bg} ${c.border}`}>
      {c.icon}{status.replace(/_/g, ' ')}
    </span>
  );
}

function ActionBtn({ label, onClick, variant = 'default', disabled }: {
  label: string; onClick: () => void;
  variant?: 'default' | 'danger' | 'accent'; disabled?: boolean;
}) {
  const styles = {
    default: 'border-canton-border text-canton-muted hover:text-canton-text hover:border-canton-accent/50',
    danger: 'border-canton-red/30 text-canton-red hover:bg-canton-red/10',
    accent: 'border-canton-accent/40 text-canton-accent hover:bg-canton-accent/10',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-2.5 py-1 text-xs border rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${styles[variant]}`}
    >
      {label}
    </button>
  );
}

// ─── Collateral Pools Tab ────────────────────────────────────────────────────

function PoolsTab({ pools, onRevalue, currentRole }: {
  pools: CollateralPoolDto[];
  onRevalue: (contractId: string) => void;
  currentRole: Role;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (!pools.length) return <Empty label="No collateral pools on ledger" />;

  return (
    <div className="divide-y divide-canton-border">
      {pools.map(pool => (
        <div key={pool.contractId}>
          <div
            className="flex items-center justify-between px-4 py-3.5 hover:bg-white/[0.02] cursor-pointer"
            onClick={() => setExpanded(e => e === pool.contractId ? null : pool.contractId)}
          >
            <div className="flex items-center gap-4">
              <span className="font-mono text-canton-accent text-sm font-bold">{shortId(pool.contractId)}</span>
              <span className="text-canton-text text-sm">{pool.positions.length} positions</span>
              <span className="text-canton-accent font-semibold text-sm tabular-nums">{fmtUSD(pool.totalValue)}</span>
            </div>
            <div className="flex items-center gap-3">
              {currentRole === 'Custodian' && (
                <div onClick={e => e.stopPropagation()}>
                  <ActionBtn label="Revalue" onClick={() => onRevalue(pool.contractId)} variant="accent" />
                </div>
              )}
              {expanded === pool.contractId ? <ChevronUp size={14} className="text-canton-muted" /> : <ChevronDown size={14} className="text-canton-muted" />}
            </div>
          </div>
          {/* ...rest unchanged... */}

          {expanded === pool.contractId && (
            <div className="px-4 pb-4 bg-white/[0.01]">
              <div className="grid grid-cols-3 gap-3 mb-3 text-xs text-canton-muted">
                <div><span className="uppercase tracking-wide">Hedge Fund</span><p className="text-canton-text font-mono mt-0.5 truncate">{pool.hedgeFund.split('::')[0]}</p></div>
                <div><span className="uppercase tracking-wide">Custodian</span><p className="text-canton-text font-mono mt-0.5 truncate">{pool.custodian.split('::')[0]}</p></div>
                <div><span className="uppercase tracking-wide">Risk Manager</span><p className="text-canton-text font-mono mt-0.5 truncate">{pool.riskManager.split('::')[0]}</p></div>
              </div>
              {pool.positions.length > 0 && (
                <table className="w-full border-collapse border border-canton-border rounded text-xs">
                  <thead>
                    <tr className="bg-white/[0.03]">
                      {['Position ID', 'Type', 'Details', 'Haircut', 'Valued At'].map(h => (
                        <th key={h} className="px-3 py-2 text-left text-canton-muted uppercase tracking-wide border-b border-canton-border">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pool.positions.map(pos => (
                      <tr key={pos.positionId} className="border-b border-canton-border/50">
                        <td className="px-3 py-2 font-mono text-canton-accent">{shortId(pos.positionId)}</td>
                        <td className="px-3 py-2">
                          <span className={`px-1.5 py-0.5 rounded text-xs font-bold ${pos.asset.type === 'BTC' ? 'bg-orange-500/15 text-orange-400' :
                            pos.asset.type === 'TREASURY' ? 'bg-blue-500/15 text-blue-400' :
                              'bg-green-500/15 text-green-400'
                            }`}>{pos.asset.type}</span>
                        </td>
                        <td className="px-3 py-2 text-canton-muted">
                          {pos.asset.type === 'BTC' && `${pos.asset.quantity} BTC @ ${fmtUSD(pos.asset.spotPrice)}`}
                          {pos.asset.type === 'TREASURY' && `${pos.asset.cusip} · ${fmtUSD(pos.asset.faceValue)}`}
                          {pos.asset.type === 'MMF' && `${pos.asset.fundName} · ${fmtUSD(pos.asset.navPerShare)}/share`}
                        </td>
                        <td className="px-3 py-2 text-canton-text tabular-nums">{(pos.haircut.rate * 100).toFixed(1)}%</td>
                        <td className="px-3 py-2 text-canton-muted">{fmtDate(pos.valuedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Eligibility Tab ─────────────────────────────────────────────────────────

function EligibilityTab({ schedules }: { schedules: CollateralEligibilityDto[] }) {
  if (!schedules.length) return <Empty label="No eligibility schedules on ledger" />;

  return (
    <table className="w-full border-collapse">
      <thead>
        <tr className="bg-white/[0.02]">
          {['Schedule ID', 'Prime Broker', 'Hedge Fund', 'Treasuries', 'Bitcoin', 'MMF', 'Min HAV', 'Max BTC %'].map(h => (
            <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-canton-muted uppercase tracking-wide border-b border-canton-border">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {schedules.map(s => (
          <tr key={s.contractId} className="border-b border-canton-border hover:bg-white/[0.02] transition-colors">
            <td className="px-4 py-3.5 font-mono text-canton-accent text-sm">{shortId(s.scheduleId)}</td>
            <td className="px-4 py-3.5 text-canton-text text-sm truncate max-w-[120px]">{s.primeBroker.split('::')[0]}</td>
            <td className="px-4 py-3.5 text-canton-text text-sm truncate max-w-[120px]">{s.hedgeFund.split('::')[0]}</td>
            <td className="px-4 py-3.5">{s.acceptsTreasuries ? <CheckCircle size={14} className="text-canton-green" /> : <span className="text-canton-red text-xs">✕</span>}</td>
            <td className="px-4 py-3.5">{s.acceptsBitcoin ? <CheckCircle size={14} className="text-canton-green" /> : <span className="text-canton-red text-xs">✕</span>}</td>
            <td className="px-4 py-3.5">{s.acceptsMMF ? <CheckCircle size={14} className="text-canton-green" /> : <span className="text-canton-red text-xs">✕</span>}</td>
            <td className="px-4 py-3.5 text-canton-text text-sm tabular-nums">{fmtUSD(s.minHaircutAdjValue)}</td>
            <td className="px-4 py-3.5 text-canton-text text-sm tabular-nums">{(s.maxBtcConcentration * 100).toFixed(0)}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ─── Substitutions Tab ───────────────────────────────────────────────────────

function SubstitutionsTab({ substitutions, onApprove, onReject, onConfirm, onCustodianReject, currentRole }: {
  substitutions: SubstitutionRequestDto[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onConfirm: (id: string) => void;
  onCustodianReject: (id: string) => void;
  currentRole: Role;
}) {
  if (!substitutions.length) return <Empty label="No substitution requests on ledger" />;

  return (
    <table className="w-full border-collapse">
      <thead>
        <tr className="bg-white/[0.02]">
          {['Request ID', 'Hedge Fund', 'Outgoing', 'Incoming', 'Status', 'Created', 'Actions'].map(h => (
            <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-canton-muted uppercase tracking-wide border-b border-canton-border">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {substitutions.map(s => (
          <tr key={s.contractId} className="border-b border-canton-border hover:bg-white/[0.02] transition-colors">
            <td className="px-4 py-3.5 font-mono text-canton-accent text-sm">{shortId(s.requestId)}</td>
            <td className="px-4 py-3.5 text-canton-text text-sm truncate max-w-[100px]">{s.hedgeFund.split('::')[0]}</td>
            <td className="px-4 py-3.5"><AssetBadge type={s.outgoingAsset?.type} /></td>
            <td className="px-4 py-3.5"><AssetBadge type={s.incomingAsset?.type} /></td>
            <td className="px-4 py-3.5"><StatusBadge status={s.status} /></td>
            <td className="px-4 py-3.5 text-canton-muted text-xs">{fmtDate(s.createdAt)}</td>
            <td className="px-4 py-3.5">
              <div className="flex gap-1.5">
                {s.status === 'PENDING' && currentRole === 'PrimeBroker' && (
                  <>
                    <ActionBtn label="Approve" onClick={() => onApprove(s.contractId)} variant="accent" />
                    <ActionBtn label="Reject" onClick={() => onReject(s.contractId)} variant="danger" />
                  </>
                )}
                {s.status === 'APPROVED_BY_BROKER' && currentRole === 'Custodian' && (
                  <>
                    <ActionBtn label="Confirm" onClick={() => onConfirm(s.contractId)} variant="accent" />
                    <ActionBtn label="Reject" onClick={() => onCustodianReject(s.contractId)} variant="danger" />
                  </>
                )}
                {s.rejectionReason && (
                  <span className="text-canton-red text-xs truncate max-w-[120px]" title={s.rejectionReason}>
                    {s.rejectionReason}
                  </span>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ─── Margin Calls Tab ────────────────────────────────────────────────────────

function MarginCallsTab({ marginCalls, onRespond, onSatisfy, onDefault, onUpdateCoverage, currentRole }: {
  marginCalls: MarginCallV2Dto[];
  onRespond: (id: string) => void;
  onSatisfy: (id: string) => void;
  onDefault: (id: string) => void;
  onUpdateCoverage: (id: string) => void;
  currentRole: Role;
}) {
  if (!marginCalls.length) return <Empty label="No active margin calls" />;

  return (
    <table className="w-full border-collapse">
      <thead>
        <tr className="bg-white/[0.02]">
          {['Call ID', 'Hedge Fund', 'Shortfall', 'Coverage', 'Required', 'Deadline', 'Status', 'Actions'].map(h => (
            <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-canton-muted uppercase tracking-wide border-b border-canton-border">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {marginCalls.map(c => {
          const isPastDue = c.responseDeadline && new Date(c.responseDeadline) < new Date() && c.status === 'ISSUED';
          const coveragePct = c.requiredCoverage > 0 ? (c.currentCoverage / c.requiredCoverage) * 100 : 0;

          return (
            <tr key={c.contractId} className="border-b border-canton-border hover:bg-white/[0.02] transition-colors">
              <td className="px-4 py-3.5 font-mono text-canton-accent text-sm">{shortId(c.callId)}</td>
              <td className="px-4 py-3.5 text-canton-text text-sm truncate max-w-[100px]">{c.hedgeFund.split('::')[0]}</td>
              <td className="px-4 py-3.5 text-canton-red text-sm font-semibold tabular-nums">{fmtUSD(c.shortfall)}</td>
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${coveragePct >= 100 ? 'bg-canton-green' : coveragePct >= 50 ? 'bg-canton-yellow' : 'bg-canton-red'}`}
                      style={{ width: `${Math.min(coveragePct, 100)}%` }}
                    />
                  </div>
                  <span className="text-canton-text text-xs tabular-nums">{coveragePct.toFixed(0)}%</span>
                </div>
              </td>
              <td className="px-4 py-3.5 text-canton-text text-sm tabular-nums">{fmtUSD(c.requiredCoverage)}</td>
              <td className="px-4 py-3.5">
                <span className={`text-xs ${isPastDue ? 'text-canton-red font-semibold' : 'text-canton-muted'}`}>
                  {isPastDue ? '⚠ ' : ''}{fmtDate(c.responseDeadline)}
                </span>
              </td>
              <td className="px-4 py-3.5"><StatusBadge status={c.status} /></td>
              <td className="px-4 py-3.5">
                <div className="flex gap-1.5">
                  {c.status === 'ISSUED' && currentRole === 'HedgeFund' && (
                    <ActionBtn label="Respond" onClick={() => onRespond(c.contractId)} variant="accent" />
                  )}
                  {c.status === 'ISSUED' && currentRole === 'PrimeBroker' && (
                    <>
                      <ActionBtn label="Update Coverage" onClick={() => onUpdateCoverage(c.contractId)} />
                      {isPastDue && <ActionBtn label="Declare Default" onClick={() => onDefault(c.contractId)} variant="danger" />}
                    </>
                  )}
                  {c.status === 'RESPONSERECEIVED' && currentRole === 'PrimeBroker' && (
                    <ActionBtn label="Satisfy" onClick={() => onSatisfy(c.contractId)} variant="accent" />
                  )}
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

// ─── Waterfalls Tab ──────────────────────────────────────────────────────────

function WaterfallsTab({ waterfalls, onExecute, onGetAuditEvents, currentRole }: {
  waterfalls: LiquidationWaterfallDto[];
  onExecute: (id: string) => void;
  onGetAuditEvents: (id: string) => void;
  currentRole: Role;
}) {
  if (!waterfalls.length) return <Empty label="No liquidation waterfalls on ledger" />;

  return (
    <table className="w-full border-collapse">
      <thead>
        <tr className="bg-white/[0.02]">
          {['Waterfall ID', 'Hedge Fund', 'Original Shortfall', 'Remaining', 'Status', 'Initiated', 'Actions'].map(h => (
            <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-canton-muted uppercase tracking-wide border-b border-canton-border">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {waterfalls.map(w => {
          const pct = w.originalShortfall > 0
            ? ((w.originalShortfall - w.remainingShortfall) / w.originalShortfall) * 100
            : 0;

          return (
            <tr key={w.contractId} className="border-b border-canton-border hover:bg-white/[0.02] transition-colors">
              <td className="px-4 py-3.5 font-mono text-canton-accent text-sm">{shortId(w.waterfallId)}</td>
              <td className="px-4 py-3.5 text-canton-text text-sm truncate max-w-[100px]">{w.hedgeFund.split('::')[0]}</td>
              <td className="px-4 py-3.5 text-canton-red text-sm font-semibold tabular-nums">{fmtUSD(w.originalShortfall)}</td>
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-canton-green" style={{ width: `${Math.min(pct, 100)}%` }} />
                  </div>
                  <span className="text-canton-text text-xs tabular-nums">{pct.toFixed(0)}% cleared</span>
                </div>
              </td>
              <td className="px-4 py-3.5"><StatusBadge status={w.status} /></td>
              <td className="px-4 py-3.5 text-canton-muted text-xs">{fmtDate(w.initiatedAt)}</td>
              <td className="px-4 py-3.5">
                <div className="flex gap-1.5">
                  {w.status === 'INPROGRESS' && currentRole === 'PrimeBroker' && (
                    <ActionBtn label="Execute" onClick={() => onExecute(w.contractId)} variant="accent" />
                  )}
                  <ActionBtn label="Audit Trail" onClick={() => onGetAuditEvents(w.waterfallId)} />
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

// ─── Audit Events Modal ──────────────────────────────────────────────────────

function AuditEventsModal({ events, onClose }: {
  events: LiquidationAuditEventDto[];
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-6">
      <div className="bg-canton-card border border-canton-border rounded-xl w-full max-w-3xl max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-canton-border">
          <h2 className="text-canton-text font-bold">Liquidation Audit Trail</h2>
          <button onClick={onClose} className="text-canton-muted hover:text-canton-text text-xl leading-none">×</button>
        </div>
        <div className="overflow-auto flex-1">
          {events.length === 0 ? (
            <div className="p-8 text-center text-canton-muted text-sm">No audit events yet</div>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-white/[0.03]">
                  {['Position', 'Asset Class', 'Gross Value', 'Haircut Adj', 'Applied', 'Remaining', 'Executed'].map(h => (
                    <th key={h} className="px-3 py-2 text-left text-canton-muted uppercase tracking-wide border-b border-canton-border">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {events.map((e, i) => (
                  <tr key={e.contractId} className={`border-b border-canton-border/50 ${i % 2 === 0 ? '' : 'bg-white/[0.01]'}`}>
                    <td className="px-3 py-2.5 font-mono text-canton-accent">{shortId(e.positionId)}</td>
                    <td className="px-3 py-2.5"><AssetBadge type={e.assetClass as any} /></td>
                    <td className="px-3 py-2.5 text-canton-text tabular-nums">{fmtUSD(e.grossValue)}</td>
                    <td className="px-3 py-2.5 text-canton-text tabular-nums">{fmtUSD(e.haircutAdj)}</td>
                    <td className="px-3 py-2.5 text-canton-green tabular-nums font-semibold">{fmtUSD(e.appliedToShortfall)}</td>
                    <td className="px-3 py-2.5 text-canton-red tabular-nums">{fmtUSD(e.remainingShortfall)}</td>
                    <td className="px-3 py-2.5 text-canton-muted">{fmtDate(e.executedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Respond Modal ───────────────────────────────────────────────────────────

function RespondModal({ onSubmit, onClose }: {
  onSubmit: (responseType: ResponseType, comment: string) => void;
  onClose: () => void;
}) {
  const [responseType, setResponseType] = useState<ResponseType>('POSTADDITIONALCOLLATERAL');
  const [comment, setComment] = useState('');

  const labels: Record<ResponseType, string> = {
    POSTADDITIONALCOLLATERAL: 'Post Additional Collateral',
    INITIATESUBSTITUTION: 'Initiate Substitution',
    ACCEPTPARTIALLIQUIDATION: 'Accept Partial Liquidation',
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-6">
      <div className="bg-canton-card border border-canton-border rounded-xl w-full max-w-md">
        <div className="flex items-center justify-between px-5 py-4 border-b border-canton-border">
          <h2 className="text-canton-text font-bold">Respond to Margin Call</h2>
          <button onClick={onClose} className="text-canton-muted hover:text-canton-text text-xl leading-none">×</button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-canton-muted text-xs uppercase tracking-wide block mb-2">Response Type</label>
            {(Object.keys(labels) as ResponseType[]).map(rt => (
              <label key={rt} className="flex items-center gap-3 py-2 cursor-pointer group">
                <input
                  type="radio" name="responseType" value={rt}
                  checked={responseType === rt}
                  onChange={() => setResponseType(rt)}
                  className="accent-canton-accent"
                />
                <span className={`text-sm ${responseType === rt ? 'text-canton-text' : 'text-canton-muted'} group-hover:text-canton-text transition-colors`}>
                  {labels[rt]}
                </span>
              </label>
            ))}
          </div>
          <div>
            <label className="text-canton-muted text-xs uppercase tracking-wide block mb-2">Comment</label>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={3}
              className="w-full bg-white/5 border border-canton-border rounded-lg px-3 py-2 text-canton-text text-sm resize-none focus:outline-none focus:border-canton-accent/50"
              placeholder="Optional comment…"
            />
          </div>
          <div className="flex justify-end gap-3 pt-1">
            <button onClick={onClose} className="px-4 py-2 text-sm text-canton-muted hover:text-canton-text transition-colors">Cancel</button>
            <button
              onClick={() => { onSubmit(responseType, comment); onClose(); }}
              className="px-4 py-2 text-sm bg-canton-accent/20 border border-canton-accent/40 text-canton-accent rounded-lg hover:bg-canton-accent/30 transition-colors"
            >
              Submit Response
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Satisfy Modal ───────────────────────────────────────────────────────────

function SatisfyModal({ call, onSubmit, onClose }: {
  call: MarginCallV2Dto;
  onSubmit: (newCoverage: number) => void;
  onClose: () => void;
}) {
  const [coverage, setCoverage] = useState(String(call.requiredCoverage));

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-6">
      <div className="bg-canton-card border border-canton-border rounded-xl w-full max-w-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-canton-border">
          <h2 className="text-canton-text font-bold">Satisfy Margin Call</h2>
          <button onClick={onClose} className="text-canton-muted hover:text-canton-text text-xl leading-none">×</button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-canton-muted text-xs uppercase tracking-wide block mb-2">New Coverage Amount</label>
            <input
              type="number" value={coverage}
              onChange={e => setCoverage(e.target.value)}
              className="w-full bg-white/5 border border-canton-border rounded-lg px-3 py-2 text-canton-text text-sm focus:outline-none focus:border-canton-accent/50"
            />
            <p className="text-canton-muted text-xs mt-1">Required: {fmtUSD(call.requiredCoverage)}</p>
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="px-4 py-2 text-sm text-canton-muted hover:text-canton-text transition-colors">Cancel</button>
            <button
              onClick={() => { onSubmit(parseFloat(coverage)); onClose(); }}
              className="px-4 py-2 text-sm bg-canton-accent/20 border border-canton-accent/40 text-canton-accent rounded-lg hover:bg-canton-accent/30 transition-colors"
            >
              Satisfy Call
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function UpdateCoverageModal({ call, onSubmit, onClose }: {
  call: MarginCallV2Dto;
  onSubmit: (newCoverage: number) => void;
  onClose: () => void;
}) {
  const [coverage, setCoverage] = useState(String(call.currentCoverage));

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-6">
      <div className="bg-canton-card border border-canton-border rounded-xl w-full max-w-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-canton-border">
          <h2 className="text-canton-text font-bold">Update Coverage</h2>
          <button onClick={onClose} className="text-canton-muted hover:text-canton-text text-xl leading-none">×</button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-canton-muted text-xs uppercase tracking-wide block mb-2">New Coverage Amount</label>
            <input
              type="number" value={coverage}
              onChange={e => setCoverage(e.target.value)}
              className="w-full bg-white/5 border border-canton-border rounded-lg px-3 py-2 text-canton-text text-sm focus:outline-none focus:border-canton-accent/50"
            />
            <p className="text-canton-muted text-xs mt-1">
              Current: {fmtUSD(call.currentCoverage)} · Required: {fmtUSD(call.requiredCoverage)}
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="px-4 py-2 text-sm text-canton-muted hover:text-canton-text transition-colors">Cancel</button>
            <button
              onClick={() => { onSubmit(parseFloat(coverage)); onClose(); }}
              className="px-4 py-2 text-sm bg-canton-accent/20 border border-canton-accent/40 text-canton-accent rounded-lg hover:bg-canton-accent/30 transition-colors"
            >
              Update Coverage
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Shared helpers ──────────────────────────────────────────────────────────

function AssetBadge({ type }: { type?: string }) {
  if (!type) return null;
  const styles: Record<string, string> = {
    BTC: 'bg-orange-500/15 text-orange-400',
    TREASURY: 'bg-blue-500/15 text-blue-400',
    MMF: 'bg-green-500/15 text-green-400',
  };
  return (
    <span className={`px-1.5 py-0.5 rounded text-xs font-bold ${styles[type] ?? 'bg-white/10 text-canton-muted'}`}>
      {type}
    </span>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div className="py-12 text-center text-canton-muted text-sm">{label}</div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

type Tab = 'pools' | 'eligibility' | 'substitutions' | 'margin-calls' | 'waterfalls';

interface Props {
  currentRole: Role;
}

export default function PrimeBrokerage({ currentRole }: Props) {
  const {
    pools, eligibilitySchedules, substitutions, marginCalls, waterfalls,
    loading, actionError, clearError, refresh,
    revaluePool,
    approveSubstitution, rejectSubstitution, confirmTransfer, custodianReject,
    respondToCall, satisfyCall, declareDefault, updateCoverage,
    executeWaterfall, getAuditEvents,
  } = usePrimeBrokerage(currentRole);

  const [tab, setTab] = useState<Tab>('pools');
  const [auditEvents, setAuditEvents] = useState<LiquidationAuditEventDto[] | null>(null);
  const [respondTarget, setRespondTarget] = useState<string | null>(null);
  const [satisfyTarget, setSatisfyTarget] = useState<MarginCallV2Dto | null>(null);
  const [updateCoverageTarget, setUpdateCoverageTarget] = useState<MarginCallV2Dto | null>(null);

  const pendingCalls = marginCalls.filter(c => c.status === 'ISSUED').length;
  const pendingSubs = substitutions.filter(s => s.status === 'PENDING').length;
  const activeWaterfalls = waterfalls.filter(w => w.status === 'INPROGRESS').length;
  const totalCollateral = pools.reduce((s, p) => s + p.totalValue, 0);

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'pools', label: 'Collateral Pools', count: pools.length },
    { id: 'eligibility', label: 'Eligibility', count: eligibilitySchedules.length },
    { id: 'substitutions', label: 'Substitutions', count: substitutions.length },
    { id: 'margin-calls', label: 'Margin Calls', count: marginCalls.length },
    { id: 'waterfalls', label: 'Liquidations', count: waterfalls.length },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw size={20} className="text-canton-accent animate-spin" />
        <span className="text-canton-muted text-sm ml-3">Querying ledger…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <TrendingDown size={20} className="text-canton-accent" />
          <div>
            <h1 className="text-canton-text text-xl font-bold">Prime Brokerage</h1>
            <p className="text-canton-muted text-sm mt-0.5">Basel III · Reg SHO · SEC 17a-4</p>
          </div>
        </div>
        <button onClick={refresh}
          className="flex items-center gap-2 px-3 py-2 bg-canton-card border border-canton-border rounded-lg text-canton-muted text-sm hover:text-canton-text transition-colors">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-4 gap-3">
        <MetricCard label="Total Collateral" value={fmtUSD(totalCollateral)} sub={`${pools.length} pools`} highlight="accent" />
        <MetricCard label="Margin Calls" value={String(pendingCalls)} sub="Awaiting response"
          highlight={pendingCalls > 0 ? 'red' : 'green'} />
        <MetricCard label="Pending Substitutions" value={String(pendingSubs)} sub="Awaiting approval"
          highlight={pendingSubs > 0 ? 'yellow' : 'green'} />
        <MetricCard label="Active Liquidations" value={String(activeWaterfalls)} sub="In progress"
          highlight={activeWaterfalls > 0 ? 'red' : 'green'} />
      </div>

      {/* Tabs */}
      <div className="bg-canton-card border border-canton-border rounded-lg overflow-hidden">
        <div className="flex border-b border-canton-border overflow-x-auto">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${tab === t.id
                ? 'border-canton-accent text-canton-accent'
                : 'border-transparent text-canton-muted hover:text-canton-text'
                }`}>
              {t.label}
              {t.count !== undefined && (
                <span className={`px-1.5 py-0.5 rounded text-xs font-mono ${tab === t.id ? 'bg-canton-accent/20 text-canton-accent' : 'bg-white/5 text-canton-muted'
                  }`}>{t.count}</span>
              )}
            </button>
          ))}
        </div>

        {tab === 'pools' && (
          <PoolsTab pools={pools} onRevalue={revaluePool} currentRole={currentRole} />
        )}

        {tab === 'eligibility' && (
          <EligibilityTab schedules={eligibilitySchedules} />
        )}

        {tab === 'substitutions' && (
          <SubstitutionsTab
            substitutions={substitutions}
            onApprove={id => approveSubstitution(id, '')}
            onReject={id => rejectSubstitution(id, 'Rejected by broker')}
            onConfirm={id => confirmTransfer(id)}
            onCustodianReject={id => custodianReject(id, 'Rejected by custodian')}
            currentRole={currentRole}
          />
        )}

        {tab === 'margin-calls' && (
          <MarginCallsTab
            marginCalls={marginCalls}
            onRespond={id => setRespondTarget(id)}
            onSatisfy={id => setSatisfyTarget(marginCalls.find(c => c.contractId === id) ?? null)}
            onDefault={id => declareDefault(id)}
            onUpdateCoverage={id => setUpdateCoverageTarget(marginCalls.find(c => c.contractId === id) ?? null)}
            currentRole={currentRole}
          />
        )}

        {tab === 'waterfalls' && (
          <WaterfallsTab
            waterfalls={waterfalls}
            onExecute={id => executeWaterfall(id)}
            onGetAuditEvents={async id => {
              const events = await getAuditEvents(id);
              setAuditEvents(events);
            }}
            currentRole={currentRole}
          />
        )}
      </div>

      {/* Modals */}
      {respondTarget && (
        <RespondModal
          onSubmit={(rt, comment) => respondToCall(respondTarget, rt, comment)}
          onClose={() => setRespondTarget(null)}
        />
      )}

      {satisfyTarget && (
        <SatisfyModal
          call={satisfyTarget}
          onSubmit={newCoverage => satisfyCall(satisfyTarget.contractId, newCoverage)}
          onClose={() => setSatisfyTarget(null)}
        />
      )}

      {updateCoverageTarget && (
        <UpdateCoverageModal
          call={updateCoverageTarget}
          onSubmit={newCoverage => updateCoverage(updateCoverageTarget.contractId, newCoverage)}
          onClose={() => setUpdateCoverageTarget(null)}
        />
      )}

      {auditEvents && (
        <AuditEventsModal events={auditEvents} onClose={() => setAuditEvents(null)} />
      )}

      {/* Error toast */}
      {actionError && (
        <div className="fixed bottom-6 right-6 bg-canton-card border border-canton-red/40 rounded-lg px-5 py-4 flex items-start gap-3 shadow-xl z-50 max-w-sm">
          <AlertTriangle size={18} className="text-canton-red mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-canton-red text-sm font-semibold">Action Failed</p>
            <p className="text-canton-muted text-xs mt-1">{actionError}</p>
          </div>
          <button onClick={clearError} className="text-canton-muted hover:text-canton-text text-lg leading-none">×</button>
        </div>
      )}
    </div>
  );
}