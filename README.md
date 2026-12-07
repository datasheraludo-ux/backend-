# Backend API

The backend provides read-only BNB Smart Chain Testnet telemetry. It does not
connect wallets, hold keys, sign transactions, or initiate transfers.

## Run locally

From this directory:

```sh
npm ci
npm start
```

The API listens on port `3001` by default and binds to all network interfaces.
On Render, it uses the `PORT` environment variable provided by the platform.
Locally, access it at `http://127.0.0.1:3001`:

- `GET /api/health`
- `GET /api/testnet/telemetry`
- `GET /api/testnet/telemetry?address=0x...`

Optional environment variables:

- `PORT` (provided by Render), or `BACKEND_PORT` for a local custom port
- `BACKEND_HOST` to override the default `0.0.0.0` bind address
- `BSC_TESTNET_RPC_URL` to use a specific RPC endpoint
- `FRONTEND_ORIGIN` to allow a deployed frontend origin (comma-separated)
- `VITE_API_BASE_URL` on the frontend build when the API is hosted separately

The Vite development server in `../frontend` proxies `/api` requests to this
backend when both are running locally.

## Render environment

Render provides `PORT` automatically. If the frontend is deployed on a
different origin, set `FRONTEND_ORIGIN` in the Render service environment to
that exact frontend URL. `.env.example` lists the optional settings;
do not commit real credentials or RPC keys.
