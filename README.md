# Backend API

The backend provides read-only BNB Smart Chain Testnet telemetry. It does not
connect wallets, hold keys, sign transactions, or initiate transfers.

## Run locally

From the project root:

```sh
npm run dev:backend
```

Or from this directory after installing its dependencies:

```sh
npm install
npm run dev
```

The API listens on `http://127.0.0.1:3001` by default:

- `GET /api/health`
- `GET /api/testnet/telemetry`
- `GET /api/testnet/telemetry?address=0x...`

Optional environment variables:

- `BACKEND_HOST` and `BACKEND_PORT`
- `BSC_TESTNET_RPC_URL` to use a specific RPC endpoint
- `FRONTEND_ORIGIN` to allow a deployed frontend origin (comma-separated)
- `VITE_API_BASE_URL` on the frontend build when the API is hosted separately

The Vite development server proxies `/api` requests to this backend. Start the
backend and, from the project root, `npm run dev` for Vite in separate terminals.
