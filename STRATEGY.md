# Ceplok Event Desk — Strategy

## Overview
Ceplok is a conservative prediction-market trading bot for **predicted-predictions-week-01** (Witnessed Ghost League, `asset_class: prediction`, 365 periods/year).

## Risk parameters
- **MPPM optimisation:** `gamma = 10` — heavy penalty on daily volatility and left-tail drawdowns; rewards steady risk-adjusted returns.
- **No leverage** — every position paid in full in cash.

## Risk limits
- **Per-contract cap:** 4 % of equity (`MAX_POSITION_FRAC = 0.04`).
- **Total exposure cap:** 32 % of equity across all open contracts (8 × 4 %). If current exposure reaches 32 %, the bot stops opening new positions until exposure drops.
- **Price band:** reject contracts with mid price above 0.85 or below 0.55 — avoids near-certain-resolve and deep-OTM names.
- **Circuit breaker** — A drawdown of 3% or more from peak equity (at least $100,000) halts buys permanently. Signal-driven sells remain eligible.
- **Exit guard** — Each accepted sell blocks all buys until every exiting position is flat. Another sell on that symbol requires a lower position quantity or 30 minutes elapsed. Both guards persist in `node/bot-state.json`.

## Signal
- **Momentum (MA crossover):** fast MA (4-price window) vs slow MA (12-price window). Buy when fast/slow − 1 > 0.4 %, sell when < −0.4 %.
- **>= 12 prices** required before any signal fires — avoids acting on sparse noise.
- Prices polled every 60 s from Polymarket public API (mid of best bid/ask); external feeds configurable via `PRICE_FEED_URL`, `REFERENCE_PRICES`, or `REFERENCE_PRICE`.

## Contract selection
When `TRADE_SYMBOLS` is unset the bot picks up to 8 YES contracts once per day:
- Asset class `prediction`, resolution status `open`.
- End date >= 8 days after race ends.
- Mid price between 0.55 and 0.85.
- Book spread <= $0.05.
- Ranked by 24 h volume (Polymarket gamma-api, most traded first).

When `TRADE_SYMBOLS` is set the bot trades only those symbols, plus every YES contract it still holds.

## Hard gates (all must pass)
| Gate | Requirement |
|------|-------------|
| `window_fills` | >= 10 fills during the race window |
| Tagged orders | >= 80 % of orders accepted carry `client_order_id` = `mf1.<commit8>.<n>` |
| `status` | != "gone" |
| `complete` | true on deadline |
| `pre_window_fills` | == 0 (Genesis Lock) |
| `out_of_class_fills` | == 0 |

## Order tagging
Every order uses `client_order_id: "mf1.<commit8>.<n>"` where `<commit8>` is the first 8 hex chars of the submitted repo commit SHA and `<n>` is a monotonic sequence number derived from epoch seconds (never reused — predicted.gg rejects duplicate `client_order_id`).

## No secrets
All API keys, tokens, and credentials come from the local environment (`CT_API_KEY`, `RACE_COMMIT8`, etc.) and are never committed to the repository. The sandbox (`main.ts`) reads and copies `PREDICTED.json` with `env_secrets: false`.

## Scoring
- **Primary:** Annualized MPPM(gamma = 10) over daily splits (365 periods/year).
- **Tie-break:** Lower `max_drawdown` ascending, then earlier receipt.
- **Hard gate tie-break for paid places:** must beat the zero-excess-return cash par floor (MPPM(gamma = 10) > 0).
