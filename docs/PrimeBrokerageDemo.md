# Prime Brokerage — Multi-Party Demo Walkthrough

This walkthrough demonstrates the two cross-party approval workflows in the
Prime Brokerage module: **collateral substitution** (three parties) and
**margin call resolution** (two parties). Both are driven entirely by Daml
authorization rules enforced at the ledger layer — the UI surfaces only the
actions each role is actually entitled to take, because that's what the
ledger will actually accept.

This is the core thing worth seeing live: **no party can act outside its
authorization, and the UI reflects that constraint directly rather than
hiding it behind app-level permission checks.** Switch roles in the picker
and watch the available actions change — that's Canton's privacy and
authorization model, not a UI convenience layer bolted on top.

---

## Walkthrough 1 — Collateral Substitution (3 parties)

**The scenario:** A hedge fund wants to swap a Money Market Fund position in
its collateral pool for a Treasury — better yield, similar liquidity. This
requires sign-off from both the prime broker (who's exposed to the
collateral's quality) and the custodian (who physically holds it and
executes the swap).

**State machine:** `PENDING → APPROVED_BY_BROKER → COMPLETED`

| Step | Role | Action | What happens on the ledger |
|---|---|---|---|
| 1 | HedgeFund | Creates a `SubstitutionRequest` naming the outgoing and incoming assets | Request enters `PENDING` |
| 2 | PrimeBroker | **Approve** (or Reject) | `PrimeBroker` is an observer, not signatory — approval requires `readAs` visibility into a HedgeFund-signed contract. Status → `APPROVED_BY_BROKER` |
| 3 | Custodian | **Confirm** (or Reject) | `confirmTransfer` atomically archives the existing `CollateralPool` and creates an updated one with the new position swapped in. Status → `COMPLETED` |

**What to show in the UI:**
1. Switch to **HedgeFund** — the Substitutions tab shows the pending request, no action buttons (HedgeFund already acted by creating it).
2. Switch to **PrimeBroker** — Approve/Reject buttons appear. Click **Approve**.
3. Switch to **Custodian** — status is now `APPROVED_BY_BROKER`; Confirm/Reject buttons appear (these did *not* show for PrimeBroker, and Approve/Reject no longer show for PrimeBroker either — each role only ever sees the action it's currently entitled to take). Click **Confirm**.
4. Switch to the **Collateral Pools** tab — the swapped position is now live in the pool, with the pool's `totalValue` recomputed from the new haircut-adjusted value. This single click triggered an atomic archive-and-recreate of the pool contract; there's no intermediate inconsistent state.

**Why this matters:** No single party can complete the swap alone, and the
UI doesn't let you try — the Approve/Reject buttons only render for
PrimeBroker, Confirm/Reject only for Custodian, and the ledger itself would
reject any other party's attempt with a precise `DAML_AUTHORIZATION_ERROR`
even if a button somehow let them try. The permission boundary lives in
Canton's contract model, not in application code that a misconfigured
frontend could bypass.

---

## Walkthrough 2 — Margin Call Resolution (2 parties)

**The scenario:** A hedge fund's collateral coverage has dropped below the
required threshold. The prime broker issues a margin call with a response
deadline; the hedge fund must respond within the window or the call
automatically defaults, triggering liquidation eligibility.

**State machine:** `Issued → ResponseReceived → Satisfied` (happy path) or
`Issued → Defaulted` (deadline passed with no response)

| Step | Role | Action | What happens on the ledger |
|---|---|---|---|
| 1 | PrimeBroker | Issues a `MarginCallV2` with a coverage shortfall and response deadline | Status `ISSUED` |
| 2 | HedgeFund | **Respond** — selects a response type (post more collateral, initiate a substitution, or accept partial liquidation) | Status → `RESPONSERECEIVED`. Rejected if the deadline has already passed |
| 3 | PrimeBroker | **Satisfy** once coverage is verified restored, or **Update Coverage** for a partial posting | `Satisfy` requires new coverage to meet or exceed the required amount; status → `SATISFIED`. A partial `Update Coverage` that still falls short keeps the call at `RESPONSERECEIVED` with a recalculated shortfall |
| — | PrimeBroker | **Declare Default** (only available once the deadline has passed and the call is still `ISSUED`) | Status → `DEFAULTED` — this is the precondition for initiating a `LiquidationWaterfall` |

**What to show in the UI:**
1. Switch to **HedgeFund** — the Margin Calls tab shows the issued call with a coverage bar visualizing current vs. required. **Respond** is the only action available to this role. Click it, pick a response type, submit.
2. Switch to **PrimeBroker** — status is now `RESPONSERECEIVED`; **Satisfy** appears, pre-filled with the required coverage amount. Submit.
3. Status flips to `SATISFIED`, shortfall zeroes out, and the call disappears from the active list — `GET /margin-calls/active` deliberately filters to `ISSUED`/`RESPONSERECEIVED` only, so resolved calls clear themselves from the working view without being deleted from the ledger.

**The default path** (not shown in the happy-path walkthrough, but worth
narrating if asked): if the hedge fund never responds and the deadline
passes, PrimeBroker sees a **Declare Default** option appear automatically
— it's conditional on both the role *and* the deadline having elapsed,
computed client-side from the same `responseDeadline` field the Daml
`ensure` clause checks server-side. A defaulted `MarginCallV2` is what
feeds into the `LiquidationWaterfall` — the third major workflow in this
module, where the prime broker liquidates the hedge fund's collateral in a
fixed priority order (most liquid first) until the shortfall is covered,
producing an immutable audit event per position liquidated.

---

## The Pattern Underneath Both

Every action button in this UI is gated by **the same role the Daml choice's
`controller` clause names** — not a separate app-level permission table that
could drift out of sync with the actual contract rules. If a choice's
controller list changes (as happened during development — `LiquidationWaterfall.
ExecuteWaterfall` originally required only `primeBroker`, then needed
`hedgeFund` added, then `custodian`, because the choice body touches a
`CollateralPool` whose own signatories must co-authorize the transaction),
the UI's gating needs a matching update — but the *ledger* enforces the real
rule regardless of whether the UI catches up. The UI is a convenience layer
over an authorization model that exists independently of it, in the
contracts themselves.