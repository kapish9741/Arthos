<p align="center">
  <img src="apps/web/public/logo.svg" alt="Arthos" width="320">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-000?logo=react&logoColor=FF4444" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-7-000?logo=vite&logoColor=FF4444" alt="Vite 7">
  <img src="https://img.shields.io/badge/Express-5-000?logo=express&logoColor=FF4444" alt="Express 5">
  <img src="https://img.shields.io/badge/Prisma-Postgres-000?logo=prisma&logoColor=FF4444" alt="Prisma + Postgres">
  <img src="https://img.shields.io/badge/Turborepo-monorepo-000?logo=turborepo&logoColor=FF4444" alt="Turborepo">
  <img src="https://img.shields.io/badge/Vercel-deployed-000?logo=vercel&logoColor=FF4444" alt="Deployed on Vercel">
</p>

# Arthos – Crypto & NFT Platform

> Live crypto markets, a watchlist, a portfolio tracker and an OpenSea-powered NFT marketplace, all behind one account.

---

## Features

- **Markets**: top coins by market cap with price, 1h/24h/7d change, market cap, volume and a 7-day sparkline. Includes infinite scroll, sortable columns, a filter, trending coins and top gainers.
- **Coin pages**: interactive price chart (24H / 7D / 30D / 1Y), key stats, all-time high, supply breakdown and project links.
- **Watchlist**: star coins to track them. The list is saved to your account.
- **Portfolio**: add coin holdings with quantity and buy price to see current value, profit/loss, 24h change and an allocation chart. NFTs you buy show up here, valued at their collection's floor price.
- **NFT marketplace**: browse OpenSea collections (top, trending, most owners, new; filter by chain). Collection pages show floor price, volume, owners, items and recent sales. NFT pages show traits, owner and the best listing.
- **Simulated NFT buying**: "Buy now" records the NFT in your portfolio at OpenSea's current listing price. **Nothing is bought on-chain and no crypto is spent.** The backend looks up the price itself rather than trusting the browser.
- **Multi-currency**: USD, INR and EUR, plus light and dark themes.
- **Accounts**: sign up and log in with JWT auth. Every portfolio and watchlist route is scoped to the signed-in user.

## Architecture

```
React (Vite) ──► CoinGecko API              (coin prices, charts, search)
      │
      └────────► Express API ──► Postgres   (users, holdings, watchlist, NFTs)
                      │
                      └────────► OpenSea API v2  (NFT data, proxied so the key stays secret)
```

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 19, TypeScript, Vite, React Router, TanStack Query, Recharts. Tailwind is used for the landing and auth pages; the app pages use a plain-CSS design system. |
| **Backend** | Node.js, Express 5, Prisma |
| **Database** | Postgres (NeonDB) |
| **Auth** | JWT + bcrypt |
| **Data** | CoinGecko (coins), OpenSea API v2 (NFTs) |
| **Hosting** | Vercel (frontend and API) |

## API

All routes except signup and login need an `Authorization: Bearer <token>` header.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/signup` | POST | Register (`email`, `password` ≥ 6 chars, `name`) |
| `/api/auth/login` | POST | Log in and receive a token |
| `/api/auth/profile` | GET / PUT | Read or update name, email and password |
| `/api/portfolio/holdings` | GET / POST | List or add coin holdings |
| `/api/portfolio/holdings/:id` | PUT / DELETE | Edit or remove one of your holdings |
| `/api/portfolio/nfts` | GET | Your purchased NFTs |
| `/api/portfolio/nfts/:id` | DELETE | Remove an NFT from your portfolio |
| `/api/watchlist` | GET / POST | List coin ids or add one (`{ coinId }`) |
| `/api/watchlist/:coinId` | DELETE | Un-star a coin |
| `/api/nfts/collections` | GET | Collections (`order_by`, `chain`, `next`) |
| `/api/nfts/collections/:slug` | GET | Collection details |
| `/api/nfts/collections/:slug/stats` | GET | Floor price, volume, owners, sales |
| `/api/nfts/collections/:slug/nfts` | GET | Items in a collection (`next` for paging) |
| `/api/nfts/collections/:slug/events` | GET | Recent sales |
| `/api/nfts/nft/:chain/:contract/:tokenId` | GET | One NFT with traits and owners |
| `/api/nfts/nft/:chain/:contract/:tokenId/listing` | GET | Best listing and its price |
| `/api/nfts/buy` | POST | Simulated purchase (`{ chain, contract, tokenId }`) |

When `OPENSEA_API_KEY` isn't set in `apps/api/.env`, the `/api/nfts/*` routes return `503 { code: "OPENSEA_KEY_MISSING" }` and the NFT pages explain how to add the key.

## Repository layout

This is a [Turborepo](https://turborepo.com) monorepo using npm workspaces.

```
apps/
  web/   @arthos/web  React + Vite frontend (deployed on Vercel)
  api/   @arthos/api  Express + Prisma API (deployed on Vercel)
turbo.json            task pipeline (dev, build, lint, test, db:push)
```

## Getting started

### Prerequisites
- Node.js v18+ (npm 10)
- A Postgres database (e.g. a free NeonDB project)
- Optional: an [OpenSea API key](https://docs.opensea.io/reference/api-keys) for the NFT pages, and a free [CoinGecko Demo key](https://www.coingecko.com/en/api) for higher rate limits

### Environment variables

**`apps/api/.env`** (copy from `apps/api/.env.example`):
```env
DATABASE_URL=your_postgres_url
JWT_SECRET=a_long_random_string
JWT_EXPIRES_IN=7d
PORT=8080
OPENSEA_API_KEY=your_opensea_key
```

**`apps/web/.env.local`** for local development:
```env
VITE_API_URL=http://localhost:8080/api
VITE_COINGECKO_API_KEY=optional_demo_key
```

### Run locally

```bash
npm install        # installs every app from the repo root
npm run db:push    # create/update the database tables from apps/api/prisma/schema.prisma
npm run dev        # starts the API (8080) and the web app (5173) together
```

### Scripts (run from the repo root)

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start both apps with live reload |
| `npm run build` | Generate the Prisma client and build the web app into `apps/web/dist` |
| `npm run lint` | Lint the web app |
| `npm test` | Run the web app's unit tests (Vitest) |
| `npm run db:push` | Sync the database schema |

Run a single app with a filter, e.g. `npx turbo run dev --filter=@arthos/api`.

## Deployment

Both apps deploy to Vercel as separate projects.

- **API (`arthos-api`, https://arthos-api.vercel.app):** Root Directory `apps/api`. `apps/api/vercel.json` selects the Express preset, so the app in `index.js` runs as a serverless function (it only calls `listen()` when started locally). Set `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` and `OPENSEA_API_KEY` in the project's Environment Variables; add `CORS_ORIGINS` (comma-separated) for any extra frontend domains. Local `.env` files are never uploaded (`apps/api/.vercelignore`).
- **Web (`arthos`, https://artshos.vercel.app):** Root Directory `apps/web` (Vite is detected automatically). Set `VITE_API_URL` to `https://arthos-api.vercel.app/api`.

## License

MIT. Not financial advice. Market data from CoinGecko, NFT data from OpenSea.
