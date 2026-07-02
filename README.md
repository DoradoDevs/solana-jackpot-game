# LASTOOR — Last Buyer Wins

A "last buyer wins" real-money jackpot game built around a Solana PumpFun/PumpSwap token, with automatic on-chain SOL payouts.

## Overview

LASTOOR is a self-contained, single-round jackpot game. Players buy your SPL token on PumpSwap; any buy that meets the current minimum threshold makes that wallet the **leader**. A 10-minute countdown runs continuously — whoever is the leader when the timer hits zero wins the jackpot (the accumulated creator fees), paid out automatically on-chain. The minimum buy escalates as the clock runs down to discourage last-second sniping, and a leader who sells their tokens forfeits the lead.

It ships as a monorepo: an Express + WebSocket **game server** that watches the chain via Helius webhooks and sends payouts, and a **Next.js dashboard** that renders the live timer, jackpot, current leader, buy feed, and hall of fame. It is intended as a template you run with **your own** token, wallet, and infrastructure.

## Features

- **Last-buyer-wins rounds** — 10-minute timer; leader at zero wins the pot.
- **Escalating buy thresholds** — the minimum qualifying buy rises as time runs out (1 → 5 SOL) to blunt last-second snipes.
- **Automatic on-chain payouts** — winner gets ~89.5% of the jackpot, an optional treasury wallet takes 10%, a small reserve covers transaction fees.
- **Creator-fee jackpot** — periodically claims PumpFun/PumpSwap creator fees and rolls them into the live pot.
- **Real-time dashboard** — live timer, jackpot, current leader, buy feed, threshold indicator, and a winners "hall of fame", pushed over WebSocket.
- **On-chain buy detection** — Helius Enhanced Transaction webhooks detect qualifying buys, with signature verification and rate limiting.
- **Leader-sold detection** — a leader who dumps their tokens loses the lead automatically.
- **Optional announcements** — Telegram bot and Twitter/X posts for round starts, new leaders, snipes, and winners.
- **Persistence** — rounds, buys, winners, and fee accumulation stored in PostgreSQL via Prisma.
- **Production-ready scaffolding** — Docker images, GitHub Actions CI, Sentry error monitoring, and unit/E2E tests.

## Tech stack

- **Monorepo:** Turborepo + npm workspaces
- **Server (`apps/server`):** Node.js, TypeScript, Express, `ws` WebSocket, `@solana/web3.js`, Prisma, Telegraf (Telegram), `twitter-api-v2`
- **Web (`apps/web`):** Next.js (App Router) 14, React, Tailwind CSS, TypeScript
- **Shared (`packages/shared`):** TypeScript types, constants, and utilities
- **Database:** PostgreSQL (via Prisma)
- **Blockchain:** Solana mainnet, PumpFun/PumpSwap, Helius RPC + webhooks
- **Tooling:** Docker / docker-compose, GitHub Actions, Vitest, Playwright, Sentry

## Screenshots / demo

> The dashboard renders a live timer, animated jackpot, current-leader card, buy feed, and winners table. Drop screenshots into `apps/web/public/` and reference them here, e.g. `![Dashboard](apps/web/public/screenshot-dashboard.png)`.

## Prerequisites

You bring your own credentials and infrastructure. You will need:

