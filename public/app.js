// src/abi/llamalend_market.json
var llamalend_market_default = [{ name: "UserState", inputs: [{ name: "user", type: "address", indexed: true }, { name: "collateral", type: "uint256", indexed: false }, { name: "debt", type: "uint256", indexed: false }, { name: "n1", type: "int256", indexed: false }, { name: "n2", type: "int256", indexed: false }, { name: "liquidation_discount", type: "uint256", indexed: false }], anonymous: false, type: "event" }, { name: "Borrow", inputs: [{ name: "user", type: "address", indexed: true }, { name: "collateral_increase", type: "uint256", indexed: false }, { name: "loan_increase", type: "uint256", indexed: false }], anonymous: false, type: "event" }, { name: "Repay", inputs: [{ name: "user", type: "address", indexed: true }, { name: "collateral_decrease", type: "uint256", indexed: false }, { name: "loan_decrease", type: "uint256", indexed: false }], anonymous: false, type: "event" }, { name: "RemoveCollateral", inputs: [{ name: "user", type: "address", indexed: true }, { name: "collateral_decrease", type: "uint256", indexed: false }], anonymous: false, type: "event" }, { name: "Liquidate", inputs: [{ name: "liquidator", type: "address", indexed: true }, { name: "user", type: "address", indexed: true }, { name: "collateral_received", type: "uint256", indexed: false }, { name: "stablecoin_received", type: "uint256", indexed: false }, { name: "debt", type: "uint256", indexed: false }], anonymous: false, type: "event" }, { name: "SetMonetaryPolicy", inputs: [{ name: "monetary_policy", type: "address", indexed: false }], anonymous: false, type: "event" }, { name: "SetBorrowingDiscounts", inputs: [{ name: "loan_discount", type: "uint256", indexed: false }, { name: "liquidation_discount", type: "uint256", indexed: false }], anonymous: false, type: "event" }, { name: "CollectFees", inputs: [{ name: "amount", type: "uint256", indexed: false }, { name: "new_supply", type: "uint256", indexed: false }], anonymous: false, type: "event" }, { stateMutability: "nonpayable", type: "constructor", inputs: [{ name: "collateral_token", type: "address" }, { name: "monetary_policy", type: "address" }, { name: "loan_discount", type: "uint256" }, { name: "liquidation_discount", type: "uint256" }, { name: "amm", type: "address" }], outputs: [] }, { stateMutability: "pure", type: "function", name: "factory", inputs: [], outputs: [{ name: "", type: "address" }] }, { stateMutability: "pure", type: "function", name: "amm", inputs: [], outputs: [{ name: "", type: "address" }] }, { stateMutability: "pure", type: "function", name: "collateral_token", inputs: [], outputs: [{ name: "", type: "address" }] }, { stateMutability: "pure", type: "function", name: "borrowed_token", inputs: [], outputs: [{ name: "", type: "address" }] }, { stateMutability: "nonpayable", type: "function", name: "save_rate", inputs: [], outputs: [] }, { stateMutability: "view", type: "function", name: "debt", inputs: [{ name: "user", type: "address" }], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "loan_exists", inputs: [{ name: "user", type: "address" }], outputs: [{ name: "", type: "bool" }] }, { stateMutability: "view", type: "function", name: "total_debt", inputs: [], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "max_borrowable", inputs: [{ name: "collateral", type: "uint256" }, { name: "N", type: "uint256" }], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "max_borrowable", inputs: [{ name: "collateral", type: "uint256" }, { name: "N", type: "uint256" }, { name: "current_debt", type: "uint256" }], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "min_collateral", inputs: [{ name: "debt", type: "uint256" }, { name: "N", type: "uint256" }], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "calculate_debt_n1", inputs: [{ name: "collateral", type: "uint256" }, { name: "debt", type: "uint256" }, { name: "N", type: "uint256" }], outputs: [{ name: "", type: "int256" }] }, { stateMutability: "nonpayable", type: "function", name: "create_loan", inputs: [{ name: "collateral", type: "uint256" }, { name: "debt", type: "uint256" }, { name: "N", type: "uint256" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "create_loan_extended", inputs: [{ name: "collateral", type: "uint256" }, { name: "debt", type: "uint256" }, { name: "N", type: "uint256" }, { name: "callbacker", type: "address" }, { name: "callback_args", type: "uint256[]" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "add_collateral", inputs: [{ name: "collateral", type: "uint256" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "add_collateral", inputs: [{ name: "collateral", type: "uint256" }, { name: "_for", type: "address" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "remove_collateral", inputs: [{ name: "collateral", type: "uint256" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "remove_collateral", inputs: [{ name: "collateral", type: "uint256" }, { name: "use_eth", type: "bool" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "borrow_more", inputs: [{ name: "collateral", type: "uint256" }, { name: "debt", type: "uint256" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "borrow_more_extended", inputs: [{ name: "collateral", type: "uint256" }, { name: "debt", type: "uint256" }, { name: "callbacker", type: "address" }, { name: "callback_args", type: "uint256[]" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "repay", inputs: [{ name: "_d_debt", type: "uint256" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "repay", inputs: [{ name: "_d_debt", type: "uint256" }, { name: "_for", type: "address" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "repay", inputs: [{ name: "_d_debt", type: "uint256" }, { name: "_for", type: "address" }, { name: "max_active_band", type: "int256" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "repay", inputs: [{ name: "_d_debt", type: "uint256" }, { name: "_for", type: "address" }, { name: "max_active_band", type: "int256" }, { name: "use_eth", type: "bool" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "repay_extended", inputs: [{ name: "callbacker", type: "address" }, { name: "callback_args", type: "uint256[]" }], outputs: [] }, { stateMutability: "view", type: "function", name: "health_calculator", inputs: [{ name: "user", type: "address" }, { name: "d_collateral", type: "int256" }, { name: "d_debt", type: "int256" }, { name: "full", type: "bool" }], outputs: [{ name: "", type: "int256" }] }, { stateMutability: "view", type: "function", name: "health_calculator", inputs: [{ name: "user", type: "address" }, { name: "d_collateral", type: "int256" }, { name: "d_debt", type: "int256" }, { name: "full", type: "bool" }, { name: "N", type: "uint256" }], outputs: [{ name: "", type: "int256" }] }, { stateMutability: "nonpayable", type: "function", name: "liquidate", inputs: [{ name: "user", type: "address" }, { name: "min_x", type: "uint256" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "liquidate", inputs: [{ name: "user", type: "address" }, { name: "min_x", type: "uint256" }, { name: "use_eth", type: "bool" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "liquidate_extended", inputs: [{ name: "user", type: "address" }, { name: "min_x", type: "uint256" }, { name: "frac", type: "uint256" }, { name: "use_eth", type: "bool" }, { name: "callbacker", type: "address" }, { name: "callback_args", type: "uint256[]" }], outputs: [] }, { stateMutability: "view", type: "function", name: "tokens_to_liquidate", inputs: [{ name: "user", type: "address" }], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "tokens_to_liquidate", inputs: [{ name: "user", type: "address" }, { name: "frac", type: "uint256" }], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "health", inputs: [{ name: "user", type: "address" }], outputs: [{ name: "", type: "int256" }] }, { stateMutability: "view", type: "function", name: "health", inputs: [{ name: "user", type: "address" }, { name: "full", type: "bool" }], outputs: [{ name: "", type: "int256" }] }, { stateMutability: "view", type: "function", name: "users_to_liquidate", inputs: [], outputs: [{ name: "", type: "tuple[]", components: [{ name: "user", type: "address" }, { name: "x", type: "uint256" }, { name: "y", type: "uint256" }, { name: "debt", type: "uint256" }, { name: "health", type: "int256" }] }] }, { stateMutability: "view", type: "function", name: "users_to_liquidate", inputs: [{ name: "_from", type: "uint256" }], outputs: [{ name: "", type: "tuple[]", components: [{ name: "user", type: "address" }, { name: "x", type: "uint256" }, { name: "y", type: "uint256" }, { name: "debt", type: "uint256" }, { name: "health", type: "int256" }] }] }, { stateMutability: "view", type: "function", name: "users_to_liquidate", inputs: [{ name: "_from", type: "uint256" }, { name: "_limit", type: "uint256" }], outputs: [{ name: "", type: "tuple[]", components: [{ name: "user", type: "address" }, { name: "x", type: "uint256" }, { name: "y", type: "uint256" }, { name: "debt", type: "uint256" }, { name: "health", type: "int256" }] }] }, { stateMutability: "view", type: "function", name: "amm_price", inputs: [], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "user_prices", inputs: [{ name: "user", type: "address" }], outputs: [{ name: "", type: "uint256[2]" }] }, { stateMutability: "view", type: "function", name: "user_state", inputs: [{ name: "user", type: "address" }], outputs: [{ name: "", type: "uint256[4]" }] }, { stateMutability: "nonpayable", type: "function", name: "set_amm_fee", inputs: [{ name: "fee", type: "uint256" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "set_amm_admin_fee", inputs: [{ name: "fee", type: "uint256" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "set_monetary_policy", inputs: [{ name: "monetary_policy", type: "address" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "set_borrowing_discounts", inputs: [{ name: "loan_discount", type: "uint256" }, { name: "liquidation_discount", type: "uint256" }], outputs: [] }, { stateMutability: "nonpayable", type: "function", name: "set_callback", inputs: [{ name: "cb", type: "address" }], outputs: [] }, { stateMutability: "view", type: "function", name: "admin_fees", inputs: [], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "nonpayable", type: "function", name: "collect_fees", inputs: [], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "check_lock", inputs: [], outputs: [{ name: "", type: "bool" }] }, { stateMutability: "view", type: "function", name: "liquidation_discounts", inputs: [{ name: "arg0", type: "address" }], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "loans", inputs: [{ name: "arg0", type: "uint256" }], outputs: [{ name: "", type: "address" }] }, { stateMutability: "view", type: "function", name: "loan_ix", inputs: [{ name: "arg0", type: "address" }], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "n_loans", inputs: [], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "minted", inputs: [], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "redeemed", inputs: [], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "monetary_policy", inputs: [], outputs: [{ name: "", type: "address" }] }, { stateMutability: "view", type: "function", name: "liquidation_discount", inputs: [], outputs: [{ name: "", type: "uint256" }] }, { stateMutability: "view", type: "function", name: "loan_discount", inputs: [], outputs: [{ name: "", type: "uint256" }] }];

// src/abi/erc20.json
var erc20_default = [
  { constant: true, inputs: [], name: "decimals", outputs: [{ name: "", type: "uint8" }], type: "function", stateMutability: "view" },
  { constant: true, inputs: [], name: "symbol", outputs: [{ name: "", type: "string" }], type: "function", stateMutability: "view" },
  { constant: true, inputs: [{ name: "owner", type: "address" }], name: "balanceOf", outputs: [{ name: "", type: "uint256" }], type: "function", stateMutability: "view" },
  { constant: true, inputs: [{ name: "owner", type: "address" }, { name: "spender", type: "address" }], name: "allowance", outputs: [{ name: "", type: "uint256" }], type: "function", stateMutability: "view" },
  { constant: false, inputs: [{ name: "spender", type: "address" }, { name: "amount", type: "uint256" }], name: "approve", outputs: [{ name: "", type: "bool" }], type: "function", stateMutability: "nonpayable" }
];

// src/main.ts
var $ = (id) => document.getElementById(id);
var msg = (s, cls = "") => {
  const el = $("msg");
  el.textContent = s;
  el.className = cls;
};
var CONFIG;
var readonlyProvider;
var wcProvider = null;
var browserProvider = null;
var signer = null;
var marketRead;
var marketWrite = null;
var userAddress = null;
var viewAddress = null;
var LS_VIEW_KEY = "ll_view_address";
var collateralToken = {
  address: "",
  symbol: "",
  decimals: 18
};
var borrowedToken = {
  address: "",
  symbol: "",
  decimals: 18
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
  marketRead = new ethers.Contract(CONFIG.marketAddress, llamalend_market_default, readonlyProvider);
}
function fmtUnits(v, decimals) {
  try {
    return ethers.formatUnits(v, decimals);
  } catch {
    return String(v);
  }
}
function shortAddr(a) {
  return a ? `${a.slice(0, 6)}\u2026${a.slice(-4)}` : "";
}
async function connectWallet() {
  if (browserProvider) return;
  if (!CONFIG.walletConnectProjectId) {
    msg("WalletConnect projectId missing. Set WALLETCONNECT_PROJECT_ID.", "err");
    return;
  }
  msg("Connecting wallet\u2026");
  if (!window["@walletconnect/ethereum-provider"]) {
    await loadScript("https://unpkg.com/@walletconnect/ethereum-provider@2/dist/index.umd.js");
  }
  const EthereumProvider = window["@walletconnect/ethereum-provider"].EthereumProvider;
  wcProvider = await EthereumProvider.init({
    projectId: CONFIG.walletConnectProjectId,
    chains: [
      CONFIG.chainId
    ],
    rpcMap: {
      [CONFIG.chainId]: CONFIG.rpcUrl
    },
    showQrModal: true,
    optionalMethods: [
      "eth_signTypedData",
      "eth_signTypedData_v4",
      "personal_sign",
      "eth_sendTransaction",
      "eth_sign",
      "eth_chainId",
      "eth_requestAccounts"
    ],
    optionalChains: [
      CONFIG.chainId
    ],
    metadata: {
      name: "LlamaLend Minimal Manager",
      description: "Manage LlamaLend position",
      url: location.origin,
      icons: [
        "https://walletconnect.com/walletconnect-logo.png"
      ]
    }
  });
  wcProvider.on("disconnect", () => {
    msg("Wallet disconnected");
    browserProvider = null;
    signer = null;
    userAddress = null;
    updateAddressUI();
  });
  await wcProvider.connect();
  browserProvider = new ethers.BrowserProvider(wcProvider);
  signer = await browserProvider.getSigner();
  userAddress = await signer.getAddress();
  updateAddressUI();
  msg("Wallet connected", "ok");
  marketWrite = new ethers.Contract(CONFIG.marketAddress, llamalend_market_default, signer);
  if (!viewAddress) {
    setViewAddress(userAddress);
  }
}
function updateAddressUI() {
  $("addr").textContent = userAddress ? shortAddr(userAddress) : "";
}
function setViewAddress(addr) {
  viewAddress = addr && addr.trim() !== "" ? addr : null;
  const el = $("viewingAddr");
  el.textContent = viewAddress ? shortAddr(viewAddress) : "-";
  try {
    if (viewAddress) localStorage.setItem(LS_VIEW_KEY, viewAddress);
    else localStorage.removeItem(LS_VIEW_KEY);
  } catch {
  }
}
async function fetchTokenMeta() {
  const collAddr = await marketRead.collateral_token();
  const borAddr = await marketRead.borrowed_token();
  const coll = new ethers.Contract(collAddr, erc20_default, readonlyProvider);
  const bor = new ethers.Contract(borAddr, erc20_default, readonlyProvider);
  const [csym, cdec, bsym, bdec] = await Promise.all([
    coll.symbol().catch(() => "COLL"),
    coll.decimals().catch(() => 18),
    bor.symbol().catch(() => "DEBT"),
    bor.decimals().catch(() => 18)
  ]);
  collateralToken = {
    address: collAddr,
    symbol: csym,
    decimals: Number(cdec)
  };
  borrowedToken = {
    address: borAddr,
    symbol: bsym,
    decimals: Number(bdec)
  };
  $("colToken").textContent = `${csym} (${shortAddr(collAddr)})`;
  $("borToken").textContent = `${bsym} (${shortAddr(borAddr)})`;
  $("marketAddress").textContent = CONFIG.marketAddress;
}
async function fetchStatus() {
  try {
    $("ammPrice").textContent = "\u2026";
    const price = await marketRead.amm_price().catch(() => null);
    if (price) $("ammPrice").textContent = price.toString();
    else $("ammPrice").textContent = "-";
  } catch {
  }
  const addr = viewAddress ?? userAddress;
  if (!addr) return;
  const [exists, debt, ustate, bands] = await Promise.all([
    marketRead.loan_exists(addr),
    marketRead.debt(addr),
    marketRead.user_state(addr).catch(() => null),
    marketRead.user_prices(addr).catch(() => null)
  ]);
  $("loanExists").textContent = exists ? "yes" : "no";
  let collateralDisp = "-";
  if (ustate && Array.isArray(ustate) && ustate.length >= 2) {
    collateralDisp = `${fmtUnits(ustate[0], collateralToken.decimals)} ${collateralToken.symbol}`;
  }
  $("userColl").textContent = collateralDisp;
  $("userDebt").textContent = `${fmtUnits(debt, borrowedToken.decimals)} ${borrowedToken.symbol}`;
  if (bands && Array.isArray(bands) && bands.length === 2) {
    $("userBands").textContent = `${bands[0].toString()} - ${bands[1].toString()}`;
  } else {
    $("userBands").textContent = "-";
  }
  const coll = new ethers.Contract(collateralToken.address, erc20_default, readonlyProvider);
  const bor = new ethers.Contract(borrowedToken.address, erc20_default, readonlyProvider);
  const [bColl, bBor, aColl, aBor] = await Promise.all([
    coll.balanceOf(addr),
    bor.balanceOf(addr),
    coll.allowance(addr, CONFIG.marketAddress),
    bor.allowance(addr, CONFIG.marketAddress)
  ]);
  $("balances").textContent = `${fmtUnits(bColl, collateralToken.decimals)} ${collateralToken.symbol} | ${fmtUnits(bBor, borrowedToken.decimals)} ${borrowedToken.symbol}`;
  $("allowances").textContent = `${fmtUnits(aColl, collateralToken.decimals)} ${collateralToken.symbol} -> market | ${fmtUnits(aBor, borrowedToken.decimals)} ${borrowedToken.symbol} -> market`;
}
async function ensureConnected() {
  if (!browserProvider || !signer || !marketWrite) {
    await connectWallet();
  }
}
function parseAmount(inputId, decimals) {
  const v = document.getElementById(inputId).value.trim();
  if (!v) return null;
  try {
    return ethers.parseUnits(v, decimals);
  } catch (e) {
    msg(`Invalid amount: ${v}`, "err");
    return null;
  }
}
async function awaitReceiptSafe(tx) {
  try {
    const p = tx.wait();
    const timeout = new Promise((_res, rej) => setTimeout(() => rej(new Error("timeout")), 25e3));
    await Promise.race([
      p,
      timeout
    ]);
  } catch (_e) {
  }
}
async function actionApprove(token) {
  await ensureConnected();
  if (!signer) return;
  const isColl = token === "collateral";
  const meta = isColl ? collateralToken : borrowedToken;
  const amount = parseAmount(isColl ? "approveCollAmount" : "approveBorrowedAmount", meta.decimals);
  if (amount == null) return;
  msg(`Approving ${meta.symbol}\u2026`);
  const c = new ethers.Contract(meta.address, erc20_default, signer);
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
  msg(`Adding collateral\u2026`);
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
  msg(`Borrowing more\u2026`);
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
  msg(`Repaying\u2026`);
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
  msg(`Removing collateral\u2026`);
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
  try {
    const saved = localStorage.getItem(LS_VIEW_KEY);
    if (saved && /^0x[0-9a-fA-F]{40}$/.test(saved)) {
      setViewAddress(saved);
      const input = document.getElementById("viewAddressInput");
      if (input) input.value = saved;
    }
  } catch {
  }
  await fetchStatus();
  $("connectBtn").addEventListener("click", connectWallet);
  $("refreshBtn").addEventListener("click", fetchStatus);
  $("setViewAddressBtn").addEventListener("click", () => {
    const v = document.getElementById("viewAddressInput").value.trim();
    if (!/^0x[0-9a-fA-F]{40}$/.test(v)) {
      msg("Enter a valid EVM address", "err");
      return;
    }
    setViewAddress(v);
    msg("Viewing address set", "ok");
    fetchStatus();
  });
  $("useConnectedBtn").addEventListener("click", () => {
    if (!userAddress) {
      msg("Connect a wallet first", "err");
      return;
    }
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
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = (e) => reject(e);
    document.head.appendChild(s);
  });
}
