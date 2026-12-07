import { createServer } from 'node:http';
import { isAddress, formatEther, formatGwei } from 'viem';
import { bscTestnet } from 'viem/chains';
import { createPublicClient, fallback, http } from 'viem';

const port = Number(process.env.PORT || process.env.BACKEND_PORT || 3001);
const host = process.env.BACKEND_HOST || '0.0.0.0';
const allowedOrigins = new Set(
  (process.env.FRONTEND_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
);
const rpcUrls = process.env.BSC_TESTNET_RPC_URL
  ? [process.env.BSC_TESTNET_RPC_URL]
  : [
      'https://data-seed-prebsc-1-s1.bnbchain.org:8545',
      'https://bsc-testnet-rpc.publicnode.com',
    ];

const publicClient = createPublicClient({
  chain: bscTestnet,
  transport: fallback(rpcUrls.map((url) => http(url))),
});

function sendJson(response, status, body, origin) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(origin && allowedOrigins.has(origin)
      ? {
          'Access-Control-Allow-Origin': origin,
          Vary: 'Origin',
        }
      : {}),
  });
  response.end(JSON.stringify(body));
}

const server = createServer(async (request, response) => {
  const origin = request.headers.origin;
  if (request.method === 'OPTIONS') {
    response.writeHead(204, {
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      ...(origin && allowedOrigins.has(origin)
        ? {
            'Access-Control-Allow-Origin': origin,
            Vary: 'Origin',
          }
        : {}),
    });
    response.end();
    return;
  }

  const url = new URL(request.url || '/', `http://${request.headers.host || host}`);

  if (request.method === 'GET' && url.pathname === '/api/health') {
    sendJson(response, 200, { status: 'ok' }, origin);
    return;
  }

  if (request.method !== 'GET' || url.pathname !== '/api/testnet/telemetry') {
    sendJson(response, 404, { error: 'Route not found.' }, origin);
    return;
  }

  const address = url.searchParams.get('address');
  if (address && !isAddress(address)) {
    sendJson(response, 400, { error: 'A valid EVM wallet address is required.' }, origin);
    return;
  }

  try {
    const [blockNumber, gasPrice, balance] = await Promise.all([
      publicClient.getBlockNumber(),
      publicClient.getGasPrice(),
      address
        ? publicClient.getBalance({ address })
        : Promise.resolve(null),
    ]);

    sendJson(
      response,
      200,
      {
        bscTestnetBalanceFormatted:
          balance === null ? null : Number(formatEther(balance)).toFixed(6),
        gasPriceGwei: Number(formatGwei(gasPrice)).toFixed(2),
        estimatedFeeTbnb: Number(formatEther(gasPrice * 21000n)).toFixed(6),
        latestTestnetBlock: blockNumber.toString(),
        rpcHealthy: true,
        lastSyncedAt: new Date().toISOString(),
      },
      origin
    );
  } catch (error) {
    console.error('BSC Testnet telemetry request failed:', error);
    sendJson(response, 503, { error: 'Unable to reach BNB Smart Chain Testnet RPC.' }, origin);
  }
});

server.listen(port, host, () => {
  console.log(`Backend API listening on ${host}:${port}`);
});
