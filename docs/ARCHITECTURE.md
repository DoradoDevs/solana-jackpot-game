# Architecture

LASTOOR is a Turborepo monorepo with three workspaces: a game **server**, a **web** dashboard, and a **shared** package of types/constants/utilities used by both.

```
┌─────────────┐      buys $TOKEN       ┌──────────────────┐
│   Player    │ ─────────────────────► │  PumpFun /        │
│  (wallet)   │                        │  PumpSwap (chain) │
└─────────────┘                        └────────┬─────────┘
                                                │ enhanced tx
                                                ▼
                                       ┌──────────────────┐
                                       │  Helius webhook   │
                                       └────────┬─────────┘
                                                │ POST /webhook/helius
                                                ▼
┌───────────────────────────────────────────────────────────────────┐
│                        Game server (apps/server)                    │
│                                                                     │
│  webhook/helius ──► game/processor ──► game/state (in-memory)       │
│        │                   │                  │                     │
│        │                   ▼                  ▼                     │
│        │            game/thresholds     announce/events ──► WS      │
│        │                                     │  └─► Telegram/Twitter│
│        ▼                                     ▼                      │
│  game/timer (1s tick) ──► game/payout ──► Solana (SystemProgram)    │
│        │                        │                                   │
│        └────────► db/queries ◄──┘   (Prisma → PostgreSQL)           │
└───────────────────────────┬───────────────────────────────────────┘
                            │ HTTP /api/*  +  WebSocket /ws
                            ▼
┌───────────────────────────────────────────────────────────────────┐
│                        Web dashboard (apps/web)                     │
│  lib/api (SSR fetch) + lib/websocket (live) ──► React components    │
│  Timer · Jackpot · CurrentLeader · BuyFeed · Winners               │
└───────────────────────────────────────────────────────────────────┘
```

## Components

### Game server (`apps/server`)

Express HTTP API + WebSocket server. Entry point `src/index.ts` validates the
environment, initializes the payout wallet, Telegram/Twitter announcers, Sentry,
and the game loop, then serves:

- `GET /health` — liveness
- `GET /api/state` — current round: number, time remaining, jackpot, leader, threshold
- `GET /api/winners` — recent winners
- `GET /api/buys` — recent buys
- `POST /webhook/helius` — inbound buy/fee events (signature-verified, rate-limited)
- WebSocket — live game events (dev: separate `WS_PORT`; prod: `/ws` on `PORT`)

Key modules under `src/`:

| Module | Responsibility |
|--------|----------------|
| `game/state.ts` | In-memory round state (leader, jackpot, status, timing) |
| `game/timer.ts` | 1-second tick: announcements, leader-sold checks, fee claims, round end/start |
| `game/thresholds.ts` | Maps time remaining → minimum qualifying buy (escalating tiers) |
| `game/processor.ts` | Validates an incoming buy, updates leader, emits events |
| `game/payout.ts` | Signs & sends the winner + treasury SOL transfers; claims creator fees |
| `webhook/helius.ts` | Parses Helius enhanced transactions into buys/fee deposits |
| `announce/events.ts` | Central emitter → WebSocket broadcast + Telegram/Twitter |
| `announce/telegram.ts`, `announce/twitter.ts` | Optional social announcements |
| `db/prisma.ts`, `db/queries.ts` | Prisma client and typed data access |
| `lib/validate-env.ts` | Fail-fast environment validation |
| `lib/sentry.ts` | Error monitoring |

### Web dashboard (`apps/web`)

Next.js App Router app. Server components fetch the initial snapshot through
`lib/api.ts`; a singleton WebSocket client (`lib/websocket.ts`) then streams
live updates into client components (`Timer`, `Jackpot`, `CurrentLeader`,
`BuyFeed`, `ThresholdIndicator`, `RecentWinners`, `RoundBadge`). All
deployment-specific values (server URLs, token address, social links) are
centralized in `lib/config.ts`, sourced from `NEXT_PUBLIC_*` env vars.

### Shared (`packages/shared`)

Framework-agnostic TypeScript: game/event/API types, tuning constants
(round duration, payout split, threshold tiers, WS channel), and helpers
(wallet truncation, time/SOL formatting, Solscan URLs).

## Data flow (one round)

1. **Round starts.** `game/timer.ts` reads the fee-wallet balance as the seed
   jackpot, writes a `Round` row, initializes in-memory state, and emits
   `ROUND_START`.
2. **A player buys.** Helius sends an enhanced-transaction webhook to
   `/webhook/helius`. `webhook/helius.ts` verifies the signature, extracts the
   buyer + SOL amount, and calls `processBuy`.
3. **Leader update.** `game/processor.ts` checks the buy against the current
   threshold (`game/thresholds.ts`). A qualifying buy becomes the new leader in
   state and the DB, emitting `NEW_LEADER` (or `SNIPE` near the end).
4. **Live updates.** Every second, `game/timer.ts` emits `TIME_UPDATE`
   (and threshold/countdown events); `announce/events.ts` broadcasts them over
   WebSocket and, optionally, to Telegram/Twitter. The dashboard re-renders.
5. **Fee accrual.** Periodically the timer claims PumpFun/PumpSwap creator fees
   and syncs the jackpot to the fee-wallet balance.
6. **Leader integrity.** Periodically the timer checks that the leader still
   holds tokens; if they sold, the lead is cleared (`LEADER_SOLD`).
7. **Round ends.** At zero seconds, `game/payout.ts` transfers ~89.5% of the
   jackpot to the leader and 10% to the treasury (0.5% reserved for fees),
   records the `Winner` + payout tx, emits `WINNER`, and schedules the next
   round after a short delay. If there is no leader, the jackpot rolls over.

## Persistence

PostgreSQL via Prisma (`prisma/schema.prisma`): `Round`, `Buy`, `Winner`, and
`FeeAccumulator`. In-memory state is the source of truth during a live round and
is rebuilt from the DB on restart (an unfinished round is resumed or ended).

## Deployment

Both apps ship as Docker images (`apps/server/Dockerfile`, `apps/web/Dockerfile`)
and can run together via `docker-compose.yml` (Postgres + server + web). Example
GitHub Actions workflows in `.github/workflows-example/` lint, type-check, test,
and build on every push; `deploy.yml` builds and pushes container images
(customize the final deploy step for your host). Copy them into
`.github/workflows/` to enable CI. All runtime configuration comes from
environment variables.
