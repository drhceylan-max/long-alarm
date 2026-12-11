/* Alarm ve analiz sayfalarının ortak kodu: pariteler, işlemler, saklama, fiyat ve GitHub okuma */
const CFG = {
  BTCUSDT:{name:'BTC', pct:2, dp:1},
  ETHUSDT:{name:'ETH', pct:3, dp:2},
  XRPUSDT:{name:'XRP', pct:4, dp:4},
  BTWUSDT:{name:'BTW', pct:7, dp:4, short:true},
  ARBUSDT:{name:'ARB', pct:15, dp:5},
  WLDUSDT:{name:'WLD', pct:15, dp:4},
  MTLUSDT:{name:'MTL', pct:15, dp:4},
  SPELLUSDT:{name:'SPELL', pct:15, dp:7}
};
// Giriş değerleri: ekran kaydından çıkarılan long açılışları (tutar USDT)
const BUILTIN = [
  {id:'b7', s:'BTCUSDT', t:'05.12 03:44', e:44526.1, a:489.7871},
  {id:'b1', s:'BTCUSDT', t:'05.12 02:01', e:45867.8, a:486.1986},
  {id:'b2', s:'BTCUSDT', t:'05.12 01:51', e:46049.1, a:488.1204},
  {id:'b3', s:'BTCUSDT', t:'04.12 23:09', e:48407.3, a:488.9137},
  {id:'b4', s:'BTCUSDT', t:'04.12 21:01', e:49595.6, a:486.0368},
  {id:'b5', s:'BTCUSDT', t:'04.12 11:04', e:50401.6, a:488.8955},
  {id:'b6', s:'BTCUSDT', t:'04.12 10:04', e:51290.8, a:487.2626},
  {id:'e1', s:'ETHUSDT', t:'05.12 01:51', e:1408.4,  a:478.856},
  {id:'e2', s:'ETHUSDT', t:'05.12 01:10', e:1508.7,  a:467.697},
  {id:'e3', s:'ETHUSDT', t:'04.12 10:05', e:1552.61, a:465.783},
  {id:'x1', s:'XRPUSDT', t:'05.12 01:51', e:0.7273, a:500.3824},
  {id:'x2', s:'XRPUSDT', t:'05.12 01:42', e:0.7585, a:499.8515},
  {id:'x3', s:'XRPUSDT', t:'04.12 20:44', e:0.7825, a:500.0175},
  {id:'x4', s:'XRPUSDT', t:'04.12 19:43', e:0.8015, a:499.3345},
  {id:'x5', s:'XRPUSDT', t:'04.12 15:07', e:0.8179, a:499.7369},
  {id:'x6', s:'XRPUSDT', t:'04.12 08:30', e:0.8443, a:499.8256},
  // BTWUSDT short işlemleri (kullanıcının verdiği liste; kapanış girişin %7 altı)
  {id:'w1', s:'BTWUSDT', t:'—', e:3.1429, a:314.29},
  {id:'w2', s:'BTWUSDT', t:'—', e:2.9593, a:295.93},
  {id:'w3', s:'BTWUSDT', t:'—', e:2.7359, a:273.59},
  {id:'w4', s:'BTWUSDT', t:'—', e:2.6597, a:265.97},
  {id:'w5', s:'BTWUSDT', t:'—', e:2.4637, a:246.37},
  {id:'w6', s:'BTWUSDT', t:'—', e:2.2139, a:221.39},
  // ARB, WLD, MTL, SPELL long işlemleri (MEXC emir geçmişi ekran görüntülerinden; kapanış girişin %15 üstü)
  {id:'ar1', s:'ARBUSDT', t:'25.11 17:05', e:0.10603, a:99.8802},
  {id:'ar2', s:'ARBUSDT', t:'14.11 21:23', e:0.13294, a:99.9708},
  {id:'ar3', s:'ARBUSDT', t:'14.11 17:35', e:0.13715, a:99.9823},
  {id:'ar4', s:'ARBUSDT', t:'12.11 17:29', e:0.14575, a:99.8387},
  {id:'ar5', s:'ARBUSDT', t:'10.11 13:18', e:0.1655,  a:400.3445},
  {id:'wl1', s:'WLDUSDT', t:'05.12 02:03', e:0.1893, a:99.7611},
  {id:'wl2', s:'WLDUSDT', t:'25.11 17:04', e:0.2244, a:99.6336},
  {id:'wl3', s:'WLDUSDT', t:'14.11 17:34', e:0.2716, a:99.6772},
  {id:'wl4', s:'WLDUSDT', t:'14.11 00:07', e:0.2966, a:199.3152},
  {id:'mt1', s:'MTLUSDT', t:'05.12 02:03', e:0.1631, a:99.8172},
  {id:'mt2', s:'MTLUSDT', t:'14.11 21:22', e:0.2169, a:99.774},
  {id:'mt3', s:'MTLUSDT', t:'14.11 00:08', e:0.2358, a:199.7226},
  {id:'sp1', s:'SPELLUSDT', t:'05.12 02:03', e:0.0000483, a:99.8361},
  {id:'sp2', s:'SPELLUSDT', t:'14.11 21:22', e:0.0000637, a:99.9962},
  {id:'sp3', s:'SPELLUSDT', t:'14.11 00:11', e:0.0000678, a:199.9693}
];
// Yön ve hedef yüzdesi işlem bazındadır; belirtilmemişse paritenin varsayılanı kullanılır.
// Eski sürümdeki sayfalar bu alanları silse bile kaybolmasın diye ikisi kimliğin sonuna da yazılır: "u123-S-12".
const validPct = v => Number.isInteger(v) && v >= 1 && v <= 20;
function sideOf(t){
  const m = /-(L|S)-(\d{1,2})$/.exec(t.id || ''), c = CFG[t.s];
  const d = t.d === 'L' || t.d === 'S' ? t.d : m ? m[1] : c.short ? 'S' : 'L';
  const pct = validPct(t.pct) ? t.pct : m && validPct(+m[2]) ? +m[2] : c.pct;
  return {d, pct};
}
function prep(t){
  const x = sideOf(t); t.d = x.d; t.pct = x.pct; t.short = x.d === 'S'; t.g = t.s + '_' + x.d;
  t.target = t.e * (1 + (t.short ? -1 : 1) * t.pct / 100); t.hit = false; t.closed = false; return t;
}
const gLabel = (s, d) => CFG[s].name + (d === 'S' ? ' short' : ' long');
// Gösterilecek gruplar: her paritenin varsayılan yönü her zaman, ters yön yalnızca işlemi varsa
function groupsOf(trades){
  const out = [];
  for (const s in CFG){
    const def = CFG[s].short ? 'S' : 'L', other = def === 'S' ? 'L' : 'S';
    out.push({key:s + '_' + def, s, d:def});
    if (trades.some(t => t.s === s && t.d === other)) out.push({key:s + '_' + other, s, d:other});
  }
  return out;
}

