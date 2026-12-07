
import DATA from './data.json';
import { supabase, hasCloud } from './cloud.js';
import { sfx } from './sfx.js';
const SURAHS = DATA.surahs, TAJ = DATA.tajwid;
const RULES = {
  izhar:{name:'Izhar',short:'dibaca jelas',color:'#1F6FD1',why:'bertemu huruf halqi (ء ه ع ح غ خ), jadi dibaca jelas tanpa dengung.'},
  idgham:{name:'Idgham',short:'dilebur ke huruf berikutnya',color:'#0F7A53',why:'bertemu salah satu huruf ي ن م و (dilebur dengan dengung) atau ل ر (dilebur tanpa dengung).'},
  iqlab:{name:'Iqlab',short:'nun berubah jadi mim',color:'#B4490B',why:'bertemu huruf ب, jadi bunyi nun berubah menjadi mim dan dibaca dengung.'},
  ikhfa:{name:'Ikhfa',short:'dibaca samar, berdengung',color:'#B0264F',why:'bertemu salah satu dari 15 huruf ikhfa, jadi dibaca samar dengan dengung.'}
};
const MODES = {
  hafalan:{name:'Hafalan',color:'#0F7A53',dark:'#0A5A3D'},
  tajwid:{name:'Tajwid',color:'#1F6FD1',dark:'#17529B'},
  arti:{name:'Arti',color:'#B4490B',dark:'#853507'}
};
const COLORS = [['#FFD6E0','#A8204A'],['#CFE3FF','#1F5FB8'],['#DDF3E7','#0A5A3D'],['#FFE9B8','#8A5A00'],['#EEE8FB','#5B37B0'],['#FDE1CF','#9A3B06']];
const POS = [[26,388],[68,316],[32,246],[70,174],[30,106],[70,46]];
// Setiap medan = 6 surat berurutan di SURAHS. Medan terbuka begitu surat pertamanya terbuka.
const MEDAN = [
  {name:'Badar', juz:'Juz 30', from:0, color:'#B4490B'},
  {name:'Uhud', juz:'Juz 30', from:6, color:'#8A3B12'},
  {name:'Khandaq', juz:'Juz 30', from:12, color:'#5C4A2E'}
];
const NEXT_MEDAN = 'Khaibar';
const MAPBG = ['#FCEBC8', '#F6E4D2', '#EFE8D8'];
const medanOf = i => { let m = 0; MEDAN.forEach((x, j) => { if (i >= x.from) m = j; }); return m; };
const medanIdx = m => SURAHS.map((_, i) => i).filter(i => medanOf(i) === m);
// Rekaman Metode Ummi; potongan per ayat (detik) dari jeda antar-ayat, sesudah basmalah
const AUDIO = {
  1:{f:'audio/001-al-fatihah.mp3', seg:[[0.63,5.89],[6.42,11.87],[12.31,15.66],[16.12,19.25],[19.62,24.98],[25.41,29.39],[29.80,41.92]]},
  98:{f:'audio/098-al-bayyinah.mp3', seg:[[9.41,29.25],[30.09,38.30],[39.29,43.64],[44.42,57.95],[59.03,84.44],[85.42,111.26],[111.94,124.14],[124.92,160.20]]},
  99:{f:'audio/099-az-zalzalah.mp3', seg:[[8.68,14.56],[15.45,20.81],[21.74,27.13],[27.91,34.12],[34.90,40.04],[40.87,50.96],[52.08,59.66],[60.83,69.68]]},
  100:{f:'audio/100-al-adiyat.mp3', seg:[[8.82,12.81],[13.77,17.54],[18.43,22.28],[23.02,26.85],[27.61,31.44],[32.13,40.11],[40.89,47.57],[48.60,55.46],[56.36,64.07],[65.09,70.64],[71.18,80.06]]},
  101:{f:'audio/101-al-qariah.mp3', seg:[[9.07,11.42],[12.07,14.61],[15.24,20.84],[21.52,30.23],[31.26,39.23],[40.25,46.43],[47.29,51.78],[52.71,58.42],[59.26,63.22],[64.11,69.07],[69.74,72.62]]},
  102:{f:'audio/102-at-takatsur.mp3', seg:[[9.33,12.77],[13.97,18.07],[19.13,24.18],[25.09,31.60],[32.50,39.29],[40.48,45.92],[46.98,54.49],[55.59,64.89]]},
  103:{f:'audio/103-al-asr.mp3', seg:[[8.86,10.40],[11.38,16.59],[17.49,34.28]]},
  104:{f:'audio/104-al-humazah.mp3', seg:[[9.38,14.40],[15.45,21.07],[21.73,28.31],[28.90,35.03],[35.69,40.72],[41.51,45.34],[46.13,51.15],[51.75,57.33],[57.96,62.38]]},
  105:{f:'audio/105-al-fil.mp3', seg:[[9.32,17.57],[18.70,26.03],[27.05,34.01],[35.17,44.67],[45.70,52.64]]},
  106:{f:'audio/106-quraisy.mp3', seg:[[8.87,13.21],[14.22,22.25],[23.40,29.66],[30.72,43.54]]},
  107:{f:'audio/107-al-maun.mp3', seg:[[9.43,16.10],[17.28,23.66],[24.85,31.82],[33.00,38.20],[39.35,47.27],[48.36,55.02],[55.84,61.58]]},
  108:{f:'audio/108-al-kautsar.mp3', seg:[[9.47,15.68],[16.68,20.53],[21.39,26.08]]},
  109:{f:'audio/109-al-kafirun.mp3', seg:[[9.25,15.64],[16.82,23.44],[24.41,32.42],[33.24,39.65],[40.41,48.08],[48.76,54.18]]},
  110:{f:'audio/110-an-nasr.mp3', seg:[[9.52,15.59],[16.67,26.07],[27.06,38.75]]},
  111:{f:'audio/111-al-lahab.mp3', seg:[[9.54,16.11],[17.33,23.89],[24.68,29.68],[30.81,36.27],[37.12,42.68]]},
  112:{f:'audio/112-al-ikhlas.mp3', seg:[[8.95,12.51],[13.30,16.22],[16.83,20.62],[21.13,26.17]]},
  113:{f:'audio/113-al-falaq.mp3', seg:[[9.22,13.44],[13.96,17.77],[18.23,23.98],[24.37,31.25],[31.60,37.34]]},
  114:{f:'audio/114-an-nas.mp3', seg:[[9.14,15.08],[16.39,20.79],[21.88,26.28],[27.22,34.23],[35.13,42.89],[43.85,49.66]]}
};
const player = {cache:{}, a:null, key:'', stopAt:Infinity, msg:''};
function stopAudio(){ if (player.a) player.a.pause(); player.a = null; player.key = ''; }
function audioFor(sid){
  if (player.cache[sid]) return player.cache[sid];
  const a = new Audio(AUDIO[sid].f); a.preload = 'auto';
  a.addEventListener('timeupdate', () => { if (player.a === a && a.currentTime >= player.stopAt) { stopAudio(); render(true); } });
  a.addEventListener('ended', () => { if (player.a === a) { stopAudio(); render(true); } });
  a.addEventListener('error', () => { if (player.a === a) { stopAudio(); player.msg = 'Audio belum bisa diputar. Coba lagi sebentar.'; render(true); } });
  return player.cache[sid] = a;
}
function listen(sid, vi){
  const A = AUDIO[sid]; if (!A) return;
  const key = sid + ':' + vi;
  if (player.key === key) { stopAudio(); return render(true); }
  stopAudio(); player.msg = '';
  const a = audioFor(sid);
  const [st, en] = vi === 'all' ? [0, Infinity] : A.seg[+vi];
  player.a = a; player.key = key; player.stopAt = en === Infinity ? Infinity : en + 0.3;
  const from = Math.max(0, st - 0.15);
  if (a.readyState >= 1) a.currentTime = from; else a.addEventListener('loadedmetadata', () => { a.currentTime = from; }, {once:true});
  const pr = a.play(); if (pr && pr.catch) pr.catch(() => { if (player.a === a) { stopAudio(); player.msg = 'Ketuk sekali lagi untuk memutar audio.'; render(true); } });
  render(true);
}
const listenBtn = (sid, vi, label, color) => AUDIO[sid] ? `<button class="listen" data-act="listen" data-s="${sid}" data-vi="${vi}" style="color:${color}">${player.key === sid+':'+vi ? `<svg aria-hidden="true"><use href="#stop"/></svg>Berhenti` : `<svg aria-hidden="true"><use href="#spk"/></svg>${label}`}</button>` : '';
const audioMsg = () => player.msg ? `<div class="mut" style="font-size:13px;font-weight:700;text-align:center">${esc(player.msg)}</div>` : '';
const app = document.getElementById('app');
const LSKEY = 'laskar-badar-save-v1';

