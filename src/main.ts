// Using global UMD scripts for ethers & WalletConnect to keep build tiny.
// See public/index.html for script tags.
declare const ethers: any;

// ABIs
import marketAbi from "./abi/llamalend_market.json" with { type: "json" };
import erc20Abi from "./abi/erc20.json" with { type: "json" };

type AppConfig = {
  chainId: number;
  marketAddress: string;
  walletConnectProjectId: string;
  rpcUrl: string;
};

const $ = (id: string) => document.getElementById(id)!;
const msg = (s: string, cls = "") => {
  const el = $("msg");
  el.textContent = s;
  el.className = cls;
};

let CONFIG: AppConfig;
let readonlyProvider: any;
let wcProvider: any | null = null; // EIP-1193
let browserProvider: any | null = null;
let signer: any | null = null;

let marketRead: any;
let marketWrite: any | null = null;

let userAddress: string | null = null; // connected wallet address (if any)
let viewAddress: string | null = null; // arbitrary address to view
const LS_VIEW_KEY = "ll_view_address";

let collateralToken = {
  address: "",
  symbol: "",
  decimals: 18,
};
let borrowedToken = {
  address: "",
  symbol: "",
  decimals: 18,
};

async function loadConfig() {
  const r = await fetch("config.json");
  CONFIG = await r.json();
  if (!CONFIG.walletConnectProjectId) {
    console.warn("WALLETCONNECT_PROJECT_ID not set. Set it in env for the server.");
  }
}

async function initProviders() {
  readonlyProvider = new ethers.JsonRpcProvider(CONFIG.rpcUrl);
  marketRead = new ethers.Contract(CONFIG.marketAddress, marketAbi as any, readonlyProvider);
}

function fmtUnits(v: any, decimals: number) {
  try { return ethers.formatUnits(v, decimals); } catch { return String(v); }
}

function shortAddr(a: string) {
  return a ? `${a.slice(0, 6)}…${a.slice(-4)}` : "";
}

async function connectWallet() {
  if (browserProvider) return; // already connected
  if (!CONFIG.walletConnectProjectId) {
    msg("WalletConnect projectId missing. Set WALLETCONNECT_PROJECT_ID.", "err");
    return;
  }
  msg("Connecting wallet…");
  // Lazy load WalletConnect UMD to avoid heavy build
  if (!(window as any)["@walletconnect/ethereum-provider"]) {
    await loadScript("https://unpkg.com/@walletconnect/ethereum-provider@2/dist/index.umd.js");
  }
  const EthereumProvider = (window as any)["@walletconnect/ethereum-provider"].EthereumProvider;
  wcProvider = await EthereumProvider.init({
    projectId: CONFIG.walletConnectProjectId,
    chains: [CONFIG.chainId],
    rpcMap: { [CONFIG.chainId]: CONFIG.rpcUrl },
    showQrModal: true,
    optionalMethods: [
      "eth_signTypedData",
      "eth_signTypedData_v4",
      "personal_sign",
      "eth_sendTransaction",
      "eth_sign",
      "eth_chainId",
      "eth_requestAccounts",
    ],
    optionalChains: [CONFIG.chainId],
    metadata: {
      name: "LlamaLend Minimal Manager",
      description: "Manage LlamaLend position",
      url: location.origin,
      icons: ["https://walletconnect.com/walletconnect-logo.png"],
    },
  });

  wcProvider.on("disconnect", () => {
    msg("Wallet disconnected");
    browserProvider = null;
    signer = null;
    userAddress = null;
    updateAddressUI();
  });

  await wcProvider.connect();
  browserProvider = new ethers.BrowserProvider(wcProvider as any);
  signer = await browserProvider.getSigner();
  userAddress = await signer.getAddress();
  updateAddressUI();
  msg("Wallet connected", "ok");

  marketWrite = new ethers.Contract(CONFIG.marketAddress, marketAbi as any, signer);
  if (!viewAddress) {
    setViewAddress(userAddress);
  }
}

function updateAddressUI() {
  $("addr").textContent = userAddress ? shortAddr(userAddress) : "";
}

function setViewAddress(addr: string | null) {
  viewAddress = addr && addr.trim() !== "" ? addr : null;
  const el = $("viewingAddr");
  el.textContent = viewAddress ? shortAddr(viewAddress) : "-";
  try {
    if (viewAddress) localStorage.setItem(LS_VIEW_KEY, viewAddress);
    else localStorage.removeItem(LS_VIEW_KEY);
  } catch {}
}

