// Minimal, no build: relies on ethers v6 UMD loaded in index.html
// Lazily loads WalletConnect UMD when needed.

(function(){
  const $ = (id) => document.getElementById(id);
  const msg = (s, cls = "") => { const el = $("msg"); el.textContent = s; el.className = cls; };

  let CONFIG;
  let readonlyProvider;
  let wcProvider = null;
  let browserProvider = null;
  let signer = null;

  let marketRead;
  let marketWrite = null;
  let userAddress = null;
  let viewAddress = null; // address to inspect; defaults to connected wallet

  let collateralToken = { address: "", symbol: "", decimals: 18 };
  let borrowedToken  = { address: "", symbol: "", decimals: 18 };

  let marketAbi = null;
  let erc20Abi = null;
  const chainStatusEl = () => document.getElementById('chainStatus');
  const LS = {
    get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del: (k) => { try { localStorage.removeItem(k); } catch {} },
  };
  const LS_KEYS = {
    viewAddress: 'llm.viewAddress',
    userAddress: 'llm.userAddress',
    global: 'llm.global',
    addrPrefix: 'llm.addr.',
    banner: 'llm.banner',
  };
  function setBanner(ok, text){
    const el = chainStatusEl(); if(!el) return;
    el.className = 'banner ' + (ok ? 'good' : 'bad');
    el.textContent = text;
    LS.set(LS_KEYS.banner, { ok, text, ts: Date.now() });
  }

  function mergeGlobalCache(patch){
    const existing = LS.get(LS_KEYS.global) || {};
    const next = { ...existing, ...patch };
    LS.set(LS_KEYS.global, next);
  }

  function renderFromAddrCache(addr){
    const s = LS.get(LS_KEYS.addrPrefix + addr);
    if (!s) return false;
    document.getElementById('loanExists').textContent = s.loanExists ?? '-';
    document.getElementById('userColl').textContent = s.userColl ?? '-';
    document.getElementById('userDebt').textContent = s.userDebt ?? '-';
    document.getElementById('userBands').textContent = s.userBands ?? '-';
    document.getElementById('balances').textContent = s.balances ?? '-';
    document.getElementById('allowances').textContent = s.allowances ?? '-';
    return true;
  }

  function loadCacheAndRender(){
    // Banner
    const b = LS.get(LS_KEYS.banner);
    if (b && typeof b.ok === 'boolean' && typeof b.text === 'string') setBanner(!!b.ok, b.text);

    // Global tokens/meta
    const g = LS.get(LS_KEYS.global);
    if (g) {
      if (g.collateralToken) collateralToken = g.collateralToken;
      if (g.borrowedToken)  borrowedToken  = g.borrowedToken;
      if (g.marketAddress)  document.getElementById('marketAddress').textContent = g.marketAddress;
      if (g.collateralToken)
        document.getElementById('colToken').textContent = `${g.collateralToken.symbol} (${shortAddr(g.collateralToken.address)})`;
      if (g.borrowedToken)
        document.getElementById('borToken').textContent = `${g.borrowedToken.symbol} (${shortAddr(g.borrowedToken.address)})`;
      if (g.ammPrice != null) document.getElementById('ammPrice').textContent = String(g.ammPrice);
    }

    // Addresses
    const cachedView = LS.get(LS_KEYS.viewAddress);
    if (cachedView) { viewAddress = cachedView; }
    const cachedUser = LS.get(LS_KEYS.userAddress);
    if (cachedUser) { userAddress = cachedUser; }
    const input = document.getElementById('viewAddressInput');
    if (input) input.value = viewAddress || '';
    updateAddressUI();

    // Address state
    const addr = viewAddress || userAddress;
    if (addr) renderFromAddrCache(addr);
  }

  function fmtUnits(v, dec) { try { return ethers.formatUnits(v, dec); } catch { return String(v); } }
  function prettyNumberStr(numStr, maxFrac = 6) {
    if (numStr == null || numStr === '-') return '-';
    const [i, f = ''] = String(numStr).split('.');
    const intFmt = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const fracTrim = f.slice(0, maxFrac).replace(/0+$/, '');
    return fracTrim ? `${intFmt}.${fracTrim}` : intFmt;
  }
  function prettyUnits(v, dec, maxFrac = 6) {
    try { return prettyNumberStr(ethers.formatUnits(v, dec), maxFrac); } catch { return String(v); }
  }
  function shortAddr(a){ return a ? `${a.slice(0,6)}…${a.slice(-4)}` : ""; }

  async function loadJSON(p){ const r = await fetch(p); return await r.json(); }
  async function loadConfig(){ CONFIG = await loadJSON('/config.json'); }
  async function initProviders(){
    // Pass network to avoid auto-detect hangs
    const network = { chainId: Number(CONFIG.chainId), name: 'mainnet' };
    readonlyProvider = new ethers.JsonRpcProvider(CONFIG.rpcUrl, network);
    marketRead = new ethers.Contract(CONFIG.marketAddress, marketAbi, readonlyProvider);
    await checkNetworkStatus();
  }

  async function checkNetworkStatus(){
    try {
      const [net, code] = await Promise.all([
        readonlyProvider.getNetwork().catch(()=>({ chainId: 0 })),
        readonlyProvider.getCode(CONFIG.marketAddress).catch(()=>"0x"),
      ]);
      const ok = Number(net.chainId) === Number(CONFIG.chainId) && code && code !== '0x';
      if (ok) {
        setBanner(true, `Connected: chainId ${Number(net.chainId)} ok, contract found`);
      } else {
        let reason = [];
        if (Number(net.chainId) !== Number(CONFIG.chainId)) reason.push(`RPC chainId ${Number(net.chainId)} != ${CONFIG.chainId}`);
        if (!code || code === '0x') reason.push('no contract at market address');
        setBanner(false, `Network issue: ${reason.join('; ')}`);
      }
    } catch (e){
      setBanner(false, `Network check failed: ${e?.message || e}`);
    }
  }
  function updateAddressUI(){
    $("addr").textContent = userAddress ? shortAddr(userAddress) : "";
    $("viewingAddr").textContent = viewAddress ? viewAddress : (userAddress || '-');
  }

  async function connectWallet(){
    if (browserProvider) return;
    if (!CONFIG.walletConnectProjectId) { msg('Set WALLETCONNECT_PROJECT_ID on server', 'err'); return; }
    msg('Connecting wallet…');
    if (!(window["@walletconnect/ethereum-provider"])) {
      await loadScript('https://unpkg.com/@walletconnect/ethereum-provider@2/dist/index.umd.js');
    }
    const EthereumProvider = window["@walletconnect/ethereum-provider"].EthereumProvider;
    wcProvider = await EthereumProvider.init({
      projectId: CONFIG.walletConnectProjectId,
      chains: [CONFIG.chainId],
      rpcMap: { [CONFIG.chainId]: CONFIG.rpcUrl },
      showQrModal: true,
      optionalMethods:["eth_sendTransaction","personal_sign","eth_signTypedData_v4"],
      optionalChains:[CONFIG.chainId],
      metadata:{ name:'LlamaLend Minimal Manager', description:'Manage position', url: location.origin, icons: [] },
    });
    wcProvider.on('disconnect', ()=>{ browserProvider = null; signer = null; userAddress = null; updateAddressUI(); msg('Wallet disconnected'); });
    await wcProvider.connect();
    browserProvider = new ethers.BrowserProvider(wcProvider);
    signer = await browserProvider.getSigner();
    userAddress = await signer.getAddress();
    LS.set(LS_KEYS.userAddress, userAddress);
    if (!viewAddress) viewAddress = userAddress;
    if (viewAddress) LS.set(LS_KEYS.viewAddress, viewAddress);
    updateAddressUI();
    msg('Wallet connected','ok');
    marketWrite = new ethers.Contract(CONFIG.marketAddress, marketAbi, signer);
    // Check wallet chain too
    try {
      const hexId = await wcProvider.request({ method: 'eth_chainId' });
      const id = parseInt(hexId, 16);
      if (id !== Number(CONFIG.chainId)) {
        setBanner(false, `Wallet on chainId ${id}, expected ${CONFIG.chainId}`);
      } else {
        await checkNetworkStatus();
      }
    } catch {}
  }

  async function fetchTokenMeta(){
    const collAddr = await marketRead.collateral_token();
    const borAddr  = await marketRead.borrowed_token();
    const coll = new ethers.Contract(collAddr, erc20Abi, readonlyProvider);
    const bor  = new ethers.Contract(borAddr,  erc20Abi, readonlyProvider);
    const [csym,cdec,bsym,bdec] = await Promise.all([
      coll.symbol().catch(()=>"COLL"), coll.decimals().catch(()=>18),
      bor.symbol().catch(()=>"DEBT"),  bor.decimals().catch(()=>18),
    ]);
    collateralToken = { address: collAddr, symbol: csym, decimals: Number(cdec) };
    borrowedToken  = { address: borAddr,  symbol: bsym, decimals: Number(bdec) };
    $("colToken").textContent = `${csym} (${shortAddr(collAddr)})`;
    $("borToken").textContent = `${bsym} (${shortAddr(borAddr)})`;
    $("marketAddress").textContent = CONFIG.marketAddress;
    mergeGlobalCache({ marketAddress: CONFIG.marketAddress, collateralToken, borrowedToken, rpcUrl: CONFIG.rpcUrl });
  }

  async function fetchStatus(){
    try {
      $("ammPrice").textContent = '…';
      const price = await marketRead.amm_price().catch(()=>null);
      const disp = price ? prettyUnits(price, 18) : '-';
      $("ammPrice").textContent = disp;
      mergeGlobalCache({ ammPrice: disp, ammPriceRaw: price ? price.toString() : null });
    } catch {}
    const addr = viewAddress || userAddress;
    if (!addr) return;
    const [exists, debt, ustate, bands] = await Promise.all([
      marketRead.loan_exists(addr),
      marketRead.debt(addr),
      marketRead.user_state(addr).catch(()=>null),
      marketRead.user_prices(addr).catch(()=>null),
    ]);
    $("loanExists").textContent = exists ? 'yes' : 'no';
    let collDisp = '-';
    if (ustate && Array.isArray(ustate) && ustate.length>=1) collDisp = `${prettyUnits(ustate[0], collateralToken.decimals)} ${collateralToken.symbol}`;
    $("userColl").textContent = collDisp;
    $("userDebt").textContent = `${prettyUnits(debt, borrowedToken.decimals)} ${borrowedToken.symbol}`;
    if (bands && Array.isArray(bands) && bands.length===2) $("userBands").textContent = `${prettyUnits(bands[0], 18)} - ${prettyUnits(bands[1], 18)}`; else $("userBands").textContent = '-';
    const coll = new ethers.Contract(collateralToken.address, erc20Abi, readonlyProvider);
    const bor  = new ethers.Contract(borrowedToken.address,  erc20Abi, readonlyProvider);
    const [bColl,bBor,aColl,aBor] = await Promise.all([
      coll.balanceOf(addr), bor.balanceOf(addr),
      coll.allowance(addr, CONFIG.marketAddress),
      bor.allowance(addr,  CONFIG.marketAddress),
    ]);
    const balancesDisp   = `${prettyUnits(bColl, collateralToken.decimals)} ${collateralToken.symbol} | ${prettyUnits(bBor, borrowedToken.decimals)} ${borrowedToken.symbol}`;
    const INF_RAW_THRESHOLD = (1n << 255n);
    const isInfRaw = (x) => typeof x === 'bigint' && (x === ethers.MaxUint256 || x > INF_RAW_THRESHOLD);
    const aCollDisp = isInfRaw(aColl) ? '∞' : `${prettyUnits(aColl, collateralToken.decimals)}`;
    const aBorDisp  = isInfRaw(aBor)  ? '∞' : `${prettyUnits(aBor,  borrowedToken.decimals)}`;
    const allowancesDisp = `${aCollDisp} ${collateralToken.symbol} -> market | ${aBorDisp} ${borrowedToken.symbol} -> market`;
    $("balances").textContent   = balancesDisp;
    $("allowances").textContent = allowancesDisp;

    // Cache address state for instant reloads
    LS.set(LS_KEYS.addrPrefix + addr, {
      ts: Date.now(),
      loanExists: exists ? 'yes' : 'no',
      userColl: collDisp,
      userDebt: `${prettyUnits(debt, borrowedToken.decimals)} ${borrowedToken.symbol}`,
      userBands: (bands && Array.isArray(bands) && bands.length===2) ? `${prettyUnits(bands[0], 18)} - ${prettyUnits(bands[1], 18)}` : '-',
      balances: balancesDisp,
      allowances: allowancesDisp,
    });
  }

  async function ensureConnected(){ if (!browserProvider || !signer || !marketWrite) await connectWallet(); }
  function parseAmount(inputId, decimals){ const v = $(inputId).value.trim(); if(!v) return null; try { return ethers.parseUnits(v, decimals); } catch { msg('Invalid amount','err'); return null; } }
  async function awaitReceiptSafe(tx){ try { await Promise.race([tx.wait(), new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),25000))]); } catch {} }

  async function actionApprove(which){
    await ensureConnected(); if(!signer) return;
    const isColl = which==='collateral'; const meta = isColl ? collateralToken : borrowedToken;
    const amount = parseAmount(isColl? 'approveCollAmount' : 'approveBorrowedAmount', meta.decimals); if(amount==null) return;
    msg(`Approving ${meta.symbol}…`);
    const c = new ethers.Contract(meta.address, erc20Abi, signer);
    const tx = await c.approve(CONFIG.marketAddress, amount);
    msg(`Approval submitted: ${tx.hash}`,'ok');
    await awaitReceiptSafe(tx); await fetchStatus();
  }

  async function actionAddCollateral(){
    await ensureConnected(); if(!marketWrite) return;
    const amount = parseAmount('addCollAmount', collateralToken.decimals); if(amount==null) return;
    msg('Adding collateral…');
    const fn = marketWrite.getFunction('add_collateral(uint256)');
    const tx = await fn(amount);
    msg(`Tx submitted: ${tx.hash}`,'ok');
    await awaitReceiptSafe(tx); await fetchStatus();
  }

  async function actionBorrowMore(){
    await ensureConnected(); if(!marketWrite) return;
    const c = parseAmount('borrowCollDelta', collateralToken.decimals) ?? 0n;
    const d = parseAmount('borrowDebtDelta', borrowedToken.decimals); if(d==null) return;
    msg('Borrowing more…');
    const tx = await marketWrite.borrow_more(c, d);
    msg(`Tx submitted: ${tx.hash}`,'ok');
    await awaitReceiptSafe(tx); await fetchStatus();
  }

  async function actionRepay(){
    await ensureConnected(); if(!marketWrite) return;
    const amount = parseAmount('repayAmount', borrowedToken.decimals); if(amount==null) return;
    msg('Repaying…');
    const fn = marketWrite.getFunction('repay(uint256)');
    const tx = await fn(amount);
    msg(`Tx submitted: ${tx.hash}`,'ok');
    await awaitReceiptSafe(tx); await fetchStatus();
  }

  async function actionRemoveCollateral(){
    await ensureConnected(); if(!marketWrite) return;
    const amount = parseAmount('removeCollAmount', collateralToken.decimals); if(amount==null) return;
    msg('Removing collateral…');
    const fn = marketWrite.getFunction('remove_collateral(uint256)');
    const tx = await fn(amount);
    msg(`Tx submitted: ${tx.hash}`,'ok');
    await awaitReceiptSafe(tx); await fetchStatus();
  }

  function loadScript(src){ return new Promise((res,rej)=>{ const s=document.createElement('script'); s.src=src; s.async=true; s.onload=()=>res(); s.onerror=(e)=>rej(e); document.head.appendChild(s); }); }

  async function main(){
    CONFIG = await (await fetch('/config.json')).json();
    loadCacheAndRender();
    [marketAbi, erc20Abi] = await Promise.all([
      loadJSON('/abi/llamalend_market.json'),
      loadJSON('/abi/erc20.json'),
    ]);
    await initProviders();
    await fetchTokenMeta();
    await fetchStatus();
    await checkNetworkStatus();
    $("connectBtn").addEventListener('click', connectWallet);
    $("refreshBtn").addEventListener('click', fetchStatus);
    $("setViewAddressBtn").addEventListener('click', async ()=>{ const v = $("viewAddressInput").value.trim(); viewAddress = v || null; if (viewAddress) LS.set(LS_KEYS.viewAddress, viewAddress); else LS.del(LS_KEYS.viewAddress); updateAddressUI(); await fetchStatus(); });
    $("useConnectedBtn").addEventListener('click', async ()=>{ viewAddress = userAddress; if (viewAddress) LS.set(LS_KEYS.viewAddress, viewAddress); updateAddressUI(); await fetchStatus(); });
    $("approveCollBtn").addEventListener('click', ()=>actionApprove('collateral'));
    $("approveBorrowedBtn").addEventListener('click', ()=>actionApprove('borrowed'));
    $("addCollBtn").addEventListener('click', actionAddCollateral);
    $("borrowMoreBtn").addEventListener('click', actionBorrowMore);
    $("repayBtn").addEventListener('click', actionRepay);
    $("removeCollBtn").addEventListener('click', actionRemoveCollateral);
  }

  main().catch((e)=>{ console.error(e); msg(String(e),'err'); });
})();
