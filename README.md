# Canton ETF Platform — UI

A production-architecture ETF tokenization and prime brokerage platform running on Canton Network DevNet.
Multi-party workflows enforced at the ledger layer — not the application layer.

---

## What This Is

Most "blockchain" demos fake the hard parts. This one doesn't.

Every role switch, every rebalance approval, every collateral lock, every margin call response
is a real Canton ledger transaction with a real contract ID on a live DevNet participant.
The compliance badges aren't UI decorations — they map to Daml choices that require the
correct party signature to execute.

The core thesis: **LDAP-as-DLT**. Identity, roles, and access events expressed as
first-class ledger objects instead of database rows.

---

## Live Infrastructure

| Component | Details |
|-----------|---------|
| Canton Network | DevNet — participant `canton-etf-1` |
| Ledger | GKE Autopilot, us-central1 |
| API | Spring Boot + Daml Java Bindings 3.4.11 |
| Market Data | Polygon.io NBBO via QuickFIX/J FIX adapter |
| Auth | Auth0 OIDC (dev mode: Bearer token per role) |
| UI | Vite + React + TypeScript + Tailwind |

---

## Daml Contract Inventory

**IAM Layer** — LDAP-style identity as first-class ledger objects
- `DirectoryEntry` — Canton party ↔ LDAP DN mapping
- `RoleMembership` — Cryptographic role grant (not a DB row — a signed contract)
- `AccessEvent` — Immutable audit record for every privileged action

**Fund Layer**
- `ETFDefinition` — The fund itself. Signatories: FundManager + Custodian + Compliance
- `Constituent` — Individual holding with target weight
- `CapTable` — Ownership distribution
- `NAV` — Immutable daily NAV record. Append only.

**Collateral Layer**
- `CollateralAccount` — Custodian-controlled asset account
- `CollateralLock` — Encumbers a specific amount for a specific reason
- `CollateralRelease` — Unlocks previously locked collateral
- `HaircutSchedule` — Risk-adjusted collateral valuation
- `MarginCall` — Issued by Custodian, met or defaulted by FundManager
- `LiquidationOrder` — Triggered on MarginCall default

**Rebalance Layer**
- `RebalanceProposal` — Proposed by FundManager, requires Compliance approval
- `ConstituentApproval` — Per-constituent sign-off
- `RebalanceExecution` — Final execution record post-approval

**Market Data**
- `NBBOQuote` — National Best Bid/Offer posted by MarketMaker via QuickFIX/J

**Prime Brokerage Layer**
- `CollateralPool` — Multi-asset pool with MMF, Treasury, and BTC positions
- `CollateralEligibility` — PrimeBroker-defined schedule: accepted asset types, concentration limits, minimum haircut-adjusted value
- `SubstitutionRequest` — Three-party collateral substitution workflow (HedgeFund → PrimeBroker → Custodian)
- `MarginCallV2` — Time-gated margin call with response type enforcement and auto-satisfy on coverage threshold
- `LiquidationWaterfall` — Priority-ordered liquidation (MMF → Treasury → BTC) with per-step audit events
- `LiquidationAuditEvent` — Immutable on-chain record of each liquidation step

---

## Roles

| Role | Bearer Token | Capabilities |
|------|-------------|--------------|
| FundManager | `dev-FundManager` | Create ETFs, propose rebalances, view all |
| Custodian | `dev-Custodian` | Manage collateral, lock/release, confirm substitutions |
| ComplianceOfficer | `dev-ComplianceOfficer` | Approve/reject rebalance proposals |
| Auditor | `dev-Auditor` | Read-only access to all contracts |
| MarketMaker | `dev-MarketMaker` | Post NBBO quotes via FIX adapter |
| HedgeFund | `dev-HedgeFund` | Post collateral, initiate substitutions, respond to margin calls |
| PrimeBroker | `dev-PrimeBroker` | Issue margin calls, approve substitutions, execute liquidations |
| RiskManager | `dev-RiskManager` | Observer access to pools, margin calls, and waterfalls |

Switch roles in the top bar to explore role-based access enforcement across all pages.

---

## Running Locally

```bash
npm install
npm run dev
# → http://localhost:5173
```

The UI runs on mock data when the API is unavailable. To connect to the live API:

```bash
# Set in .env.local
VITE_API_BASE_URL=http://localhost:8080
```

See [canton-demo-etf-api](https://github.com/justin-atwell/canton-demo-etf-api) for backend setup.

---

## The LinkedIn Series

Built in public as part of a five-part series on tokenized asset infrastructure:

- ✅ **Part 1** — Why LDAP Breaks for Tokenized Assets
- ✅ **Part 2** — IAM as a Ledger Object: RoleMembership as Cryptographic Grant
- ✅ **Part 3** — Collateral On-Chain: Margin Calls Without Middleware
- ✅ **Part 4** — Rebalancing with Regulatory Teeth: SEC 38a-1 in Daml
- 🔜 **Part 5** — It's Live: Here's the URL

Follow along: [linkedin.com/in/justin-atwell](https://linkedin.com/in/justin-atwell) · [@POCToProd](https://twitter.com/POCToProd)

---

## About

Built by **Justin Atwell** — Principal Solutions Architect with 15 years across
institutional capital markets infrastructure (Edward Jones, Bridgewater Associates)
and enterprise DLT deployments (Hedera Hashgraph).

---

*Canton ETF Platform is a demonstration system. Not financial advice. Not investment
advice. Not legal advice. Just good architecture.*