let S = null, store = {mode:'loading', ref:null, saving:false, again:false, status:''};
let view = 'loading', kidId = null, sel = null, play = null, result = null;
let parent = {ok:false, buf:'', stage:'enter', first:'', tab:null, confirmDel:false, msg:''};
let addForm = {name:'', color:0, err:''};
let auth = {tab:'masuk', email:'', msg:'', busy:false, ok:''};
let setor = null, SetorMod = null;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad2 = n => String(n).padStart(2,'0');
const dayKey = d => d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const today = () => dayKey(new Date());
const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const icon = (id, cls='') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const jamal = (size) => `<svg width="${size}" height="${size}" viewBox="0 0 120 120" role="img" aria-label="Jamal si unta"><use href="#jamal"/></svg>`;

function blank(){ return {v:1, pin:'', limit:30, kids:[]}; }
const kid = () => S && S.kids.find(k => k.id === kidId);
const setorDone = (k, s) => Object.values(((k.setor||{})[s.id])||{}).filter(x => x >= 3).length;
const sStars = (k, sid) => { const p = (k.p||{})[sid] || {}; return (p.hafalan||0)+(p.tajwid||0)+(p.arti||0); };
const totalStars = k => SURAHS.reduce((t,s) => t + sStars(k, s.id), 0);
const unlocked = (k, i) => i === 0 || sStars(k, SURAHS[i-1].id) >= 3;
const hasBadge = (k, sid) => { const p=(k.p||{})[sid]||{}; return p.hafalan>0 && p.tajwid>0 && p.arti>0; };
const minutesToday = k => ((k.days||{})[today()]||0);
const overLimit = k => S.limit > 0 && minutesToday(k) >= S.limit;

/* ---------- simpan ---------- */
function setStatus(t){ store.status = t; const el = document.getElementById('savest'); if (el) el.textContent = t; }
async function save(){
  if (!S) return;
  S.updated = Date.now();
  if (store.mode !== 'cloud') {
    try { localStorage.setItem(LSKEY, JSON.stringify(S)); setStatus('Tersimpan di perangkat ini'); } catch(e) { setStatus('Progres belum bisa disimpan di perangkat ini'); }
    return;
  }
  if (store.saving) { store.again = true; return; }
  store.saving = true; setStatus('Menyimpan…');
  const put = () => supabase.from('families').upsert({ user_id: store.uid, data: S, updated_at: new Date().toISOString() });
  let { error } = await put();
  if (error) { await new Promise(r => setTimeout(r, 1500)); ({ error } = await put()); }
  setStatus(error ? 'Belum tersimpan, akan dicoba lagi' : 'Progres tersimpan di akun');
  store.saving = false;
  if (error) { clearTimeout(store.retry); store.retry = setTimeout(save, 20000); }
  if (store.again) { store.again = false; save(); }
}
function loadLocal(){ try { const t = localStorage.getItem(LSKEY); return t ? JSON.parse(t) : null; } catch(e){ return null; } }
function valid(x){ return x && typeof x === 'object' && Array.isArray(x.kids); }

function startLocal(){
  store.mode = 'local';
  const l = loadLocal(); S = valid(l) ? l : blank();
  store.status = 'Mode perangkat: progres disimpan di browser ini saja';
  view = 'profiles'; render();
}
async function startCloud(user){
  if (store.loadingUid === user.id || (store.mode === 'cloud' && store.uid === user.id && S)) return;
  store.loadingUid = user.id;
  try { await loadCloud(user); } finally { store.loadingUid = null; }
}
async function loadCloud(user){
  store.mode = 'cloud'; store.uid = user.id; store.email = user.email || '';
  view = 'loading'; render();
  const { data, error } = await supabase.from('families').select('data').eq('user_id', user.id).maybeSingle();
  if (error) { store.mode = 'none'; store.uid = null; auth.msg = 'Gagal memuat progres: ' + error.message; view = 'login'; return render(); }
  let fresh = false;
  if (valid(data && data.data)) S = data.data;
  else {
    // Akun baru: bawa progres "mode perangkat" kalau ada.
    const l = loadLocal(); S = valid(l) && l.kids.length ? l : blank(); fresh = true;
  }
  store.status = 'Progres tersimpan di akun ' + store.email;
  view = 'profiles'; render();
  if (fresh) save();
}
async function boot(){
  render();
  if (!hasCloud) return startLocal();
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') { auth = {tab:'baru', email:'', msg:'', busy:false, ok:''}; view = 'login'; render(); }
    else if (event === 'SIGNED_IN' && session && view === 'login' && auth.tab !== 'baru') startCloud(session.user);
  });
  const { data } = await supabase.auth.getSession();
  if (data && data.session && auth.tab !== 'baru') await startCloud(data.session.user);
  else if (auth.tab !== 'baru') { view = 'login'; render(); }
}

/* ---------- tampilan ---------- */
function render(keep){
  sfx.setEnabled(!S || S.sfx !== false);
  const y = window.scrollY;
  const f = V[view] || V.profiles;
  app.innerHTML = f();
  if (keep) { window.scrollTo(0, y); return; }
  const focus = app.querySelector('[data-autofocus]'); if (focus) focus.focus({preventScroll:true});
  window.scrollTo(0, 0);
}
const saveLine = () => `<div class="save" id="savest">${esc(store.status)}</div>`;

const V = {};
V.loading = () => `<div class="wrap center" style="justify-content:center">${jamal(150)}<h1 style="font-size:34px;color:var(--g)">Laskar Badar</h1><p class="mut" style="margin:0;font-weight:700">Menyiapkan perjalanan…</p></div>`;

V.login = () => {
  const t = auth.tab;
  const title = t === 'daftar' ? 'Buat akun orang tua' : t === 'lupa' ? 'Atur ulang kata sandi' : t === 'baru' ? 'Kata sandi baru' : 'Masuk akun orang tua';
  const tabs = (t === 'masuk' || t === 'daftar') ? `<div class="tabs" style="background:var(--card)">${[['masuk','Masuk'],['daftar','Daftar']].map(([id,l]) => `<button type="button" data-act="authTab" data-t="${id}" aria-pressed="${t===id}" style="color:${t===id?'#fff':'var(--ink)'};background:${t===id?'var(--g)':'transparent'}">${l}</button>`).join('')}</div>` : '';
  const pass = t !== 'lupa' ? `<label class="field">Kata sandi<input id="apass" type="password" minlength="6" autocomplete="${t==='masuk'?'current-password':'new-password'}" required></label>` : '';
  const mail = t !== 'baru' ? `<label class="field">Email<input id="aemail" type="email" autocomplete="email" required value="${esc(auth.email)}" data-autofocus></label>` : '';
  const btn = t === 'daftar' ? 'Buat akun' : t === 'lupa' ? 'Kirim tautan' : t === 'baru' ? 'Simpan kata sandi' : 'Masuk';
  return `<div class="wrap center" style="padding-top:22px">
    <div class="bl" style="font-size:22px;letter-spacing:2px;color:var(--o)">LASKAR BADAR</div>
    ${jamal(110)}
    <h1 style="font-size:28px">${title}</h1>
    <p class="mut" style="margin:0;font-weight:700;font-size:14px">Akun dipakai orang tua untuk menyimpan progres semua anak.</p>
  </div>
  <form class="wrap" data-form="login" style="padding-top:0">
    ${tabs}${mail}${pass}
    ${auth.msg ? `<div class="banner">${esc(auth.msg)}</div>` : ''}
    ${auth.ok ? `<div class="banner" style="background:var(--soft)">${esc(auth.ok)}</div>` : ''}
    <button class="btn" type="submit" ${auth.busy?'disabled':''}>${auth.busy ? 'Tunggu sebentar…' : btn}</button>
    ${t === 'masuk' ? `<button type="button" class="parentbtn" style="border-color:var(--line);color:var(--mut)" data-act="authTab" data-t="lupa">Lupa kata sandi?</button>` : ''}
    ${t === 'lupa' ? `<button type="button" class="parentbtn" style="border-color:var(--line);color:var(--mut)" data-act="authTab" data-t="masuk">Kembali ke Masuk</button>` : ''}
    <div style="flex:1"></div>
    <button type="button" class="parentbtn" style="border-color:var(--line);color:var(--mut)" data-act="localMode">Coba tanpa akun (progres di perangkat ini saja)</button>
  </form>`;
};
async function submitLogin(){
  const email = (document.getElementById('aemail')?.value || '').trim();
  const pass = document.getElementById('apass')?.value || '';
  auth.email = email; auth.msg = ''; auth.ok = ''; auth.busy = true; render();
  let res;
  try {
    if (auth.tab === 'masuk') res = await supabase.auth.signInWithPassword({ email, password: pass });
    else if (auth.tab === 'daftar') res = await supabase.auth.signUp({ email, password: pass, options: { emailRedirectTo: location.origin } });
    else if (auth.tab === 'lupa') res = await supabase.auth.resetPasswordForEmail(email, { redirectTo: location.origin });
    else res = await supabase.auth.updateUser({ password: pass });
  } catch (e) { res = { error: e }; }
  auth.busy = false;
  if (res.error) { auth.msg = pesanAuth(res.error); return render(); }
  if (auth.tab === 'daftar' && !res.data.session) { auth.ok = 'Akun dibuat. Buka email dari Supabase untuk konfirmasi, lalu masuk di sini.'; auth.tab = 'masuk'; return render(); }
  if (auth.tab === 'lupa') { auth.ok = 'Tautan atur ulang sudah dikirim ke email.'; return render(); }
  const user = res.data.user || (res.data.session && res.data.session.user);
  auth.tab = 'masuk';
  if (user) startCloud(user); else render();
}
function pesanAuth(e){
  const m = String(e && e.message || e || '');
  if (/invalid login/i.test(m)) return 'Email atau kata sandi salah.';
  if (/not confirmed/i.test(m)) return 'Email belum dikonfirmasi. Cek kotak masuk email.';
  if (/already registered|already been registered/i.test(m)) return 'Email ini sudah terdaftar. Silakan masuk.';
  if (/at least 6|password should be/i.test(m)) return 'Kata sandi minimal 6 karakter.';
  if (/failed to fetch|network|load failed/i.test(m)) return 'Tidak tersambung ke server. Cek internet, lalu coba lagi.';
  if (/rate limit/i.test(m)) return 'Terlalu banyak percobaan. Tunggu beberapa menit.';
  return 'Belum berhasil: ' + m;
}

