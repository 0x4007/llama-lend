// Deno static server with simple config endpoint
// Usage:
//   Create a .env with WALLETCONNECT_PROJECT_ID and optional RPC_URL, PORT
//   Then run: deno task dev

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { extname, posix } from "https://deno.land/std@0.224.0/path/mod.ts";
import { load } from "https://deno.land/std@0.224.0/dotenv/mod.ts";

// Load .env and export into process env for Deno.env.get
await load({ export: true });

const port = Number(Deno.env.get("PORT") ?? 8080);
const publicDir = "public";

const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

const APP_CONFIG = {
  chainId: 1,
  marketAddress: "0xEdA215b7666936DEd834f76f3fBC6F323295110A",
  walletConnectProjectId: Deno.env.get("WALLETCONNECT_PROJECT_ID") ?? "",
  rpcUrl: Deno.env.get("RPC_URL") ?? "https://rpc.ubq.fi/1",
};

async function fileOr404(path: string): Promise<Response> {
  try {
    const data = await Deno.readFile(path);
    const type = mime[extname(path)] ?? "application/octet-stream";
    return new Response(data, { headers: { "content-type": type, "cache-control": "no-store, max-age=0", "pragma": "no-cache" } });
  } catch (_e) {
    return new Response("Not found", { status: 404 });
  }
}

console.log(`Serving on http://localhost:${port}`);
console.log(`- Market: ${APP_CONFIG.marketAddress}`);
console.log(`- RPC: ${APP_CONFIG.rpcUrl}`);
console.log(`- WalletConnect projectId set: ${APP_CONFIG.walletConnectProjectId !== ""}`);

serve(async (req) => {
  const url = new URL(req.url);
  if (url.pathname === "/config.json") {
    return new Response(JSON.stringify(APP_CONFIG, null, 2), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store, max-age=0",
        "pragma": "no-cache",
      },
    });
  }

  let p = url.pathname;
  if (p === "/") p = "/index.html";
  // Prevent path traversal
  const clean = posix.normalize(p).replace(/^\.\.(?:\/|$)/, "");
  return fileOr404(`${publicDir}${clean}`);
}, { port });