- **Node.js 18+** and npm
- **PostgreSQL** database (local, or the bundled `docker-compose` service)
- A **Solana RPC endpoint** — the public `api.mainnet-beta.solana.com` works, but a [Helius](https://helius.dev) key is recommended for holder/transaction queries and webhooks
- A launched **SPL token** (PumpFun/PumpSwap) and its contract address
- A **fee wallet** keypair (the hot wallet that holds the pot and signs payouts) — use a dedicated wallet, never your main one
- *(Optional)* a [Helius webhook](https://docs.helius.dev/webhooks-and-websockets/webhooks) pointed at `/webhook/helius` to detect buys in real time
- *(Optional)* a Telegram bot token (via [@BotFather](https://t.me/BotFather)) and Twitter/X API credentials for announcements

## Setup & installation

```bash
# 1. Clone
git clone https://github.com/DoradoDevs/solana-jackpot-game.git
cd solana-jackpot-game

# 2. Install dependencies (installs all workspaces)
npm install

# 3. Configure the server
cp .env.example .env
# Edit .env — fill in DATABASE_URL, your token CA, fee wallet + private key, RPC, etc.

# 4. (Optional) configure the web app
cp apps/web/.env.example apps/web/.env.local
# Edit apps/web/.env.local — point NEXT_PUBLIC_API_URL / NEXT_PUBLIC_WS_URL at your server,
# set NEXT_PUBLIC_TOKEN_CA and your social links.

# 5. Start PostgreSQL (or use your own instance)
docker-compose up -d postgres

# 6. Generate the Prisma client and push the schema
npm run db:generate
npm run db:push

# 7. Run both apps in dev mode
npm run dev
```

By default the server listens on `http://localhost:3001` (WebSocket on `3002`) and the dashboard on `http://localhost:3000`.

## Configuration

### Server (`.env`)

| Name | Required? | What it does | Where to get it |
|------|-----------|--------------|-----------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string | Your Postgres host, or the docker-compose default `postgresql://lastoor:lastoor_secret@localhost:5432/lastoor` |
| `SOLANA_RPC_URL` | Yes | Solana RPC endpoint for balances/payouts | `https://api.mainnet-beta.solana.com`, or a Helius/other provider URL |
| `LASTOOR_TOKEN_CA` | Yes | Contract address (mint) of the token players buy | After launching your token on PumpFun/PumpSwap |
| `FEE_WALLET` | Yes | Public address that receives creator fees (the pot) | Your dedicated fee wallet's public key |
| `FEE_WALLET_PRIVATE_KEY` | Yes | Base58 private key for `FEE_WALLET`; signs payouts | Export from your wallet — **keep secret** |
| `TREASURY_WALLET` | No | Public address that receives the 10% team fee | Your treasury wallet's public key (omit to keep it in the fee wallet) |
| `HELIUS_API_KEY` | No | Enables faster Helius holder/transaction APIs | [helius.dev](https://helius.dev) dashboard |
| `HELIUS_WEBHOOK_SECRET` | No | Verifies inbound Helius webhook signatures | Value you set in your Helius webhook config |
| `TG_BOT_TOKEN` | No | Telegram bot token (enables Telegram announcements) | [@BotFather](https://t.me/BotFather) |
| `TG_CHAT_ID` | No | Target chat/channel ID for announcements | Your Telegram channel/group ID |
| `TWITTER_API_KEY` / `TWITTER_API_SECRET` / `TWITTER_ACCESS_TOKEN` / `TWITTER_ACCESS_SECRET` | No | OAuth 1.0a creds for tweet announcements | [developer.twitter.com](https://developer.twitter.com) |
| `PORT` | No | HTTP API port (default `3001`) | — |
| `WS_PORT` | No | WebSocket port in dev (default `3002`) | — |
| `FRONTEND_URL` | No | Public URL of your site, shown in announcements | Your deployed frontend URL (defaults to `http://localhost:3000`) |
| `NODE_ENV` | No | `development` or `production` | — |
| `SENTRY_DSN` / `SENTRY_ORG` / `SENTRY_PROJECT` | No | Sentry error monitoring | [sentry.io](https://sentry.io) |

### Web (`apps/web/.env.local`)

| Name | Required? | What it does | Where to get it |
|------|-----------|--------------|-----------------|
| `NEXT_PUBLIC_API_URL` | No | Base URL of the game server API (default `http://localhost:3001`) | Your deployed server URL |
| `NEXT_PUBLIC_WS_URL` | No | WebSocket URL of the game server (default `ws://localhost:3002`) | Your deployed server URL (`wss://…/ws` in prod) |
| `NEXT_PUBLIC_SITE_URL` | No | Public URL of this site, used for link previews | Your frontend URL |
| `NEXT_PUBLIC_TOKEN_CA` | No | Token contract address (used to build the buy link) | After launching your token |
| `NEXT_PUBLIC_PUMPSWAP_URL` | No | Explicit "Buy" link; if unset, derived from the token CA | — |
| `NEXT_PUBLIC_TWITTER_URL` | No | Community Twitter/X link (default `https://x.com`) | Your profile URL |
| `NEXT_PUBLIC_TELEGRAM_URL` | No | Community Telegram link (default `https://t.me`) | Your channel URL |
| `NEXT_PUBLIC_TWITTER_HANDLE` | No | Handle used in link-preview cards, e.g. `@yourhandle` | Your handle |
| `NEXT_PUBLIC_SENTRY_DSN` / `SENTRY_*` | No | Sentry error monitoring | [sentry.io](https://sentry.io) |

## Usage

### Development

```bash
npm run dev            # run server + web together (Turborepo)
npm run dev:server     # server only
npm run dev:web        # web only
```

Wire up a Helius webhook (Enhanced Transactions) to `POST {server}/webhook/helius` so buys are detected in real time. Health checks: `GET /health` (server) and `GET /webhook/helius/health`.

### Production

```bash
npm run build          # build shared, server, and web
npm run start          # start built apps
```

Or use the provided Docker images:

```bash
docker-compose up --build     # postgres + server + web
```

In production the server serves the WebSocket on the same `PORT` at the `/ws` path (set `NODE_ENV=production`).

### Key commands

| Command | Description |
|---------|-------------|
| `npm run build` | Build all workspaces |
| `npm test` | Run all tests |
| `npm run test:server` | Server unit tests (Vitest) |
| `npm run test:web` | Web E2E tests (Playwright) |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema to the database |
| `npm run db:studio` | Open Prisma Studio |

## Project structure

```
solana-jackpot-game/
├── apps/
│   ├── server/          # Express + WebSocket game server
│   │   └── src/
│   │       ├── game/        # state, timer, thresholds, payout, processor
│   │       ├── webhook/      # Helius webhook handler
│   │       ├── announce/     # events + Telegram/Twitter announcers
│   │       ├── db/           # Prisma client + queries
│   │       └── lib/          # env validation, Sentry
│   └── web/             # Next.js dashboard (App Router)
│       ├── app/            # pages, layout, OG images
│       ├── components/     # Timer, Jackpot, CurrentLeader, BuyFeed, …
│       └── lib/            # api client, websocket client, config
├── packages/
│   └── shared/          # shared types, constants, utilities
├── prisma/              # database schema
├── docs/                # ARCHITECTURE.md
└── .github/             # dependabot + example CI workflows (workflows-example/)
```

> CI/CD workflows ship under `.github/workflows-example/`. Copy them into
> `.github/workflows/` to enable GitHub Actions — see that folder's README.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for components and data flow.

## Security notes

- **Bring your own keys.** No credentials are bundled. Every secret is read from environment variables; `.env` files are gitignored (only `.env.example` is committed).
- **The fee wallet is a hot wallet.** Its private key must be present so the server can sign payouts. Use a **dedicated** wallet that holds only the current round's funds, sweep it regularly, and never reuse a key that has been exposed anywhere.
- **Protect your webhook.** Set `HELIUS_WEBHOOK_SECRET` so inbound webhook payloads are signature-verified; without it, verification is skipped (fine for local testing only).
- **Rotate on exposure.** If any key, token, or database URL leaks, rotate it immediately.
- **Fairness.** There is no random winner selection — the winner is deterministically the wallet leading when the timer expires, recorded on-chain via the payout transaction (linked to Solscan in the UI).

## Disclaimer

This software facilitates wagering with real assets. Online gambling is regulated or prohibited in many jurisdictions — you are responsible for compliance with your local laws. Provided as-is with no warranty.

## License

Released under the [MIT License](LICENSE).