V.profiles = () => {
  const ks = S.kids.map(k => {
    const c = COLORS[k.c] || COLORS[0];
    const nx = SURAHS.find((s,i) => unlocked(k,i) && sStars(k,s.id) < 9) || SURAHS[SURAHS.length-1];
    return `<button class="kid" data-act="pickKid" data-id="${esc(k.id)}"><span class="av" style="background:${c[0]};color:${c[1]};width:72px;height:72px;font-size:36px">${esc(k.name.trim().charAt(0).toUpperCase())}</span><b>${esc(k.name)}</b><span class="chip" style="background:var(--app)">${icon('star')}<span>${totalStars(k)} bintang</span></span><span style="font-size:13px;font-weight:800;color:var(--g)">Lanjut: ${esc(nx.name)}</span></button>`;
  }).join('');
  return `<div class="wrap center" style="padding-top:22px">
    <div class="bl" style="font-size:22px;letter-spacing:2px;color:var(--o)">LASKAR BADAR</div>
    ${jamal(130)}
    <h1 style="font-size:32px;color:var(--g)">Assalamu'alaikum!</h1>
    <p class="mut" style="margin:0;font-weight:700;font-size:18px">${S.kids.length ? 'Siapa yang mau belajar hari ini?' : 'Ayo buat profil laskar pertamamu.'}</p>
    <div class="kids" style="width:100%;margin-top:6px">${ks}<button class="kid add" data-act="goAdd"><span style="font-size:30px;line-height:1">+</span>Tambah profil</button></div>
    <div style="flex:1"></div>
    <button class="parentbtn" style="width:100%" data-act="goParent"><svg width="22" height="22" aria-hidden="true"><use href="#lock"/></svg>Area Orang Tua</button>
  </div>${saveLine()}`;
};

V.add = () => `<div class="top"><button class="iconbtn" data-act="goProfiles" aria-label="Kembali">${icon('x')}</button><h1 style="font-size:26px">Profil baru</h1></div>
  <form class="wrap" data-form="add">
    <div class="center">${jamal(110)}</div>
    <label class="field">Nama panggilan<input id="kname" maxlength="16" autocomplete="off" value="${esc(addForm.name)}" data-autofocus></label>
    <div class="field">Warna avatar<div class="sw">${COLORS.map((c,i)=>`<button type="button" data-act="pickColor" data-i="${i}" aria-pressed="${addForm.color===i}" aria-label="Warna ${i+1}" style="background:${c[0]}"></button>`).join('')}</div></div>
    ${addForm.err ? `<div class="banner">${esc(addForm.err)}</div>` : ''}
    <div style="flex:1"></div>
    <button class="btn" type="submit">Simpan profil</button>
  </form>`;