async function fetchTokenMeta() {
  const collAddr: string = await marketRead.collateral_token();
  const borAddr: string = await marketRead.borrowed_token();

  const coll = new ethers.Contract(collAddr, erc20Abi as any, readonlyProvider);
  const bor = new ethers.Contract(borAddr, erc20Abi as any, readonlyProvider);

  const [csym, cdec, bsym, bdec] = await Promise.all([
    coll.symbol().catch(() => "COLL"),
    coll.decimals().catch(() => 18),
    bor.symbol().catch(() => "DEBT"),
    bor.decimals().catch(() => 18),
  ]);

  collateralToken = { address: collAddr, symbol: csym, decimals: Number(cdec) };
  borrowedToken = { address: borAddr, symbol: bsym, decimals: Number(bdec) };

  $("colToken").textContent = `${csym} (${shortAddr(collAddr)})`;
  $("borToken").textContent = `${bsym} (${shortAddr(borAddr)})`;
  $("marketAddress").textContent = CONFIG.marketAddress;
}

async function fetchStatus() {
  try {
    $("ammPrice").textContent = "…";
    const price = await marketRead.amm_price().catch(() => null);
    if (price) $("ammPrice").textContent = price.toString(); else $("ammPrice").textContent = "-";
  } catch {}

  const addr = viewAddress ?? userAddress;
  if (!addr) return;

  const [exists, debt, ustate, bands] = await Promise.all([
    marketRead.loan_exists(addr),
    marketRead.debt(addr),
    marketRead.user_state(addr).catch(() => null),
    marketRead.user_prices(addr).catch(() => null),
  ]);

  $("loanExists").textContent = exists ? "yes" : "no";

  let collateralDisp = "-";
  if (ustate && Array.isArray(ustate) && ustate.length >= 2) {
    // Heuristic: first looks like collateral, second likely debt; use explicit debt() for display
    collateralDisp = `${fmtUnits(ustate[0], collateralToken.decimals)} ${collateralToken.symbol}`;
  }

  $("userColl").textContent = collateralDisp;
  $("userDebt").textContent = `${fmtUnits(debt, borrowedToken.decimals)} ${borrowedToken.symbol}`;
  if (bands && Array.isArray(bands) && bands.length === 2) {
    $("userBands").textContent = `${bands[0].toString()} - ${bands[1].toString()}`;
  } else {
    $("userBands").textContent = "-";
  }

  // balances & allowances
  const coll = new ethers.Contract(collateralToken.address, erc20Abi as any, readonlyProvider);
  const bor = new ethers.Contract(borrowedToken.address, erc20Abi as any, readonlyProvider);
  const [bColl, bBor, aColl, aBor] = await Promise.all([
    coll.balanceOf(addr),
    bor.balanceOf(addr),
    coll.allowance(addr, CONFIG.marketAddress),
    bor.allowance(addr, CONFIG.marketAddress),
  ]);
  $("balances").textContent = `${fmtUnits(bColl, collateralToken.decimals)} ${collateralToken.symbol} | ${fmtUnits(bBor, borrowedToken.decimals)} ${borrowedToken.symbol}`;
  $("allowances").textContent = `${fmtUnits(aColl, collateralToken.decimals)} ${collateralToken.symbol} -> market | ${fmtUnits(aBor, borrowedToken.decimals)} ${borrowedToken.symbol} -> market`;
}

async function ensureConnected() {
  if (!browserProvider || !signer || !marketWrite) {
    await connectWallet();
  }
}

function parseAmount(inputId: string, decimals: number): any | null {
  const v = (document.getElementById(inputId) as HTMLInputElement).value.trim();
  if (!v) return null;
  try {
    return ethers.parseUnits(v, decimals);
  } catch (e) {
    msg(`Invalid amount: ${v}`, "err");
    return null;
  }
}

async function awaitReceiptSafe(tx: any) {
  // Try to wait up to ~25s (works for EOAs). For Safe, this likely won't mine immediately.
  try {
    const p = tx.wait();
    const timeout = new Promise((_res, rej) => setTimeout(() => rej(new Error("timeout")), 25000));
    await Promise.race([p, timeout]);
  } catch (_e) {
    // ignore; could be a Safe or wallet that doesn't mine immediately
  }
}

