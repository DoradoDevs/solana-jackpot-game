# Contributing to LASTOOR

Thanks for your interest in contributing to LASTOOR!

## Development Setup

### Prerequisites

- Node.js 18+
- PostgreSQL (or use Docker)
- npm

### Getting Started

```bash
# Clone the repo
git clone https://github.com/DoradoDevs/solana-jackpot-game.git
cd solana-jackpot-game

# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your credentials

# Start PostgreSQL (via Docker)
docker-compose up -d postgres

# Generate Prisma client & push schema
npm run db:generate
npm run db:push

# Run development servers
npm run dev
```

### Project Structure

```
lastoor/
├── apps/
│   ├── server/     # Express + WebSocket game server
│   └── web/        # Next.js dashboard
├── packages/
│   └── shared/     # Shared types, constants, utilities
├── prisma/         # Database schema
└── .github/        # CI/CD workflows
```

## Development Workflow

### Running Tests

```bash
# Run all tests
npm test

# Run server unit tests
npm run test:server

# Run server tests with coverage
npm run test:coverage

# Run web E2E tests
npm run test:web

# Run web E2E tests with UI
npm run test:ui --workspace=@lastoor/web
```

### Code Style

- TypeScript strict mode
- Prettier for formatting (if configured)
- ESLint for linting

### Commit Messages

We use conventional commits:

```
feat: add new feature
fix: resolve bug
docs: update documentation
style: formatting changes
refactor: code restructuring
perf: performance improvements
test: add tests
chore: maintenance tasks
```

### Pull Request Process

1. Fork the repo and create your branch from `main`
2. Make your changes
3. Add tests for new functionality
4. Ensure all tests pass
5. Update documentation if needed
6. Submit a PR with a clear description

### PR Requirements

- PR title follows conventional commits format
- All CI checks pass
- Code review approval
- No merge conflicts

## Architecture Notes

### Game Server

- Express.js HTTP server for API endpoints
- WebSocket server for real-time updates
- In-memory game state backed by PostgreSQL
- Helius webhooks for blockchain events

### Web Dashboard

- Next.js 14 with App Router
- Tailwind CSS for styling
- WebSocket client for live updates
- Server components for initial data

### Key Files

| File | Purpose |
|------|---------|
| `apps/server/src/game/state.ts` | Game state management |
| `apps/server/src/game/timer.ts` | Round timer logic |
| `apps/server/src/game/thresholds.ts` | Buy threshold rules |
| `apps/server/src/webhook/helius.ts` | Blockchain event handler |
| `apps/web/app/page.tsx` | Main game dashboard |

## Questions?

Open an issue or reach out on Discord/Telegram.