function mapSvg(m){
  const pts = POS.map(p => p[0]+','+p[1]).join(' ');
  const land = m === 2
    ? '<ellipse cx="80" cy="380" rx="60" ry="80" fill="#E3D8BF"/><ellipse cx="15" cy="130" rx="55" ry="90" fill="#E3D8BF"/><path d="M-5 262 L20 250 L45 266 L70 250 L95 264 L105 258 L105 284 L95 290 L70 276 L45 292 L20 276 L-5 288Z" fill="#9C7B52"/><path d="M-5 268 L20 256 L45 272 L70 256 L95 270 L105 264" fill="none" stroke="#7A5C38" stroke-width="2" vector-effect="non-scaling-stroke"/>'
    : m === 1
    ? '<path d="M-10 170 L30 40 L70 150 L110 60 L110 0 L-10 0Z" fill="#D9A77E"/><path d="M-10 170 L30 40 L45 90 L20 170Z" fill="#C98F63"/><ellipse cx="20" cy="360" rx="60" ry="80" fill="#EBCFAE"/><ellipse cx="88" cy="250" rx="50" ry="70" fill="#EBCFAE"/>'
    : '<ellipse cx="15" cy="330" rx="60" ry="90" fill="#F6D9A0"/><ellipse cx="85" cy="210" rx="55" ry="80" fill="#F6D9A0"/><ellipse cx="35" cy="110" rx="50" ry="60" fill="#F2CF8F"/>';
  return `<svg class="bgm" viewBox="0 0 100 462" preserveAspectRatio="none" aria-hidden="true">${land}<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 11" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
V.map = () => {
  const k = kid(); const c = COLORS[k.c] || COLORS[0];
  if (sel == null) { const i = SURAHS.findIndex((s,i) => unlocked(k,i) && sStars(k,s.id) < 9); sel = i < 0 ? SURAHS.length-1 : i; }
  const mi = medanOf(sel), M = MEDAN[mi];
  const nodes = medanIdx(mi).map((i, n) => { const s = SURAHS[i];
    const [x,y] = POS[n]; const un = unlocked(k,i), done = hasBadge(k,s.id), on = sel === i;
    const size = on ? 84 : 62;
    const bg = !un ? '#E3E9EE' : done ? '#0F7A53' : on ? '#FFC531' : '#FFFFFF';
    const ic = !un ? `<svg style="color:#6B7884;width:22px;height:22px" aria-hidden="true"><use href="#lock"/></svg>` : done ? `<svg style="color:#fff" aria-hidden="true"><use href="#check"/></svg>` : `<span class="bl" style="font-size:${on?28:22}px;color:#1D2B36">${sStars(k,s.id)}<span style="font-size:13px">/9</span></span>`;
    const ring = on ? 'box-shadow:0 0 0 8px rgba(255,197,49,.4);' : '';
    return `<button class="node" data-act="sel" data-i="${i}" ${un?'':'disabled'} aria-label="${esc(s.name)}${un?'':' (terkunci)'}" style="left:${x}%;top:${y}px;width:${size}px;height:${size}px;background:${bg};${ring}">${ic}</button><span class="nlabel" style="left:${x}%;top:${y+size/2+4}px">${esc(s.name)}</span>`;
  }).join('');
  const s = SURAHS[sel]; const p = (k.p||{})[s.id] || {}; const lim = overLimit(k);
  const modes = Object.keys(MODES).map(m => `<button class="mode" data-act="start" data-m="${m}" ${lim?'disabled':''} style="background:${MODES[m].color};box-shadow:0 5px 0 ${MODES[m].dark};${lim?'opacity:.45':''}">${MODES[m].name}<span class="st">${[1,2,3].map(n=>`<svg style="fill:${(p[m]||0)>=n?'#FFC531':'rgba(255,255,255,.35)'}" aria-hidden="true"><use href="#star"/></svg>`).join('')}</span></button>`).join('');
  const needNext = sel < SURAHS.length-1 && !unlocked(k, sel+1);
  return `<div class="top"><button class="av" data-act="goProfiles" aria-label="Ganti profil" style="background:${c[0]};color:${c[1]}">${esc(k.name.trim().charAt(0).toUpperCase())}</button>
    <h1 style="flex:1;font-size:22px">Halo, ${esc(k.name)}!</h1>
    <span class="chip" title="Bintang">${icon('star')}<span style="color:inherit">${totalStars(k)}</span></span>
    <span class="chip"><svg style="fill:#F07B2B" aria-hidden="true"><use href="#flame"/></svg>${k.streak||0} hari</span></div>
  <div class="wrap">
    <div class="mtabs" role="tablist">${MEDAN.map((x, j) => { const open = unlocked(k, x.from); return `<button role="tab" data-act="medan" data-m="${j}" aria-selected="${j===mi}" ${open?'':'disabled'}>${open ? '' : '<svg width="14" height="14" aria-hidden="true"><use href="#lock"/></svg>'}${x.name}</button>`; }).join('')}<button role="tab" disabled><svg width="14" height="14" aria-hidden="true"><use href="#lock"/></svg>${NEXT_MEDAN}</button></div>
    <div class="map" style="background:${MAPBG[mi] || MAPBG[0]}">${mapSvg(mi)}<span class="medan" style="color:${M.color}">Medan ${M.name} · ${M.juz}</span>${nodes}${(() => { const nx = MEDAN[mi+1]; if (!nx) return `<span class="next"><svg width="14" height="14" aria-hidden="true"><use href="#lock"/></svg>Berikutnya: ${NEXT_MEDAN} (segera)</span>`; return unlocked(k, nx.from) ? `<button class="next" data-act="medan" data-m="${mi+1}" style="border:0;color:${MEDAN[mi+1].color}">Ke Medan ${nx.name} ›</button>` : `<span class="next"><svg width="14" height="14" aria-hidden="true"><use href="#lock"/></svg>Berikutnya: ${nx.name}</span>`; })()}</div>
    ${lim ? `<div class="banner">${jamal(44)}<span>Waktu bermain hari ini sudah ${S.limit} menit. Istirahat dulu, besok lanjut lagi ya!</span></div>` : ''}
    <div class="card" style="display:flex;flex-direction:column;gap:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div><h2 style="font-size:24px">${esc(s.name)}</h2><div class="mut" style="font-size:13px;font-weight:700">${s.v.length} ayat · pilih permainan</div></div><div class="ar" style="font-size:30px;color:var(--g)">${esc(s.ar)}</div></div>
      ${listenBtn(s.id, 'all', 'Dengarkan surat ' + s.name, 'var(--g)')}${audioMsg()}
      <div class="modes">${modes}</div>
      <button class="setorbtn" data-act="setorGo" ${lim?'disabled':''}><svg aria-hidden="true"><use href="#mic"/></svg><span>Setor Hafalan <small>uji coba</small></span><span class="st">${setorDone(k,s)}/${s.v.length} ayat</span></button>
      ${needNext ? `<div class="mut" style="font-size:13px;font-weight:700;text-align:center">Kumpulkan 3 bintang di surat ini untuk membuka ${medanOf(sel+1) !== mi ? 'Medan ' + MEDAN[medanOf(sel+1)].name : esc(SURAHS[sel+1].name)}.</div>` : ''}
    </div>
  </div>${saveLine()}
  <nav class="nav"><button aria-current="page">Peta</button><button data-act="goBadges">Lencana</button><button data-act="goProfiles">Ganti profil</button></nav>`;
};

V.badges = () => {
  const k = kid();
  const medals = MEDAN.map((M, j) => { const all = medanIdx(j).every(i => hasBadge(k, SURAHS[i].id));
    return `<div class="badge" style="${all?'':'border-color:var(--line)'}"><svg width="60" height="60" aria-hidden="true" style="${all?'':'filter:grayscale(1);opacity:.35'}"><use href="#medal"/></svg><div><div class="kicker" style="color:var(--o)">LENCANA MEDAN</div><div class="bl" style="font-size:21px">Pejuang ${M.name}</div><div class="mut" style="font-size:13px;font-weight:700">${all?'MasyaAllah, Medan ' + M.name + ' selesai!':'Raih keenam lencana surat di Medan ' + M.name}</div></div></div>`; }).join('');
  const list = SURAHS.map(s => { const on = hasBadge(k,s.id); return `<div class="bdg ${on?'':'lock'}"><svg width="54" height="54" aria-hidden="true"><use href="#medal"/></svg><b>Laskar ${esc(s.name)}</b>${on?'Diraih':'Selesaikan 3 mode'}</div>`; }).join('');
  const streak = [[3,'Rajin 3 Hari'],[7,'Rajin 7 Hari']].map(([n,t]) => { const on=(k.best||0)>=n; return `<div class="bdg ${on?'':'lock'}"><svg width="54" height="54" aria-hidden="true" style="fill:#F07B2B"><use href="#flame"/></svg><b>${t}</b>${on?'Diraih':'Belajar '+n+' hari berturut-turut'}</div>`; }).join('');
  return `<div class="top"><h1 style="flex:1;font-size:26px">Lencana ${esc(k.name)}</h1></div>
  <div class="wrap">
    ${medals}
    <div class="badges">${list}${streak}</div>
  </div>
  <nav class="nav"><button data-act="goMap">Peta</button><button aria-current="page">Lencana</button><button data-act="goProfiles">Ganti profil</button></nav>`;
};

/* ---------- permainan ---------- */
function distract(pool, avoid, n){ return shuffle(pool.filter(x => !avoid.includes(x))).slice(0, n); }
function buildRound(si, mode){
  const s = SURAHS[si]; const all = SURAHS.flatMap(x => x.v);
  let qs = [];
  if (mode === 'hafalan') {
    qs = s.v.map((v,i) => {
      const shown = i === 0 ? null : s.v[i-1].t;
      let d = distract(s.v.map(x=>x.t), [v.t, shown], 2);
      if (d.length < 2) d = d.concat(distract(all.map(x=>x.t), [v.t, shown, ...d], 2 - d.length));
      return {kind:'ar', vi: i === 0 ? null : i-1, avi: i, prompt: i === 0 ? `Ayat pertama surat ${s.name} adalah…` : `Ayat ${i} sudah dibaca. Ayat ${i+1} adalah…`, ar: shown, ans: v.t, opts: shuffle([v.t, ...d]), info: 'Artinya: ' + v.tr};
    });
  } else if (mode === 'arti') {
    qs = s.v.map((v,i) => {
      let d = distract(s.v.map(x=>x.tr), [v.tr], 2);
      if (d.length < 2) d = d.concat(distract(all.map(x=>x.tr), [v.tr, ...d], 2 - d.length));
      return {kind:'tx', vi: i, avi: i, prompt:`Apa arti ayat ${i+1} ini?`, ar: v.t, ans: v.tr, opts: shuffle([v.tr, ...d]), info: ''};
    });
  } else {
    const own = shuffle(TAJ.filter(t => t.s === s.id)), rest = shuffle(TAJ.filter(t => t.s !== s.id));
    qs = own.concat(rest).slice(0, 5).map(t => ({kind:'taj', t, tsid: t.s, vi: t.a - 1, prompt:'Masuk keranjang mana?', ar: t.p, ans: t.r, opts: Object.keys(RULES), info: `${t.k === 'nun' ? 'Nun mati' : 'Tanwin'} ${RULES[t.r].why}`}));
  }
  return {si, mode, qs, i:0, tried:[], okFirst:0, misses:{}, done:false, start:Date.now()};
}
V.play = () => {
  const q = play.qs[play.i]; const md = MODES[play.mode]; const s = SURAHS[play.si];
  const pct = Math.round((play.i + (play.done?1:0)) / play.qs.length * 100);
  let opts;
  if (q.kind === 'taj') {
    opts = `<div class="bask">${q.opts.map(r => { const st = play.tried.includes(r) ? (r===q.ans?'ok':'no') + (r===play.last?' fx':'') : ''; return `<button class="opt ${st}" data-act="ans" data-v="${r}" ${play.done||st?'disabled':''}><svg width="38" height="28" viewBox="0 0 40 30" aria-hidden="true"><path d="M2 8h36l-4 20H6z" fill="${RULES[r].color}"/><path d="M10 8a10 7 0 0 1 20 0" fill="none" stroke="${RULES[r].color}" stroke-width="3"/></svg><b style="color:${RULES[r].color}">${RULES[r].name}</b>${RULES[r].short}</button>`; }).join('')}</div>`;
  } else {
    opts = `<div class="opts">${q.opts.map((o,n) => { const st = play.tried.includes(o) ? (o===q.ans?'ok':'no') + (o===play.last?' fx':'') : ''; return `<button class="opt ${q.kind==='ar'?'ar':'tx'} ${st}" data-act="ans" data-n="${n}" ${play.done||st?'disabled':''} ${q.kind==='ar'?'lang="ar"':''}>${esc(o)}</button>`; }).join('')}</div>`;
  }
  let say;
  if (play.done) say = `<div class="say good">${jamal(56)}<span><b class="bl" style="font-size:19px">${q.kind==='taj' ? 'Betul, ' + RULES[q.ans].name + '!' : 'MasyaAllah, benar!'}</b><br>${esc(q.info)}</span></div>${q.kind==='ar' ? listenBtn(s.id, q.avi, 'Dengarkan ayat ' + (q.avi+1), md.color) : ''}<button class="btn" data-act="next" style="background:${md.color};box-shadow:0 5px 0 ${md.dark}" data-autofocus>${play.i+1 < play.qs.length ? 'Lanjut' : 'Lihat hasil'}</button>`;
  else if (play.tried.length) say = `<div class="say bad">${jamal(56)}<span>${q.kind==='taj' ? `Belum tepat. Lihat lagi huruf ${esc(q.t.ln)} sesudah ${q.t.k==='nun'?'nun mati':'tanwin'}, ya!` : 'Hampir! Coba pilih yang lain, kamu pasti bisa.'}</span></div>`;
  else say = `<div class="say">${jamal(56)}<span>${q.kind==='taj' ? `${q.t.k==='nun'?'Nun mati':'Tanwin'} bertemu huruf <span class="ar" style="font-size:22px">${esc(q.t.l)}</span> (${esc(q.t.ln)}).` : q.kind==='ar' ? 'Baca pelan-pelan, lalu pilih ayat yang tepat.' : 'Baca ayatnya, lalu pilih artinya.'}</span></div>`;
  const lsid = q.kind === 'taj' ? q.tsid : s.id;
  const lbtn = q.vi == null ? '' : listenBtn(lsid, q.vi, q.kind==='taj' ? 'Dengarkan ayatnya' : 'Dengarkan ayat ' + (q.vi+1), md.color);
  const head0 = q.kind==='taj'
    ? `<div class="ayat"><div class="ar" lang="ar" style="font-size:40px">${esc(q.ar)}</div><div class="mut" style="font-size:13px;font-weight:700">${esc(q.t.ref)}</div></div>`
    : q.ar ? `<div class="ayat ar" lang="ar" style="font-size:${q.ar.length>60?24:30}px">${esc(q.ar)}</div>` : '';
  const head = head0 + lbtn + audioMsg();
  return `<div class="top"><button class="iconbtn" data-act="quit" aria-label="Keluar ke peta">${icon('x')}</button><div class="bar"><i style="width:${pct}%;background:${md.color}"></i></div><b style="font-size:15px" class="mut">${play.i+1}/${play.qs.length}</b></div>
  <div class="wrap">
    <div><div class="kicker" style="color:${md.color}">MODE ${md.name.toUpperCase()} · ${esc(s.name)}</div><h1 style="font-size:26px">${esc(q.prompt)}</h1></div>
    ${head}${opts}<div style="flex:1"></div>${say}
  </div>`;
};
function answer(v){
  const q = play.qs[play.i]; if (play.done || play.tried.includes(v)) return;
  play.tried.push(v);
  const first = play.tried.length === 1;
  if (play.mode === 'tajwid') { const k = kid(); k.taj = k.taj || {}; const r = k.taj[q.ans] = k.taj[q.ans] || {ok:0,miss:0}; if (first) { if (v === q.ans) r.ok++; else r.miss++; } }
  if (v === q.ans) { play.done = true; if (first) play.okFirst++; sfx.correct(); } else sfx.wrong();
  play.last = v;
  render();
}
function finishRound(){
  const k = kid(); const s = SURAHS[play.si];
  const n = play.qs.length, ratio = play.okFirst / n;
  const stars = ratio === 1 ? 3 : ratio >= 0.6 ? 2 : 1;
  const secs = Math.round((Date.now() - play.start) / 1000);
  k.p = k.p || {}; const p = k.p[s.id] = k.p[s.id] || {};
  const hadBadge = hasBadge(k, s.id), wasUnl = SURAHS.map((_,i) => unlocked(k,i));
  const mi = medanOf(play.si), medanAll = () => medanIdx(mi).every(i => hasBadge(k, SURAHS[i].id)); const hadMedal = medanAll();
  const gained = Math.max(0, stars - (p[play.mode]||0));
  p[play.mode] = Math.max(p[play.mode]||0, stars);
  const t = today(); k.days = k.days || {}; k.days[t] = (k.days[t]||0) + Math.max(1, Math.round(secs/60));
  if (k.last !== t) { const y = new Date(); y.setDate(y.getDate()-1); k.streak = k.last === dayKey(y) ? (k.streak||0)+1 : 1; k.last = t; k.best = Math.max(k.best||0, k.streak); }
  k.log = [{d:t, s:s.id, m:play.mode, st:stars, at:Date.now()}].concat(k.log||[]).slice(0, 20);
  const newBadge = !hadBadge && hasBadge(k, s.id);
  const opened = SURAHS.findIndex((_,i) => !wasUnl[i] && unlocked(k,i));
  const medal = !hadMedal && medanAll();
  const nextOpened = opened >= 0 && medanOf(opened) !== mi;
  result = {si:play.si, mode:play.mode, stars, ok:play.okFirst, n, secs, gained, newBadge, opened, medal, nextOpened, mi};
  if (opened >= 0) sel = opened;
  play = null; view = 'result'; render(); save();
  if (medal || nextOpened) sfx.fanfare(); else sfx.stars(stars);
}
V.result = () => {
  const r = result, s = SURAHS[r.si], md = MODES[r.mode];
  const mm = Math.floor(r.secs/60)+':'+pad2(r.secs%60);
  const head = r.stars === 3 ? 'MasyaAllah, hebat!' : r.stars === 2 ? 'Bagus sekali!' : 'Alhamdulillah, selesai!';
  const party = r.medal || r.nextOpened;
  const confetti = party ? `<div class="confetti" aria-hidden="true">${Array.from({length: 36}, (_, i) => `<i style="left:${(i*37)%100}%;background:${['#FFC531','#0F7A53','#1F6FD1','#B4490B','#B0264F','#6B45C9'][i%6]};animation-delay:${(i%12)*0.12}s;animation-duration:${2.2 + (i%5)*0.35}s;transform:rotate(${i*23}deg)"></i>`).join('')}</div>` : '';
  const celebrate = party ? `<div class="medanwin"><svg width="72" height="72" aria-hidden="true"><use href="#medal"/></svg><div><div class="kicker" style="color:var(--o)">${r.medal ? 'LENCANA MEDAN!' : 'MEDAN SELESAI!'}</div><div class="bl" style="font-size:23px">${r.medal ? 'Pejuang ' + MEDAN[r.mi].name : 'Medan ' + MEDAN[r.mi].name + ' ditaklukkan'}</div><div style="font-size:14px;font-weight:700;color:#5C5247">${r.medal ? 'Semua surat di Medan ' + MEDAN[r.mi].name + ' sudah dikuasai. MasyaAllah!' : 'Kamu berhasil melewati Medan ' + MEDAN[r.mi].name + '.'}</div></div></div>` : '';
  return `${confetti}<div class="wrap center" style="padding-top:26px">
    ${jamal(140)}
    ${celebrate}
    <h1 style="font-size:34px;color:var(--g)">${head}</h1>
    <p class="mut" style="margin:0;font-weight:700">${esc(s.name)} · Mode ${md.name} selesai</p>
    <div class="stars">${[1,2,3].map(n => `<svg width="${n===2?84:64}" height="${n===2?84:64}" viewBox="0 0 24 24" class="pop ${r.stars>=n?'':'off'}" style="animation-delay:${n*0.15}s" role="img" aria-label="Bintang ${n}${r.stars>=n?'':' (kosong)'}"><use href="#star"/></svg>`).join('')}</div>
    <div class="stats"><div><b>${r.ok}/${r.n}</b>benar langsung</div><div><b>${mm}</b>menit</div><div><b>+${r.gained}</b>bintang baru</div></div>
    ${r.newBadge ? `<div class="badge"><svg width="56" height="56" aria-hidden="true"><use href="#medal"/></svg><div><div class="kicker" style="color:var(--o)">LENCANA BARU!</div><div class="bl" style="font-size:20px">Laskar ${esc(s.name)}</div></div></div>` : ''}
    ${r.opened >= 0 ? `<div class="banner" style="width:100%;background:var(--soft)">${medanOf(r.opened) !== medanOf(r.si) ? 'MasyaAllah! Medan ' + MEDAN[medanOf(r.opened)].name + ' terbuka. Surat ' + esc(SURAHS[r.opened].name) + ' menunggumu.' : 'Surat ' + esc(SURAHS[r.opened].name) + ' sudah terbuka di peta!'}</div>` : ''}
    ${r.stars < 3 ? `<p class="mut" style="margin:0;font-size:14px;font-weight:700">Main lagi untuk mengejar 3 bintang.</p>` : ''}
    <div style="flex:1"></div>
    <button class="btn" data-act="goMap" data-autofocus>Kembali ke Peta</button>
    <button class="btn out" data-act="again">Main lagi</button>
  </div>${saveLine()}`;
};

/* ---------- setor hafalan ---------- */
V.izin = () => `<div class="wrap center" style="background:#F5F3FB;color:#1D2B36;padding-top:22px">
  ${jamal(110)}
  <div class="kicker" style="color:var(--p)">UNTUK ORANG TUA</div>
  <h1 style="font-size:27px">Izinkan Jamal mendengar bacaan anak?</h1>
  <div class="card" style="text-align:left;display:flex;flex-direction:column;gap:12px;font-size:15px;line-height:1.45;width:100%;background:#fff">
    <div><b>Diproses di perangkat ini.</b> Suara anak tidak dikirim ke internet dan tidak disimpan.</div>
    <div><b>Mengecek hafalan per kata:</b> kata yang terlewat, salah, atau tambahan.</div>
    <div><b>Masih uji coba.</b> Mesinnya belum dilatih khusus untuk suara anak, jadi kadang keliru. Tajwid tetap dinilai guru.</div>
    <div><b>Unduhan sekali:</b> sekitar 25–70 MB saat pertama dipakai. Sebaiknya pakai Wi-Fi.</div>
  </div>
  <div style="flex:1"></div>
  <button class="btn" style="background:var(--p);box-shadow:0 5px 0 #4E2F9E" data-act="micOk">Izinkan</button>
  <button class="parentbtn" style="width:100%;border-color:var(--line);color:var(--mut)" data-act="goMap">Nanti saja</button>
</div>`;

function setorWords(){ return SURAHS[setor.si].v[setor.ai].t.split(' '); }
V.setor = () => {
  const s = SURAHS[setor.si], v = s.v[setor.ai], words = setorWords(), ph = setor.phase;
  const top = `<div class="top"><button class="iconbtn" data-act="setorQuit" aria-label="Keluar ke peta">${icon('x')}</button><div class="bar"><i style="width:${Math.round((setor.ai + (ph==='result'?1:0))/s.v.length*100)}%;background:var(--g)"></i></div><b class="mut" style="font-size:15px">${setor.ai+1}/${s.v.length}</b></div>`;
  const head = `<div><div class="kicker" style="color:var(--g)">SETOR HAFALAN · ${esc(s.name)} <span class="mut">(uji coba)</span></div><h1 style="font-size:26px">${ph==='result' ? setor.title : 'Bacakan ayat ' + (setor.ai+1) + ' dari hafalanmu'}</h1></div>`;
  if (ph === 'load' || ph === 'error') {
    return `${top}<div class="wrap">${head}<div class="card center">${jamal(90)}
      ${ph === 'load' ? `<b>Menyiapkan telinga Jamal…</b><div class="bar" style="width:100%"><i style="width:${Math.round(setor.prog*100)}%;background:var(--g)"></i></div><span class="mut" style="font-size:13px;font-weight:700">Hanya sekali di perangkat ini. ${setor.progText || ''}</span>`
        : `<b>Belum bisa memulai</b><span class="mut" style="font-weight:700">${esc(setor.err)}</span><button class="btn" data-act="setorRetry">Coba lagi</button>`}
    </div></div>`;
  }
  const prev = setor.ai > 0 ? `<div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 14px"><span class="mut" style="font-size:13px;font-weight:800;white-space:nowrap">Ayat ${setor.ai}</span><span class="ar" lang="ar" style="font-size:22px">${esc(s.v[setor.ai-1].t)}</span></div>` : '';
  let chips;
  if (ph === 'result') {
    chips = words.map((w,i) => { const st = setor.res[i]; const c = st==='tepat' ? ['var(--soft)','var(--g)','tepat','var(--g)'] : st==='belum' ? ['var(--card)','var(--line)','belum terdengar','var(--mut)'] : ['var(--warn)','#D9661A',st,'#B4490B'];
      return `<span class="wcol"><span class="wd ar" lang="ar" style="background:${c[0]};border-color:${c[1]}">${esc(w)}</span><span style="color:${c[3]}">${c[2]}</span></span>`; }).join('');
  } else {
    chips = words.map((w,i) => i < setor.heard ? `<span class="wd ar" lang="ar" style="background:var(--soft);border-color:var(--g)">${esc(w)}</span>` : `<span class="hid" style="width:${Math.min(120, 30 + w.length*7)}px"></span>`).join('');
  }
  const card = `<div class="card center"><div dir="rtl" class="wds">${chips}</div>
    ${ph==='result' ? `<div class="stars">${[1,2,3].map(n=>`<svg width="34" height="34" viewBox="0 0 24 24" class="${setor.stars>=n?'':'off'}" aria-hidden="true"><use href="#star"/></svg>`).join('')}</div><b class="bl" style="font-size:21px">${esc(setor.summary)}</b>`
      : `<span class="mut" style="font-size:13px;font-weight:700">${ph==='listen' ? setor.heard + ' dari ' + words.length + ' kata terdengar' : 'Tulisan ayat disembunyikan'}</span>`}</div>`;
  let body;
  if (ph === 'ready') body = `<div class="center" style="padding-top:6px"><button class="mic" data-act="setorMic" aria-label="Mulai membaca"><svg aria-hidden="true"><use href="#mic"/></svg></button><b class="bl" style="font-size:20px;color:var(--g)">Ketuk, lalu mulai membaca</b></div>
    <div style="flex:1"></div>${listenBtn(s.id, setor.ai, 'Lupa? Dengarkan ayat ' + (setor.ai+1) + ' dulu', 'var(--g)')}${audioMsg()}
    <div class="say">${jamal(52)}<span>Kata-katanya muncul satu per satu saat kamu membaca. Bismillah!</span></div>`;
  else if (ph === 'listen') body = `<div class="center"><div class="wave" aria-hidden="true">${[14,26,40,30,52,36,22,44,30,18,34,48,26,14].map((h,i)=>`<i style="height:${h}px;animation-delay:${i*0.07}s"></i>`).join('')}</div>
    <b style="color:#C0392B;display:flex;align-items:center;gap:8px"><span class="rec"></span>Jamal sedang mendengarkan…</b>
    <button class="btn" style="background:#1D2B36;box-shadow:none;width:auto;padding:0 28px" data-act="setorStop" ${setor.stopping?'disabled':''}>${setor.stopping ? 'Memeriksa…' : 'Selesai membaca'}</button></div>
    <div style="flex:1"></div><div class="say">${jamal(52)}<span>Baca pelan-pelan sampai akhir ayat, lalu ketuk Selesai.</span></div>`;
  else body = `${setor.tip ? `<div class="say bad">${jamal(52)}<span>${setor.tip}</span></div>` : `<div class="say good">${jamal(52)}<span>MasyaAllah, lancar! Pertahankan, ya.</span></div>`}
    ${listenBtn(s.id, setor.ai, 'Dengarkan ayat ' + (setor.ai+1), 'var(--g)')}${audioMsg()}
    <div style="flex:1"></div>
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px"><button class="btn out" data-act="setorAgain">Coba lagi</button><button class="btn" data-act="setorNext">${setor.ai+1 < s.v.length ? 'Lanjut' : 'Selesai'}</button></div>`;
  return `${top}<div class="wrap">${head}${prev}${card}${body}</div>`;
};