async function actionApprove(token: "collateral" | "borrowed") {
  await ensureConnected();
  if (!signer) return;
  const isColl = token === "collateral";
  const meta = isColl ? collateralToken : borrowedToken;
  const amount = parseAmount(isColl ? "approveCollAmount" : "approveBorrowedAmount", meta.decimals);
  if (amount == null) return;
  msg(`Approving ${meta.symbol}…`);
  const c = new ethers.Contract(meta.address, erc20Abi as any, signer);
  const tx = await c.approve(CONFIG.marketAddress, amount);
  msg(`Approval submitted: ${tx.hash}`, "ok");
  await awaitReceiptSafe(tx);
  await fetchStatus();
}

async function actionAddCollateral() {
  await ensureConnected();
  if (!marketWrite) return;
  const amount = parseAmount("addCollAmount", collateralToken.decimals);
  if (amount == null) return;
  msg(`Adding collateral…`);
  const fn = marketWrite.getFunction("add_collateral(uint256)");
  const tx = await fn(amount);
  msg(`Tx submitted: ${tx.hash}`, "ok");
  await awaitReceiptSafe(tx);
  await fetchStatus();
}

async function actionBorrowMore() {
  await ensureConnected();
  if (!marketWrite) return;
  const c = parseAmount("borrowCollDelta", collateralToken.decimals) ?? 0n;
  const d = parseAmount("borrowDebtDelta", borrowedToken.decimals);
  if (d == null) return;
  msg(`Borrowing more…`);
  const tx = await marketWrite.borrow_more(c, d);
  msg(`Tx submitted: ${tx.hash}`, "ok");
  await awaitReceiptSafe(tx);
  await fetchStatus();
}

async function actionRepay() {
  await ensureConnected();
  if (!marketWrite) return;
  const amount = parseAmount("repayAmount", borrowedToken.decimals);
  if (amount == null) return;
  msg(`Repaying…`);
  // Use specific overload repay(uint256)
  const fn = marketWrite.getFunction("repay(uint256)");
  const tx = await fn(amount);
  msg(`Tx submitted: ${tx.hash}`, "ok");
  await awaitReceiptSafe(tx);
  await fetchStatus();
}

async function actionRemoveCollateral() {
  await ensureConnected();
  if (!marketWrite) return;
  const amount = parseAmount("removeCollAmount", collateralToken.decimals);
  if (amount == null) return;
  msg(`Removing collateral…`);
  const fn = marketWrite.getFunction("remove_collateral(uint256)");
  const tx = await fn(amount);
  msg(`Tx submitted: ${tx.hash}`, "ok");
  await awaitReceiptSafe(tx);
  await fetchStatus();
}

async function main() {
  await loadConfig();
  await initProviders();
  await fetchTokenMeta();
  // Load last viewed address
  try {
    const saved = localStorage.getItem(LS_VIEW_KEY);
    if (saved && /^0x[0-9a-fA-F]{40}$/.test(saved)) {
      setViewAddress(saved);
      const input = document.getElementById("viewAddressInput") as HTMLInputElement | null;
      if (input) input.value = saved;
    }
  } catch {}
  await fetchStatus();

  $("connectBtn").addEventListener("click", connectWallet);
  $("refreshBtn").addEventListener("click", fetchStatus);
  $("setViewAddressBtn").addEventListener("click", () => {
    const v = (document.getElementById("viewAddressInput") as HTMLInputElement).value.trim();
    if (!/^0x[0-9a-fA-F]{40}$/.test(v)) { msg("Enter a valid EVM address", "err"); return; }
    setViewAddress(v);
    msg("Viewing address set", "ok");
    fetchStatus();
  });
  $("useConnectedBtn").addEventListener("click", () => {
    if (!userAddress) { msg("Connect a wallet first", "err"); return; }
    setViewAddress(userAddress);
    msg("Viewing connected wallet", "ok");
    fetchStatus();
  });
  $("approveCollBtn").addEventListener("click", () => actionApprove("collateral"));
  $("approveBorrowedBtn").addEventListener("click", () => actionApprove("borrowed"));
  $("addCollBtn").addEventListener("click", actionAddCollateral);
  $("borrowMoreBtn").addEventListener("click", actionBorrowMore);
  $("repayBtn").addEventListener("click", actionRepay);
  $("removeCollBtn").addEventListener("click", actionRemoveCollateral);
}

main().catch((e) => {
  console.error(e);
  msg(String(e), "err");
});

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = (e) => reject(e);
    document.head.appendChild(s);
  });
}