const LS = {
  get(k,d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch(e){ return d; } },
  set(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; } },
  del(k){ try { localStorage.removeItem(k); } catch(e){} }
};
const RKEY = 'longAlarmRemote_v1', CKEY = 'longAlarmCustom_v1', OKEY = 'longAlarmOv_v1', DKEY = 'longAlarmDel_v1', TKEY = 'longAlarmToken_v1';
const okTrade = t => t && typeof t.id === 'string' && /^[\w-]{1,40}$/.test(t.id) && CFG[t.s] && t.e > 0 && t.a > 0;
function norm(o){
  o = o || {};
  return { v:1,
    custom:(Array.isArray(o.custom) ? o.custom : []).filter(okTrade).map(x => { const y = sideOf(x); return {id:x.id, s:x.s, t:String(x.t || '').slice(0,20), e:x.e, a:x.a, d:y.d, pct:y.pct}; }),
    closed:(Array.isArray(o.closed) ? o.closed : []).filter(x => typeof x === 'string') };
}
let token = LS.get(TKEY, ''); if (typeof token !== 'string') token = '';
function closedMap(list){
  const m = new Map();
  for (const x of list){ const i = x.indexOf('@'); if (i < 0) m.set(x, null); else { const p = parseFloat(x.slice(i + 1)); m.set(x.slice(0, i), p > 0 ? p : null); } }
  return m;
}
const closedEntry = (id, v) => typeof v === 'number' && v > 0 ? id + '@' + v : id;
const isClosedOf = (x, id) => x === id || x.startsWith(id + '@');
// Kapanan bir işlemin kârı: kapanış fiyatı kayıtlıysa ona göre, değilse hedeften kapandığı varsayılır
const closePrice = t => t.cp != null ? t.cp : t.target;
const bookedOf = t => t.cp != null ? t.a * (t.short ? 1 - t.cp / t.e : t.cp / t.e - 1) : t.a * t.pct / 100;
// Depodaki liste + bu cihazda bekleyen değişiklikler → gösterilecek işlem listesi
function mergeTrades(remote, localCustom, ov, pendingDel){
  const seen = new Set(BUILTIN.map(t => t.id)), list = BUILTIN.map(t => Object.assign({}, t));
  for (const t of remote.custom.concat(localCustom)){
    if (!okTrade(t) || seen.has(t.id) || pendingDel.includes(t.id)) continue;
    seen.add(t.id); list.push({id:t.id, s:t.s, t:t.t, e:t.e, a:t.a, d:t.d, pct:t.pct, custom:true});
  }
  // Kapananlar listesinde "kimlik" hedeften kapanmış, "kimlik@fiyat" o fiyattan kapanmış demektir.
  // Bu cihazda bekleyen seçimlerde (ov) true = hedeften, sayı = o fiyattan, false = açık.
  const rc = closedMap(remote.closed);
  return list.map(prep).map(t => {
    const v = (t.id in ov) ? ov[t.id] : rc.has(t.id) ? (rc.get(t.id) == null ? true : rc.get(t.id)) : false;
    t.closed = !!v; t.cp = typeof v === 'number' && v > 0 ? v : null; return t;
  });
}
const esc = v => String(v).replace(/[&<>"']/g, ch => '&#' + ch.charCodeAt(0) + ';');

const fmt = (v,dp) => v.toLocaleString('tr-TR',{minimumFractionDigits:dp,maximumFractionDigits:dp});
const $ = id => document.getElementById(id);
const prices = {};

/* ---------- fiyat çekme ----------
   Her parite için sırayla denenir: MEXC vadeli (işlemlerin açıldığı borsa) → Binance vadeli → Binance spot.
   Çalışan kaynak parite başına hatırlanır; daha üst sıradaki kaynak dakikada bir yeniden denenir. */
async function getJson(url){
  const ctl = new AbortController(); const to = setTimeout(()=>ctl.abort(), 4000);
  try { const r = await fetch(url,{signal:ctl.signal,cache:'no-store'}); if(!r.ok) throw new Error(r.status); return await r.json(); }
  finally { clearTimeout(to); }
}
const SOURCES = [
  {name:'MEXC', get: async s => { const j = await getJson('https://contract.mexc.com/api/v1/contract/ticker?symbol=' + s.replace(/USDT$/, '_USDT')); return j && j.data ? j.data.lastPrice : NaN; }},
  {name:'Binance Vadeli', get: async s => (await getJson('https://fapi.binance.com/fapi/v1/ticker/price?symbol=' + s)).price},
  {name:'Binance Spot', get: async s => (await getJson('https://data-api.binance.vision/api/v3/ticker/price?symbol=' + s)).price}
];
const T0 = Date.now();
const feed = {};   // parite → {idx: çalışan kaynak, ok: son başarılı zaman, retry: üst kaynakların yeniden deneneceği zaman}
for (const s in CFG) feed[s] = {idx:-1, ok:0, retry:0};
async function fetchOne(s){
  const f = feed[s], now = Date.now();
  const order = SOURCES.map((_, i) => i);
  if (f.idx > 0 && now < f.retry){ order.splice(order.indexOf(f.idx), 1); order.unshift(f.idx); }   // çalışan kaynağı öne al
  for (const i of order){
    try {
      const v = parseFloat(await SOURCES[i].get(s));
      if (!(v > 0)) throw new Error('fiyat yok');
      prices[s] = v; f.ok = Date.now();
      if (i !== f.idx || (i > 0 && now >= f.retry)) f.retry = now + 60000;
      f.idx = i; return;
    } catch(e){}
  }
}
const fresh = s => Date.now() - feed[s].ok < 10000;

/* ---------- GitHub'daki işlem listesi (data dalı, data.json) ---------- */
const GH = 'https://api.github.com/repos/drhceylan-max/long-alarm/contents/data.json', BRANCH = 'data';
const ghHdr = () => { const h = {'Accept':'application/vnd.github+json'}; if (token) h.Authorization = 'Bearer ' + token; return h; };
const b64d = str => new TextDecoder().decode(Uint8Array.from(atob(str.replace(/\s/g,'')), ch => ch.charCodeAt(0)));
const b64e = str => { let bin = ''; new TextEncoder().encode(str).forEach(x => bin += String.fromCharCode(x)); return btoa(bin); };
// Hata nesnesi: hangi istek, HTTP durumu ve GitHub okuma sınırına takıldıysa sınırın açılacağı an
const httpErr = (what, r) => {
  const left = r.headers.get('x-ratelimit-remaining'), reset = +r.headers.get('x-ratelimit-reset');
  const limited = (r.status === 403 || r.status === 429) && left === '0';
  return Object.assign(new Error(what), {status:r.status, limited, resetAt:limited && reset ? reset * 1000 : 0});
};
// Liste değişmediyse GitHub 304 döner; son okunan içerik yeniden kullanılır
let ghEtag = '', ghLast = null, ghReadAt = 0;
async function ghGet(){
  const h = ghHdr(); if (ghEtag && ghLast) h['If-None-Match'] = ghEtag;
  const r = await fetch(GH + '?ref=' + BRANCH, {headers:h, cache:'no-store'});
  if (r.status === 304 && ghLast){ ghReadAt = Date.now(); return {state:norm(JSON.parse(JSON.stringify(ghLast.state))), sha:ghLast.sha}; }
  if (r.status === 404){ ghReadAt = Date.now(); return {state:norm(null), sha:null}; }
  if (!r.ok) throw httpErr('get', r);
  const j = await r.json();
  ghEtag = r.headers.get('etag') || ''; ghLast = {state:norm(JSON.parse(b64d(j.content))), sha:j.sha}; ghReadAt = Date.now();
  return {state:norm(JSON.parse(JSON.stringify(ghLast.state))), sha:j.sha};
}
const hhmm = ms => new Date(ms).toLocaleTimeString('tr-TR', {hour:'2-digit', minute:'2-digit'});