async function setorLoad(){
  setor.phase = 'load'; setor.prog = 0; setor.progText = ''; render();
  try {
    if (!SetorMod) SetorMod = await import('./setor.js');
    setor.tilawa = await SetorMod.loadTilawa(p => {
      if (!setor || setor.phase !== 'load') return;
      setor.prog = p.fraction || 0;
      setor.progText = p.total ? Math.round(p.loaded/1048576) + ' / ' + Math.round(p.total/1048576) + ' MB' : '';
      const el = app.querySelector('.card .bar i'); if (el) el.style.width = Math.round(setor.prog*100) + '%';
      const tx = app.querySelector('.card .mut'); if (tx) tx.textContent = 'Hanya sekali di perangkat ini. ' + setor.progText;
    });
    if (setor) { setor.phase = 'ready'; render(); }
  } catch (e) {
    if (!setor) return;
    setor.phase = 'error';
    setor.err = 'Mesin pendengar gagal disiapkan. Pastikan internet tersambung dan browser versi terbaru (Chrome, Edge, Safari, atau Firefox). ' + (e && e.message ? '(' + e.message + ')' : '');
    render();
  }
}
async function setorMic(){
  // prepareMicrophone harus dipanggil langsung di dalam ketukan (syarat iOS Safari).
  let prepared;
  try { prepared = SetorMod.prepareMicrophone(); } catch (e) { prepared = undefined; }
  const s = SURAHS[setor.si]; const ayah = setor.ai + 1; const n = setorWords().length;
  setor.phase = 'listen'; setor.heard = 0; setor.stopping = false; render();
  const onEvent = (e) => {
    if (!setor || setor.phase !== 'listen') return;
    if (e.type === 'position') {
      const w = (e.observed && e.observed[0] && e.observed[0].word) || null;
      if (w && w.surah === s.id && w.ayah === ayah && w.word > setor.heard) { setor.heard = Math.min(n, w.word); render(true); }
    }
  };
  try {
    setor.take = await SetorMod.startTake(setor.tilawa, prepared, s.id, ayah, onEvent);
  } catch (e) {
    if (prepared && prepared.release) try { prepared.release(); } catch (_) {}
    if (!setor) return;
    const r = e && e.reason;
    setor.phase = 'error';
    setor.err = r === 'denied' ? 'Izin mikrofon ditolak. Izinkan mikrofon untuk situs ini di pengaturan browser, lalu coba lagi.'
      : r === 'insecure-context' ? 'Mikrofon hanya bisa dipakai di alamat https.'
      : r === 'unavailable' ? 'Mikrofon tidak ditemukan di perangkat ini.' : 'Mikrofon belum bisa dipakai. ' + (e && e.message || '');
    render();
  }
}
async function setorStop(){
  if (!setor || !setor.take || setor.stopping) return;
  setor.stopping = true; render(true);
  let list = [];
  try { list = await setor.take.stop(); } catch (e) { list = []; }
  setor.take = null;
  if (!setor) return;
  const s = SURAHS[setor.si], ayah = setor.ai + 1, words = setorWords();
  const res = words.map((_, i) => (i < setor.heard ? 'tepat' : 'belum'));
  let extra = 0;
  for (const m of list) {
    if (!m.location || m.location.surah !== s.id || m.location.ayah !== ayah) continue;
    const i = m.location.word - 1;
    if (m.errorClass === 'added_word') { extra++; continue; }
    if (i < 0 || i >= words.length) continue;
    if (m.errorClass === 'wrong_word') res[i] = 'salah';
    else if (m.errorClass === 'omitted_word' || m.errorClass === 'skipped_passage') res[i] = 'terlewat';
  }
  // Kata yang dilewati mesin tapi sesudahnya terdengar dianggap terlewat.
  const issues = res.filter(x => x === 'salah' || x === 'terlewat').length + extra;
  const unheard = res.filter(x => x === 'belum').length;
  const ok = res.filter(x => x === 'tepat').length;
  setor.res = res; setor.phase = 'result';
  setor.stars = unheard === words.length ? 0 : (issues === 0 && unheard === 0) ? 3 : (issues + unheard) <= 1 ? 2 : 1;
  if (setor.stars === 3) sfx.correct(); else if (setor.stars <= 1) sfx.wrong(); else sfx.stars(2);
  setor.title = setor.stars === 3 ? 'MasyaAllah, lancar!' : setor.stars === 0 ? 'Jamal belum mendengar' : setor.stars === 2 ? 'Hampir sempurna!' : 'Ayo coba lagi!';
  setor.summary = ok + ' dari ' + words.length + ' kata tepat' + (extra ? ' · ' + extra + ' kata tambahan' : '');
  const firstBad = res.findIndex(x => x !== 'tepat');
  setor.tip = setor.stars === 0 ? 'Jamal belum mendengar bacaanmu. Dekatkan HP, baca lebih keras, lalu coba lagi.'
    : firstBad >= 0 ? `Kata <span class="ar" lang="ar" style="font-size:22px">${esc(words[firstBad])}</span> ${res[firstBad] === 'belum' ? 'belum terdengar' : res[firstBad]}. Dengarkan ayatnya sekali lagi, lalu coba lagi.`
    : extra ? 'Ada kata tambahan yang tidak ada di ayat ini. Coba baca sekali lagi dengan teliti.' : '';
  const k = kid();
  if (k && setor.stars > 0) {
    k.setor = k.setor || {}; const m = k.setor[s.id] = k.setor[s.id] || {};
    m[ayah] = Math.max(m[ayah] || 0, setor.stars);
    const t = today(); k.days = k.days || {}; k.days[t] = (k.days[t] || 0) + 1;
    k.log = [{d:t, s:s.id, m:'setor', st:setor.stars, at:Date.now(), a:ayah}].concat(k.log || []).slice(0, 20);
    save();
  }
  render();
}
function setorAbort(){ if (setor && setor.take) { const t = setor.take; setor.take = null; t.stop().catch(() => {}); } }

/* ---------- orang tua ---------- */
V.pin = () => {
  const title = parent.stage === 'new' ? 'Buat PIN orang tua' : parent.stage === 'confirm' ? 'Ulangi PIN' : 'Masukkan PIN orang tua';
  const keys = ['1','2','3','4','5','6','7','8','9','','0','del'];
  return `<div class="top"><button class="iconbtn" data-act="goProfiles" aria-label="Kembali">${icon('x')}</button></div>
  <div class="wrap center">
    <svg width="44" height="44" style="color:var(--p)" aria-hidden="true"><use href="#lock"/></svg>
    <h1 style="font-size:28px">${title}</h1>
    <p class="mut" style="margin:0;font-weight:700;font-size:14px">${parent.stage==='new' ? '4 angka, supaya anak tidak bisa masuk ke sini.' : 'Area ini khusus orang tua.'}</p>
    <div class="dots" aria-label="${parent.buf.length} dari 4 angka">${[0,1,2,3].map(i=>`<i class="${i<parent.buf.length?'on':''}"></i>`).join('')}</div>
    <div style="min-height:24px;color:#B42318;font-weight:800;font-size:14px">${esc(parent.msg)}</div>
    <div class="pad">${keys.map(k => k==='' ? '<span></span>' : k==='del' ? `<button data-act="pinDel" aria-label="Hapus">⌫</button>` : `<button data-act="pinKey" data-k="${k}">${k}</button>`).join('')}</div>
  </div>`;
};
function pinKey(k){
  if (parent.buf.length >= 4) return; parent.buf += k; parent.msg = '';
  if (parent.buf.length < 4) return render();
  if (parent.stage === 'enter') { if (parent.buf === S.pin) { parent.ok = true; view = 'parent'; } else { parent.msg = 'PIN salah, coba lagi.'; } parent.buf = ''; }
  else if (parent.stage === 'new') { parent.first = parent.buf; parent.buf = ''; parent.stage = 'confirm'; }
  else { if (parent.buf === parent.first) { S.pin = parent.buf; parent.ok = true; view = 'parent'; save(); } else { parent.msg = 'PIN tidak sama. Ulangi dari awal.'; parent.stage = 'new'; } parent.buf = ''; }
  render();
}
V.parent = () => {
  if (!parent.tab || !S.kids.find(k=>k.id===parent.tab)) parent.tab = S.kids[0]?.id || null;
  const k = S.kids.find(x => x.id === parent.tab);
  const tabs = S.kids.map(x => `<button data-act="ptab" data-id="${esc(x.id)}" aria-pressed="${x.id===parent.tab}">${esc(x.name)}</button>`).join('');
  let body = `<div class="card mut" style="font-weight:700">Belum ada profil anak. Buat profil dari layar awal.</div>`;
  if (k) {
    const days = [...Array(7)].map((_,i) => { const d = new Date(); d.setDate(d.getDate()-6+i); return d; });
    const mins = days.map(d => (k.days||{})[dayKey(d)] || 0); const mx = Math.max(10, ...mins); const wk = mins.reduce((a,b)=>a+b,0);
    const names = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
    const bdg = SURAHS.filter(s => hasBadge(k,s.id)).length;
    const tj = Object.values(k.taj||{}).reduce((a,r)=>({ok:a.ok+r.ok, n:a.n+r.ok+r.miss}),{ok:0,n:0});
    const weak = Object.entries(k.taj||{}).filter(([,r]) => r.ok+r.miss >= 2).map(([id,r]) => [id, r.ok/(r.ok+r.miss)]).sort((a,b)=>a[1]-b[1])[0];
    const rows = SURAHS.map((s,i) => { const p = (k.p||{})[s.id]||{}; const un = unlocked(k,i);
      return `<div class="row"><span>${esc(s.name)}${un?'':' <span class="mut" style="font-size:12px">(terkunci)</span>'}</span><span style="display:flex;gap:4px">${Object.keys(MODES).map(m=>`<span class="pill" style="background:${(p[m]||0)?MODES[m].color:'#8A949C'}" title="${MODES[m].name}">${MODES[m].name[0]} ${p[m]||0}</span>`).join('')}</span></div>`; }).join('');
    const ML = {hafalan:'Hafalan',tajwid:'Tajwid',arti:'Arti',setor:'Setor'};
    const log = (k.log||[]).slice(0,6).map(l => { const s = SURAHS.find(x=>x.id===l.s); return `<div class="row"><span>${esc(s?s.name:'')} · ${ML[l.m]||''}</span><span class="mut" style="font-size:13px;white-space:nowrap">${l.st} bintang · ${esc(l.d.slice(8))}/${esc(l.d.slice(5,7))}</span></div>`; }).join('') || `<div class="mut" style="font-weight:700">Belum ada permainan.</div>`;
    body = `<div class="tiles">
      <div class="tile">Lencana surat<b>${bdg}/${SURAHS.length}</b>${MEDAN.map(x => x.name).join(' dan ')}</div>
      <div class="tile">Total bintang<b>${totalStars(k)}</b>dari ${SURAHS.length*9}</div>
      <div class="tile">Skor tajwid<b>${tj.n ? Math.round(tj.ok/tj.n*100)+'%' : '–'}</b>${tj.n ? tj.n+' soal dijawab' : 'belum main tajwid'}</div>
      <div class="tile">Rajin berturut<b>${k.streak||0} hari</b>terbaik ${k.best||0} hari</div></div>
    <div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><h2 style="font-size:19px">Menit belajar, 7 hari</h2><span class="mut" style="font-size:13px;font-weight:800">${wk} menit</span></div>
      <div class="week">${mins.map((m,i)=>`<div><span>${m}</span><i style="height:${Math.round(m/mx*100)}%"></i><span>${names[days[i].getDay()]}</span></div>`).join('')}</div></div>
    <div class="card"><h2 style="font-size:19px;margin-bottom:4px">Bintang per surat</h2><div class="mut" style="font-size:12px;font-weight:700">H = hafalan, T = tajwid, A = arti (maks. 3)</div>${rows}</div>
    ${weak && weak[1] < 0.8 ? `<div class="card" style="background:#FFF3C8;color:#1D2B36"><b>Perlu latihan</b><br>${RULES[weak[0]].name}: benar ${Math.round(weak[1]*100)}% pada percobaan pertama.</div>` : ''}
    <div class="card"><h2 style="font-size:19px;margin-bottom:4px">Setor hafalan <span class="mut" style="font-size:13px">(uji coba)</span></h2><div class="mut" style="font-size:12px;font-weight:700">Ayat yang lancar (3 bintang) saat disetor dengan suara</div>${SURAHS.map(s => `<div class="row"><span>${esc(s.name)}</span><span class="mut" style="font-size:13px">${setorDone(k,s)}/${s.v.length} ayat</span></div>`).join('')}</div>
    <div class="card"><h2 style="font-size:19px">Aktivitas terakhir</h2>${log}</div>
    <div class="card" style="display:flex;flex-direction:column;gap:10px">
      ${parent.confirmDel ? `<div class="banner">Hapus profil ${esc(k.name)} beserta semua progresnya?</div><div style="display:flex;gap:10px"><button class="btn" style="background:#B42318;box-shadow:none" data-act="delKid">Ya, hapus</button><button class="btn out" data-act="noDel">Batal</button></div>`
        : `<button class="parentbtn danger" data-act="askDel">Hapus profil ${esc(k.name)}</button>`}
    </div>`;
  }
  const limits = [[15,'15 mnt'],[30,'30 mnt'],[45,'45 mnt'],[60,'60 mnt'],[0,'Tanpa batas']];
  return `<div class="ptop"><div style="display:flex;justify-content:space-between;align-items:center"><button class="lnk" data-act="parentOut">‹ Keluar</button><span style="font-size:13px;font-weight:700">Dikunci PIN</span></div><h1 style="font-size:28px">Dashboard Orang Tua</h1>${S.kids.length?`<div class="tabs">${tabs}</div>`:''}</div>
  <div class="wrap">${body}
    <div class="card" style="display:flex;flex-direction:column;gap:10px"><h2 style="font-size:19px">Efek suara</h2><div class="mut" style="font-size:13px;font-weight:700">Bunyi saat jawaban benar/salah dan saat medan selesai. Audio murottal tidak terpengaruh.</div><div class="seg">${[[true,'Nyala'],[false,'Mati']].map(([v,t]) => `<button data-act="sfx" data-v="${v}" aria-pressed="${(S.sfx !== false) === v}">${t}</button>`).join('')}</div></div>
    <div class="card" style="display:flex;flex-direction:column;gap:10px"><h2 style="font-size:19px">Batas waktu bermain per hari</h2><div class="seg">${limits.map(([v,t])=>`<button data-act="limit" data-v="${v}" aria-pressed="${S.limit===v}">${t}</button>`).join('')}</div>
    <button class="parentbtn" data-act="newPin">Ganti PIN orang tua</button></div>
    ${store.mode === 'cloud' ? `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h2 style="font-size:19px">Akun</h2><div class="mut" style="font-weight:700;overflow-wrap:anywhere">${esc(store.email)}</div><button class="parentbtn" data-act="logout">Keluar dari akun</button></div>` : hasCloud ? `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h2 style="font-size:19px">Simpan ke akun</h2><div class="mut" style="font-weight:700">Progres sekarang hanya ada di browser ini. Masuk atau buat akun supaya aman dan bisa dibuka di perangkat lain.</div><button class="parentbtn" data-act="toLogin">Masuk / buat akun</button></div>` : ''}
  </div>${saveLine()}`;
};

/* ---------- aksi ---------- */
app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const a = b.dataset.act;
  if (a === 'listen') return listen(+b.dataset.s, b.dataset.vi);
  if (a === 'setorMic') { stopAudio(); return setorMic(); }
  if (a === 'setorStop') return setorStop();
  if (a !== 'setorStop' && a !== 'pinKey' && a !== 'pinDel') setorAbort();
  if (a === 'authTab') { auth.tab = b.dataset.t; auth.msg = ''; auth.ok = ''; return render(); }
  if (a === 'localMode') return startLocal();
  if (a === 'toLogin') { auth = {tab:'masuk', email:'', msg:'', busy:false, ok:''}; view = 'login'; return render(); }
  if (a === 'logout') { supabase.auth.signOut().catch(() => {}); S = null; store.mode = 'none'; store.uid = null; kidId = null; auth = {tab:'masuk', email:'', msg:'', busy:false, ok:''}; view = 'login'; return render(); }
  if (a === 'setorGo') { if (overLimit(kid())) return; setor = {si: sel, ai: 0, phase: 'load', heard: 0}; if (!S.micOk) { view = 'izin'; return render(); } view = 'setor'; return setorLoad(); }
  if (a === 'micOk') { S.micOk = true; save(); setor = setor || {si: sel, ai: 0, phase: 'load', heard: 0}; view = 'setor'; return setorLoad(); }
  if (a === 'setorRetry') { return setor.tilawa ? (setor.phase = 'ready', render()) : setorLoad(); }
  if (a === 'setorAgain') { setor.phase = 'ready'; setor.heard = 0; return render(); }
  if (a === 'setorNext') { if (setor.ai + 1 < SURAHS[setor.si].v.length) { setor.ai++; setor.phase = 'ready'; setor.heard = 0; return render(); } setor = null; view = 'map'; return render(); }
  if (a === 'setorQuit') { setor = null; view = 'map'; return render(); }
  if (a !== 'pinKey' && a !== 'pinDel') stopAudio();
  if (a === 'pickKid') { kidId = b.dataset.id; sel = null; view = 'map'; }
  else if (a === 'goAdd') { addForm = {name:'', color: S.kids.length % COLORS.length, err:''}; view = 'add'; }
  else if (a === 'pickColor') { const inp = document.getElementById('kname'); if (inp) addForm.name = inp.value; addForm.color = +b.dataset.i; }
  else if (a === 'goProfiles') { view = 'profiles'; parent.buf=''; parent.msg=''; }
  else if (a === 'goMap') view = 'map';
  else if (a === 'goBadges') view = 'badges';
  else if (a === 'sel') sel = +b.dataset.i;
  else if (a === 'medan') { const k = kid(); const idx = medanIdx(+b.dataset.m).filter(i => unlocked(k, i)); sel = idx.find(i => sStars(k, SURAHS[i].id) < 9) ?? idx[idx.length-1] ?? sel; }
  else if (a === 'start') { if (overLimit(kid())) return; play = buildRound(sel, b.dataset.m); view = 'play'; }
  else if (a === 'ans') { const q = play.qs[play.i]; return answer(q.kind === 'taj' ? b.dataset.v : q.opts[+b.dataset.n]); }
  else if (a === 'next') { if (play.i + 1 < play.qs.length) { play.i++; play.tried = []; play.done = false; play.last = null; } else return finishRound(); }
  else if (a === 'quit') { play = null; view = 'map'; }
  else if (a === 'again') { play = buildRound(result.si, result.mode); if (overLimit(kid())) { view = 'map'; play = null; } else view = 'play'; }
  else if (a === 'goParent') { parent = {ok:false, buf:'', stage: S.pin ? 'enter' : 'new', first:'', tab:parent.tab, confirmDel:false, msg:''}; view = 'pin'; }
  else if (a === 'pinKey') return pinKey(b.dataset.k);
  else if (a === 'pinDel') { parent.buf = parent.buf.slice(0,-1); }
  else if (a === 'parentOut') { parent.ok = false; view = 'profiles'; }
  else if (a === 'ptab') { parent.tab = b.dataset.id; parent.confirmDel = false; }
  else if (a === 'limit') { S.limit = +b.dataset.v; save(); }
  else if (a === 'sfx') { S.sfx = b.dataset.v === 'true'; sfx.setEnabled(S.sfx); save(); if (S.sfx) sfx.correct(); }
  else if (a === 'newPin') { parent.stage = 'new'; parent.buf = ''; parent.msg = ''; view = 'pin'; }
  else if (a === 'askDel') parent.confirmDel = true;
  else if (a === 'noDel') parent.confirmDel = false;
  else if (a === 'delKid') { S.kids = S.kids.filter(k => k.id !== parent.tab); parent.tab = null; parent.confirmDel = false; save(); }
  render();
});
app.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.dataset.form === 'login') return submitLogin();
  const name = (document.getElementById('kname')?.value || '').trim();
  if (!name) { addForm.err = 'Tulis nama panggilan dulu, ya.'; addForm.name = ''; return render(); }
  if (S.kids.length >= 8) { addForm.err = 'Maksimal 8 profil.'; return render(); }
  const id = 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
  S.kids.push({id, name: name.slice(0,16), c: addForm.color, p:{}, days:{}, streak:0, best:0, last:'', taj:{}, log:[], created: Date.now()});
  kidId = id; sel = null; view = 'map'; render(); save();
});
document.addEventListener('keydown', e => {
  if (view === 'pin' && /^[0-9]$/.test(e.key)) pinKey(e.key);
  else if (view === 'pin' && e.key === 'Backspace') { parent.buf = parent.buf.slice(0,-1); render(); }
});
boot();
