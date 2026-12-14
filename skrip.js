'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], el = i => document.getElementById(i);
const jepit = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), campur = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const fmt = (n, d = 0) => n.toLocaleString('id-ID', { maximumFractionDigits: d });
const W = { aksen: '#0f6f86', air: '#4fa9c4', air2: '#8cc9db', garis: '#a9b9cb', tipis: '#d5dee7', isi: '#e4ebf2', kartu: '#fbfcfd', tinta: '#1c2a3c', redup: '#53647a' };
const sedikit = matchMedia('(prefers-reduced-motion: reduce)');
let gerak = !sedikit.matches;

/* ---------- mesin gambar: satu putaran frame, hanya kanvas yang terlihat ---------- */
const adegan = new Map();
const pantau = new IntersectionObserver(es => es.forEach(e => { const m = adegan.get(e.target); m.on = e.isIntersecting; if (m.on) for (let i = 0; i < (gerak ? 1 : 40); i++) lukis(m, gerak ? 0 : .05) }), { rootMargin: '60px' });
const lukis = (m, dt) => {
  const c = m.c, w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w || !h) return;
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d) }
  const g = m.g; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); m.t += dt; m.gambar(g, w, h, m.t, dt, m);
};
const kanvas = (c, gambar) => {
  const m = { c, g: c.getContext('2d'), gambar, t: 0, on: false, x: -999, y: -999 }; adegan.set(c, m); pantau.observe(c);
  const induk = c.closest('.pentas,.ajak,.kotak,.j') || c;
  induk.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top });
  induk.addEventListener('pointerleave', () => { m.x = m.y = -999 });
  return m;
};
/* tanpa gerak: hasil akhir langsung digambar setelah data berubah */
const segar = () => { if (!gerak) adegan.forEach(m => { if (m.on) for (let i = 0; i < 40; i++) lukis(m, .05) }) };
let lalu = 0;
const putar = s => { const dt = Math.min(.05, (s - lalu) / 1000); lalu = s; if (gerak) adegan.forEach(m => { if (m.on) lukis(m, dt) }); requestAnimationFrame(putar) };
requestAnimationFrame(putar);
new ResizeObserver(() => { if (!gerak) segar() }).observe(document.body);
const dekati = (a, b, dt, k = 4) => a + (b - a) * (1 - Math.exp(-dt * k));
const gelombang = (g, x0, x1, y, dasar, t, a = 4, p = 60) => { g.beginPath(); g.moveTo(x0, dasar); for (let x = x0; x <= x1; x += 4) g.lineTo(x, y + Math.sin(x / p * TAU + t * 2) * a * .6 + Math.sin(x / p * 3.1 - t * 1.4) * a * .4); g.lineTo(x1, y); g.lineTo(x1, dasar); g.closePath() };
const bulat = (g, x, y, r, w) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = w; g.fill() };

const aturJeda = v => {
  gerak = v; document.documentElement.classList.toggle('diam', !v);
  $$('.jeda').forEach(b => { b.setAttribute('aria-label', v ? 'Jeda animasi' : 'Putar animasi'); $('use', b).setAttribute('href', v ? '#i-jeda' : '#i-putar') });
};
$$('.jeda').forEach(b => b.addEventListener('click', () => aturJeda(!gerak)));
aturJeda(gerak);

/* angka yang berjalan ke nilai baru */
const jalan = new WeakMap();
const keAngka = (e, n, d = 0) => {
  const a = jalan.get(e)?.n ?? n; cancelAnimationFrame(jalan.get(e)?.f); if (!gerak) { e.textContent = fmt(n, d); jalan.set(e, { n }); return }
  const t0 = performance.now(), o = { n: a }; jalan.set(e, o);
  const f = t => { const p = jepit((t - t0) / 550), q = 1 - (1 - p) ** 3; o.n = campur(a, n, q); e.textContent = fmt(o.n, d); if (p < 1) o.f = requestAnimationFrame(f); else o.n = n }; o.f = requestAnimationFrame(f);
};
const satuPilih = (kotak, fn) => kotak.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', kotak).forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b) });

/* ---------- navigasi ---------- */
{
  const menu = el('menu'), a = $$('a', menu), g = $('.geser', menu), buka = $('.buka'); let kini = a[0];
  const ke = x => { g.style.width = x.offsetWidth + 'px'; g.style.transform = `translateX(${x.offsetLeft}px)` };
  a.forEach(x => { x.addEventListener('pointerenter', () => ke(x)); x.addEventListener('click', () => tutup()) }); menu.addEventListener('pointerleave', () => ke(kini));
  const tutup = () => { menu.classList.remove('on'); buka.setAttribute('aria-expanded', false) };
  buka.addEventListener('click', () => buka.setAttribute('aria-expanded', menu.classList.toggle('on')));
  addEventListener('keydown', e => { if (e.key === 'Escape') tutup() }); document.addEventListener('click', e => { if (!e.target.closest('.nav')) tutup() });
  const bag = a.map(x => $(x.hash));
  const cek = () => { let i = 0; bag.forEach((b, k) => { if (b.getBoundingClientRect().top < innerHeight * .4) i = k }); if (a[i] !== kini) { kini.classList.remove('kini'); kini = a[i]; kini.classList.add('kini'); ke(kini) } };
  addEventListener('scroll', cek, { passive: true }); addEventListener('resize', () => ke(kini)); document.fonts?.ready.then(() => ke(kini)); ke(kini);
}
/* bagian muncul saat digulir */
if (gerak) { document.documentElement.classList.add('gerak'); const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ya'); o.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' }); $$('.m-').forEach(e => o.observe(e)) }

/* ---------- hero: lingkaran penampung yang terisi hujan ---------- */
const hero = { mm: 250, isi: .3, tetes: [], riak: [] };
{
  const p = el('pentas');
  satuPilih(el('deras'), b => {
    const mm = hero.mm = +b.dataset.mm, v = mm * 80 * .9; keAngka(el('h1'), v); keAngka(el('h2'), v / 200); keAngka(el('h3'), Math.max(0, v - 6000)); el('hmm').textContent = mm; segar();
  });
  keAngka(el('h1'), 18000); keAngka(el('h2'), 90); keAngka(el('h3'), 12000);
  const kartu = $$('.kt', p);
  p.addEventListener('pointermove', e => { if (!gerak || e.pointerType !== 'mouse') return; const r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; kartu.forEach(k => { k.style.setProperty('--gx', x * k.dataset.d + 'px'); k.style.setProperty('--gy', y * k.dataset.d + 'px') }) });
  const m = kanvas(el('cincin'), (g, w, h, t, dt) => {
    const R = Math.min(w * .415, h * .455), X = w > 560 ? w * .44 : w * .5, Y = R + 12, r = k => R * k;
    m.X = X; m.Y = Y; m.R = R;
    g.lineWidth = 1.5; g.strokeStyle = W.garis; g.beginPath(); g.arc(X, Y, R, 0, TAU); g.stroke();
    g.beginPath(); g.arc(X, Y, r(.85), 0, TAU); g.fillStyle = W.isi; g.fill(); g.stroke();
    hero.isi = dekati(hero.isi, .16 + hero.mm / 600 * .68, dt, 1.6);
    const ya = Y + r(.58) - r(1.16) * hero.isi;
    g.save(); g.beginPath(); g.arc(X, Y, r(.58), 0, TAU); g.fillStyle = W.kartu; g.fill(); g.clip();
    const goyang = m.x > -900 ? jepit((m.x - X) / R, -1, 1) * 5 : 0;
    g.translate(X, 0); g.rotate(goyang * Math.PI / 900); g.translate(-X, 0);
    gelombang(g, X - R, X + R, ya - 6, Y + R, t * .8 + 2, 7, R * .8); g.fillStyle = W.air2; g.fill();
    gelombang(g, X - R, X + R, ya, Y + R, t, 6, R * .65); g.fillStyle = W.air; g.fill();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2;
    hero.riak = hero.riak.filter(o => (o.u += dt) < 1.1); for (const o of hero.riak) { g.globalAlpha = 1 - o.u / 1.1; g.beginPath(); g.ellipse(o.x, o.y, 6 + o.u * 46, 2 + o.u * 13, 0, 0, TAU); g.stroke() } g.globalAlpha = 1;
    g.restore();
    g.strokeStyle = W.garis; g.lineWidth = 1.5; g.beginPath(); g.arc(X, Y, r(.58), 0, TAU); g.stroke(); g.globalAlpha = .6; g.beginPath(); g.arc(X, Y, r(.43), 0, TAU); g.stroke(); g.globalAlpha = 1;
    /* hujan jatuh, pecah jadi riak di permukaan */
    if (Math.random() < dt * (3 + hero.mm / 18)) { const x = X + (Math.random() * 2 - 1) * r(.5); hero.tetes.push({ x, y: Y - Math.sqrt(R * R - (x - X) ** 2), v: 240 + Math.random() * 140 }) }
    g.strokeStyle = W.air; g.lineWidth = 2.4; g.lineCap = 'round';
    hero.tetes = hero.tetes.filter(o => { o.y += o.v * dt; if (m.x > -900) { const d = Math.hypot(o.x - m.x, o.y - m.y); if (d < 46) o.x += (o.x < m.x ? -1 : 1) * (46 - d) * dt * 9 } if (o.y > ya) { if (hero.riak.length < 14) hero.riak.push({ x: o.x, y: ya + 4 + Math.random() * 14, u: 0 }); return false } g.beginPath(); g.moveTo(o.x, o.y - 13); g.lineTo(o.x, o.y); g.stroke(); return true });
    [[1, .1, 10, 2.5, W.aksen], [1, -.07, 5, 3.3, W.garis], [.58, .22, 7, 4.7, W.aksen], [.58, -.16, 7, 3.1, W.aksen], [.85, .13, 5, .6, W.air]].forEach(([k, v, b, a, c]) => { const s = a + t * v; bulat(g, X + Math.cos(s) * r(k), Y + Math.sin(s) * r(k), b, c) });
  });
  p.addEventListener('pointerdown', () => { for (let i = 0; i < 12; i++) hero.tetes.push({ x: m.x + (Math.random() - .5) * 60, y: Math.min(m.y, m.Y) - Math.random() * 80, v: 300 }) });
}

/* ---------- kolam riak: sentuh untuk membuat riak ---------- */
{
  let R = [], jeda = 0, lx = 0;
  const m = kanvas(el('riak'), (g, w, h, t, dt) => {
    jeda -= dt; if (jeda < 0) { jeda = 1 + Math.random(); R.push({ x: w * (.15 + Math.random() * .7), y: h * (.3 + Math.random() * .5), u: 0 }) }
    if (m.x > 0 && m.y > 0 && m.y < h && Math.abs(m.x - lx) > 26) { lx = m.x; R.push({ x: m.x, y: m.y, u: 0 }) }
    R = R.filter(o => (o.u += dt) < 2.6); g.strokeStyle = W.aksen; g.lineWidth = 1.6;
    for (const o of R) for (let k = 0; k < 3; k++) { const u = o.u - k * .28; if (u <= 0) continue; g.globalAlpha = jepit(1 - u / 2.2) * .7; g.beginPath(); g.ellipse(o.x, o.y, u * 52, u * 20, 0, 0, TAU); g.stroke() } g.globalAlpha = 1;
  });
}

/* ---------- kalkulator ---------- */
const K = { koef: .9 };
{
  const tb = [el('tb1'), el('tb2')], tp = [el('tp1'), el('tp2')];
  const pilih = i => tb.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; tp[k].hidden = k !== i });
  tb.forEach((b, i) => { b.addEventListener('click', () => pilih(i)); b.addEventListener('keydown', e => { if (/Arrow(Left|Right)/.test(e.key)) { pilih(1 - i); tb[1 - i].focus() } }) });
  const R = ['hujan', 'atap', 'orang', 'cadang'];
  const hitung = () => {
    const [hj, at, or, cd] = R.map(i => +el(i).value); R.forEach(i => { const e = el(i); e.style.setProperty('--p', (e.value - e.min) / (e.max - e.min) * 100 + '%') });
    const pk = $$('#pakai :checked').reduce((a, e) => a + +e.value, 0), air = hj * at * K.koef, hari = pk * or, butuh = hari * 30, cukup = butuh ? Math.min(air / butuh * 100, 100) : 0, tangki = hari ? Math.ceil(hari * cd / 500) * 500 : 0;
    el('o-hujan').textContent = hj + ' mm'; el('o-atap').textContent = at + ' m²'; el('o-orang').textContent = or + ' orang'; el('o-cadang').textContent = cd + ' hari'; el('o-pakai').textContent = pk + ' L';
    Object.assign(K, { hj, at, or, air, cukup, tangki });
    keAngka(el('r1'), Math.round(air)); keAngka(el('r2'), Math.round(cukup)); keAngka(el('r3'), tangki);
    el('c1').textContent = fmt(air / 1000, 1) + ' m³'; el('c2').textContent = `Butuh ${fmt(butuh)} L`; el('c3').textContent = fmt(tangki / 200, 1) + ' drum';
    el('r1t').textContent = `Dari atap ${at} m² dengan hujan ${hj} mm.`;
    el('r2t').textContent = !butuh ? 'Pilih setidaknya satu pemakaian di tab Pemakaian.' : air > butuh ? `Lebih ${fmt(air - butuh)} liter. Alirkan luapannya ke sumur resapan atau biopori.` : 'Belum berlebih. Siapkan sumber air lain dan tetap pasang saluran luapan.';
    el('r3t').textContent = `Untuk ${or} orang selama ${cd} hari tanpa hujan. Satu drum berisi 200 liter.`; segar();
  };
  R.forEach(i => el(i).addEventListener('input', hitung)); el('pakai').addEventListener('change', hitung); satuPilih(el('bahan'), b => { K.koef = +b.dataset.k; hitung() });
  const gbr = {
    atap: (() => { let D = [], lv = 0; return (g, w, h, t, dt) => {
      const l = campur(w * .3, w * .62, jepit((K.at - 10) / 290)), x = w / 2, y = h * .5; lv = dekati(lv, jepit(K.air / 60000) ** .5, dt, 3);
      if (Math.random() < dt * K.hj / 9) D.push({ x: x + (Math.random() - .5) * l, y: -8 }); g.strokeStyle = W.air; g.lineWidth = 2; g.lineCap = 'round';
      D = D.filter(o => { o.y += dt * 260; const a = y - h * .2 * (1 - Math.abs(o.x - x) / (l / 2)); if (o.y > a) return false; g.beginPath(); g.moveTo(o.x, o.y - 9); g.lineTo(o.x, o.y); g.stroke(); return true });
      g.fillStyle = W.isi; g.fillRect(x - l * .4, y, l * .8, h - y); gelombang(g, x - l * .4, x + l * .4, h - (h - y) * lv, h, t, 3, 50); g.fillStyle = W.air; g.fill();
      g.beginPath(); g.moveTo(x - l / 2, y); g.lineTo(x, y - h * .2); g.lineTo(x + l / 2, y); g.closePath(); g.fillStyle = W.aksen; g.fill(); } })(),
    penuh: (() => { let lv = 0; return (g, w, h, t, dt) => { lv = dekati(lv, K.cukup / 100, dt, 3); const r = Math.min(w, h) * .29, x = w / 2, y = h * .64; g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = W.isi; g.fill(); g.clip(); gelombang(g, x - r, x + r, y + r - 2.1 * r * lv, y + r, t, 4, r * 1.3); g.fillStyle = W.air; g.fill(); g.restore(); g.lineWidth = 5; g.strokeStyle = W.tipis; g.beginPath(); g.arc(x, y, r + 8, 0, TAU); g.stroke(); g.strokeStyle = W.aksen; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r + 8, -TAU / 4, -TAU / 4 + TAU * Math.max(.001, lv)); g.stroke() } })(),
    drum: (() => { let n = 0; return (g, w, h, t, dt) => { n = dekati(n, K.tangki / 200, dt, 5); const jm = Math.max(1, K.tangki / 200), kol = Math.ceil(Math.sqrt(jm * 1.5)), br = Math.ceil(jm / kol), s = Math.min((w - 40) / kol, (h - 74) / br, 46), x0 = (w - s * kol) / 2; for (let i = 0; i < Math.ceil(n - .02); i++) { const f = jepit(n - i), x = x0 + i % kol * s, y = h - 14 - (Math.floor(i / kol) + 1) * s, a = s * .82; g.beginPath(); g.roundRect(x, y + s - a, a, a, s * .14); g.fillStyle = W.isi; g.fill(); g.save(); g.clip(); gelombang(g, x, x + a, y + s - a * .88 * f, y + s, t + i, s * .03, s); g.fillStyle = W.air; g.fill(); g.restore(); g.strokeStyle = W.aksen; g.lineWidth = Math.min(2, s * .06); g.stroke() } } })()
  };
  $$('.hasil canvas').forEach(c => kanvas(c, gbr[c.dataset.g])); hitung();
}

/* ---------- wilayah ---------- */
const wil = PETA.kec.map(([nama, kab, lo, la, kelas, garis], i) => ({ nama, kab, lo, la, kelas, garis, i, tipe: 'kec' }));
const kabup = [...Map.groupBy ? Map.groupBy(wil, w => w.kab) : wil.reduce((m, w) => m.set(w.kab, [...(m.get(w.kab) || []), w]), new Map())].map(([nama, a]) => ({ nama: nama.startsWith('Kota') ? nama : 'Kabupaten ' + nama, pendek: nama, lo: a.reduce((s, w) => s + w.lo, 0) / a.length, la: a.reduce((s, w) => s + w.la, 0) / a.length, tipe: 'kab' }));
const kabLengkap = k => k.startsWith('Kota') ? k : 'Kabupaten ' + k;

/* ---------- cuaca ---------- */
const cu = { hari: [], i: 0, kini: null, nomor: 0 };
const ketCuaca = c => c === 0 ? 'Cerah' : c <= 2 ? 'Cerah berawan' : c === 3 ? 'Berawan' : c <= 48 ? 'Berkabut' : c <= 57 ? 'Gerimis' : c <= 67 || c >= 80 && c <= 82 ? 'Hujan' : c >= 95 ? 'Badai petir' : 'Tidak diketahui';
const saranHari = r => r == null ? 'Data curah hujan tidak tersedia.' : r === 0 ? 'Tidak ada hujan yang diperkirakan. Tetap perhatikan perubahan cuaca.' : r < 5 ? 'Hujan relatif ringan. Siapkan perlengkapan hujan jika beraktivitas di luar.' : r < 20 ? 'Hujan mulai meningkat. Periksa saluran air dan waspadai genangan.' : r < 50 ? 'Hujan cukup tinggi. Periksa drainase dan tingkatkan kewaspadaan terhadap genangan.' : 'Hujan diperkirakan sangat tinggi. Waspadai potensi banjir dan pantau informasi resmi.';
const pilihHari = i => {
  if (!cu.hari.length) return; i = jepit(i, 0, cu.hari.length - 1); cu.i = i; const h = cu.hari[i], s = el('hari'); s.value = i; s.style.setProperty('--p', i / (cu.hari.length - 1) * 100 + '%');
  const nm = new Date(h.tgl + 'T00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }); s.setAttribute('aria-valuetext', nm);
  el('g-hari').textContent = nm; el('g-judul').textContent = i ? `Siap untuk ${nm.split(',')[0]}` : 'Siap untuk hari ini'; el('g-saran').textContent = saranHari(h.mm); h.mm == null ? el('g-mm').textContent = '–' : keAngka(el('g-mm'), h.mm, 1);
  el('hari-').disabled = !i; el('hari+').disabled = i === cu.hari.length - 1; segar();
};
const ambilCuaca = async w => {
  const no = ++cu.nomor, nama = w.tipe === 'kec' ? `${w.nama}, ${kabLengkap(w.kab)}` : w.nama; el('w-nama').textContent = nama; el('w-ket').textContent = 'Memuat'; el('w-jam').textContent = 'Mengambil data cuaca.';
  $$('#lain button').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === w.nama));
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?' + new URLSearchParams({ latitude: w.la.toFixed(3), longitude: w.lo.toFixed(3), current: 'temperature_2m,precipitation,weather_code,wind_speed_10m', hourly: 'precipitation', daily: 'precipitation_sum', forecast_days: 7, timezone: 'Asia/Jakarta' }), { signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw 0; const d = await r.json(), c = d.current; if (no !== cu.nomor) return; cu.kini = c;
    el('w-ket').textContent = ketCuaca(c.weather_code); el('w-jam').textContent = `Data pukul ${c.time.slice(11).replace(':', '.')} WIB dari Open-Meteo`;
    keAngka(el('w-hujan'), c.precipitation ?? 0, 1); keAngka(el('w-suhu'), c.temperature_2m, 1); keAngka(el('w-angin'), c.wind_speed_10m, 1);
    cu.hari = d.daily.time.map((tgl, i) => ({ tgl, mm: d.daily.precipitation_sum[i], a: 0 }));
    const m = Math.max(0, d.hourly.time.findIndex(t => t > c.time.slice(0, 13) + ':00')), jam = d.hourly.time.slice(m, m + 24).map((t, i) => [t.slice(11, 13), d.hourly.precipitation[m + i] ?? 0]), mk = Math.max(2, ...jam.map(j => j[1]));
    el('jam').innerHTML = jam.map(([j, v]) => `<div><div class="k"><i style="height:0" data-h="${(v / mk * 88).toFixed(0)}"></i><span>${fmt(v, 1)}</span></div>${j}.00</div>`).join(''); el('jam').scrollLeft = 0; requestAnimationFrame(() => requestAnimationFrame(() => $$('#jam i').forEach(e => e.style.height = e.dataset.h + '%')));
    pilihHari(0);
  } catch { if (no !== cu.nomor) return; el('w-ket').textContent = 'Gagal memuat'; el('w-jam').textContent = 'Data cuaca belum bisa diambil. Periksa internet, lalu pilih wilayah lagi.'; cu.kini = null; cu.hari = []; ['w-hujan', 'w-suhu', 'w-angin', 'g-mm'].forEach(i => el(i).textContent = '–'); el('jam').textContent = ''; el('g-hari').textContent = 'Prakiraan 7 hari'; el('g-saran').textContent = 'Prakiraan belum tersedia.' }
};
{
  const L = ['Kota Bandung', 'Kota Bogor', 'Kota Depok', 'Kota Bekasi', 'Kota Cirebon', 'Kota Sukabumi', 'Kota Tasikmalaya', 'Kota Cimahi', 'Kota Banjar'];
  el('lain').innerHTML = L.map(n => `<button type="button" data-n="${n}" aria-pressed="false"><span class="k"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-kota"/></svg></span>${n.slice(5)}</button>`).join('');
  el('lain').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ambilCuaca(kabup.find(k => k.nama === b.dataset.n)) });
  el('hari').addEventListener('input', e => pilihHari(+e.target.value)); el('hari-').addEventListener('click', () => pilihHari(cu.i - 1)); el('hari+').addEventListener('click', () => pilihHari(cu.i + 1));
  const o = kanvas(el('orbit'), (g, w, h, t, dt) => {
    const R = Math.min(w, h) * .385, X = w / 2, Y = h / 2 - (w > 330 && innerWidth > 860 ? 18 : innerWidth > 860 ? 10 : 22); o.titik = [];
    g.strokeStyle = W.garis; g.lineWidth = 1.5; for (const k of [1, .76, .52]) { g.beginPath(); g.arc(X, Y, R * k, 0, TAU); g.stroke() }
    const H = cu.hari, mk = Math.max(10, ...H.map(x => x.mm || 0)), n = 7, pil = H[cu.i];
    g.font = '600 14px Onest,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    H.forEach((x, i) => {
      const s = -TAU / 4 + i / n * TAU, on = i === cu.i; x.a = dekati(x.a, (x.mm || 0) / mk, dt, 4); const r0 = R * .52, r1 = r0 + (R - r0) * x.a;
      g.strokeStyle = on ? W.aksen : W.air; g.lineCap = 'round'; g.lineWidth = on ? 11 : 7; g.beginPath(); g.moveTo(X + Math.cos(s) * r0, Y + Math.sin(s) * r0); g.lineTo(X + Math.cos(s) * r1, Y + Math.sin(s) * r1); g.stroke();
      const px = X + Math.cos(s) * R, py = Y + Math.sin(s) * R, dk = Math.hypot(m0().x - px, m0().y - py) < 26; bulat(g, px, py, on ? 21 : dk ? 19 : 16, on ? W.aksen : W.kartu); if (!on) { g.strokeStyle = W.garis; g.lineWidth = 1.5; g.stroke() }
      g.fillStyle = on ? '#fff' : W.tinta; g.font = '600 12.500px Onest,sans-serif'; g.fillText(new Date(x.tgl + 'T00:00').toLocaleDateString('id-ID', { weekday: 'short' }), px, py + .5); o.titik.push([px, py]);
    });
    const s = t * .5; bulat(g, X + Math.cos(s) * R * .76, Y + Math.sin(s) * R * .76, 5, W.aksen);
    g.save(); g.beginPath(); g.arc(X, Y, R * .49, 0, TAU); g.fillStyle = W.kartu; g.fill(); g.clip(); o.lv = dekati(o.lv || 0, pil ? jepit((pil.mm || 0) / 50) : 0, dt, 3); gelombang(g, X - R, X + R, Y + R * .49 - R * .98 * o.lv, Y + R, t, 4, R * .8); g.fillStyle = W.air2; g.fill(); g.restore();
    g.fillStyle = W.tinta; g.font = `650 ${Math.round(R * .22)}px Onest,sans-serif`; g.fillText(pil && pil.mm != null ? fmt(pil.mm, 1) : '–', X, Y - 6); g.font = '500 14px Onest,sans-serif'; g.fillText('mm', X, Y + R * .17);
  }); function m0() { return o }
  el('orbit').addEventListener('click', e => { const r = e.target.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let k = -1, d = 44; (o.titik || []).forEach(([a, b], i) => { const z = Math.hypot(a - x, b - y); if (z < d) { d = z; k = i } }); if (k >= 0) pilihHari(k) });
  const gbr = {
    hujan: (() => { let D = []; return (g, w, h, t, dt) => { const v = cu.kini?.precipitation || 0; if (v && Math.random() < dt * Math.min(60, 8 + v * 12)) D.push({ x: Math.random() * w, y: 0 }); g.strokeStyle = W.air; g.lineWidth = 2.200; g.lineCap = 'round'; D = D.filter(o => { o.y += dt * 150; if (o.y > h - 6) return false; g.beginPath(); g.moveTo(o.x, o.y - 8); g.lineTo(o.x, o.y); g.stroke(); return true }); gelombang(g, 0, w, h - 7, h, t, v ? 3 : 1.5, 50); g.fillStyle = W.air; g.fill() } })(),
    suhu: (() => { let a = 0; return (g, w, h, t, dt) => { a = dekati(a, cu.kini ? jepit((cu.kini.temperature_2m - 10) / 30) : 0, dt, 3); const y = h - 16; g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = W.tipis; g.beginPath(); g.moveTo(8, y); g.lineTo(w - 8, y); g.stroke(); const x = campur(8, w - 8, a), q = g.createLinearGradient(8, 0, w - 8, 0); q.addColorStop(0, W.air); q.addColorStop(.55, '#ecb83e'); q.addColorStop(1, '#d65448'); g.strokeStyle = q; g.beginPath(); g.moveTo(8, y); g.lineTo(x, y); g.stroke(); bulat(g, x, y, 9 + Math.sin(t * 2.4) * 1.2, W.tinta) } })(),
    angin: (g, w, h, t) => { const v = cu.kini?.wind_speed_10m || 0; g.strokeStyle = W.aksen; g.lineWidth = 2.400; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const p = w * .34, x = ((t * (12 + v * 7) * (1 + i * .22) + i * 47) % (w + p)) - p, y = 10 + i * (h - 18) / 3.4; g.beginPath(); for (let k = 0; k <= 14; k++) { const a = x + p * k / 14; g.lineTo(a, y + Math.sin(a / 13 + t) * 2.600) } g.stroke() } }
  };
  $$('.tigac canvas').forEach(c => kanvas(c, gbr[c.dataset.w]));

  /* pencarian */
  const inp = el('kota'), ul = el('saran'); let H = [], k = 0;
  const tutup = () => { ul.hidden = true; inp.setAttribute('aria-expanded', false); inp.removeAttribute('aria-activedescendant') };
  const tanda = i => { k = i; $$('li', ul).forEach((l, j) => { l.setAttribute('aria-selected', j === i); if (j === i) { l.scrollIntoView({ block: 'nearest' }); inp.setAttribute('aria-activedescendant', l.id) } }) };
  const ambil = w => { inp.value = w.nama; tutup(); ambilCuaca(w); if (w.tipe === 'kec') pilihKec(w.i, true) };
  const cari = () => {
    const q = inp.value.trim().toLowerCase(); if (q.length < 2) return tutup(); const nilai = n => { const s = n.toLowerCase(); return s === q ? 0 : s.startsWith(q) ? 1 : s.includes(' ' + q) ? 2 : s.includes(q) ? 3 : 9 };
    H = [...kabup, ...wil].map(w => [nilai(w.nama), w]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 8).map(x => x[1]);
    ul.replaceChildren(...(H.length ? H.map((w, i) => { const l = document.createElement('li'); l.id = 's' + i; l.setAttribute('role', 'option'); l.textContent = w.nama; const s = document.createElement('span'); s.textContent = w.tipe === 'kec' ? 'Kecamatan di ' + kabLengkap(w.kab) : 'Kabupaten atau kota'; l.append(s); l.addEventListener('pointerdown', e => { e.preventDefault(); ambil(w) }); return l }) : [Object.assign(document.createElement('li'), { textContent: 'Wilayah tidak ditemukan. Coba nama lain.' })]));
    ul.hidden = false; inp.setAttribute('aria-expanded', true); if (H.length) tanda(0);
  };
  inp.addEventListener('input', cari); inp.addEventListener('focus', cari); inp.addEventListener('blur', tutup);
  inp.addEventListener('keydown', e => { if (e.key === 'Escape') return tutup(); if (ul.hidden || !H.length) return; if (e.key === 'ArrowDown') { e.preventDefault(); tanda((k + 1) % H.length) } if (e.key === 'ArrowUp') { e.preventDefault(); tanda((k + H.length - 1) % H.length) } if (e.key === 'Enter') { e.preventDefault(); ambil(H[k]) } });
}

/* ---------- peta ---------- */
let pilihKec;
{
  const c = el('kanvas'), g = c.getContext('2d'), img = [0, 1, 2, 3].map(i => { if (!i) return null; const m = new Image; m.onload = () => gambar(); m.src = `banjir-${i}.png`; return m });
  wil.forEach(w => { const p = w.p = new Path2D; w.x0 = w.y0 = 1e9; w.x1 = w.y1 = -1e9; for (const r of w.garis) { for (let i = 0; i < r.length; i += 2) { p[i ? 'lineTo' : 'moveTo'](r[i], r[i + 1]); w.x0 = Math.min(w.x0, r[i]); w.x1 = Math.max(w.x1, r[i]); w.y0 = Math.min(w.y0, r[i + 1]); w.y1 = Math.max(w.y1, r[i + 1]) } p.closePath() } });
  const B = [20, 92, 1788, 1458]; let V = { x: 904, y: 775, s: .4 }, pas = .4, kelas = 0, pil = wil.findIndex(w => w.nama === 'Dayeuhkolot'), hov = -1, anim = 0, w = 0, h = 0, antre = 0, seret = null;
  const gambar = () => { if (antre) return; antre = requestAnimationFrame(() => { antre = 0; lukisPeta() }) };
  const lukisPeta = () => {
    const d = Math.min(devicePixelRatio || 1, 2); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d) }
    const s = V.s * d; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(s, 0, 0, s, c.width / 2 - V.x * s, c.height / 2 - V.y * s);
    g.fillStyle = '#fbfcfd'; wil.forEach(k => g.fill(k.p)); g.imageSmoothingEnabled = V.s < 1.4; for (const i of [1, 2, 3]) if ((!kelas || kelas === i) && img[i].complete) g.drawImage(img[i], 0, 0, PETA.w, PETA.h);
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(28,42,60,.3)'; g.lineWidth = .7 / V.s; wil.forEach(k => g.stroke(k.p));
    if (hov >= 0) { g.fillStyle = 'rgba(15,111,134,.22)'; g.fill(wil[hov].p); g.strokeStyle = W.aksen; g.lineWidth = 1.6 / V.s; g.stroke(wil[hov].p) }
    const p = wil[pil]; g.strokeStyle = '#fff'; g.lineWidth = 5.5 / V.s; g.stroke(p.p); g.strokeStyle = W.tinta; g.lineWidth = 2.6 / V.s; g.stroke(p.p);
    g.setTransform(d, 0, 0, d, 0, 0); if (hov >= 0) { const k = wil[hov]; g.font = '600 15px Onest,sans-serif'; const t = k.nama, lb = g.measureText(t).width + 22, x = jepit((k.x0 + k.x1) / 2 * V.s + w / 2 - V.x * V.s - lb / 2, 8, w - lb - 8), y = Math.max(8, k.y0 * V.s + h / 2 - V.y * V.s - 38); g.beginPath(); g.roundRect(x, y, lb, 31, 16); g.fillStyle = W.tinta; g.fill(); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(t, x + 11, y + 16) }
  };
  const batas = v => { v.s = jepit(v.s, pas, 6); const mx = w / 2 / v.s, my = h / 2 / v.s; v.x = B[2] - B[0] < 2 * mx ? 904 : jepit(v.x, B[0] + mx - 40, B[2] - mx + 40); v.y = B[3] - B[1] < 2 * my ? 775 : jepit(v.y, B[1] + my - 40, B[3] - my + 40); c.classList.toggle('dekat', v.s > pas * 1.05); return v };
  const ke = (x, y, s) => { const a = { ...V }, b = batas({ x, y, s }), t0 = performance.now(); cancelAnimationFrame(anim); if (!gerak) { V = b; return gambar() } const f = t => { const p = jepit((t - t0) / 650), q = 1 - (1 - p) ** 3; V = { x: campur(a.x, b.x, q), y: campur(a.y, b.y, q), s: campur(a.s, b.s, q) }; lukisPeta(); if (p < 1) anim = requestAnimationFrame(f) }; anim = requestAnimationFrame(f) };
  const kena = (x, y) => { const a = (x - w / 2) / V.s + V.x, b = (y - h / 2) / V.s + V.y; g.setTransform(1, 0, 0, 1, 0, 0); return wil.findIndex(k => a >= k.x0 && a <= k.x1 && b >= k.y0 && b <= k.y1 && g.isPointInPath(k.p, a, b)) };
  const isiInfo = i => { const k = wil[i]; el('p-nama').textContent = k.nama; el('p-kab').textContent = kabLengkap(k.kab); $$('#p-batang li').forEach((l, j) => { const v = k.kelas[2 - j]; $('b', l).textContent = v + '%'; $('i', l).style.setProperty('--v', v) }) };
  pilihKec = (i, dekat) => { pil = i; isiInfo(i); const k = wil[i]; if (dekat) ke((k.x0 + k.x1) / 2, (k.y0 + k.y1) / 2, Math.max(V.s, Math.min(w / (k.x1 - k.x0), h / (k.y1 - k.y0)) * .3)); else gambar() };
  const pos = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }, jari = new Map;
  c.addEventListener('pointerdown', e => { jari.set(e.pointerId, pos(e)); cancelAnimationFrame(anim); const P = [...jari.values()]; seret = { p: pos(e), v: { ...V }, j: 0, d: P.length > 1 ? Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]) : 0 }; c.setPointerCapture(e.pointerId) });
  c.addEventListener('pointermove', e => {
    const p = pos(e); if (seret && jari.has(e.pointerId)) { jari.set(e.pointerId, p); const P = [...jari.values()]; if (P.length > 1) { V = batas({ ...seret.v, s: seret.v.s * Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]) / (seret.d || 1) }); seret.j = 99 } else { const dx = p[0] - seret.p[0], dy = p[1] - seret.p[1]; seret.j = Math.max(seret.j, Math.hypot(dx, dy)); if (seret.j > 5) { c.classList.add('seret'); V = batas({ x: seret.v.x - dx / V.s, y: seret.v.y - dy / V.s, s: V.s }) } } hov = -1; return gambar() }
    if (e.pointerType !== 'mouse') return; const i = kena(...p); if (i !== hov) { hov = i; isiInfo(i < 0 ? pil : i); gambar() }
  });
  const lepas = (e, batal) => { const s = seret; jari.delete(e.pointerId); if (!jari.size) { seret = null; c.classList.remove('seret') } else if (s) { seret = { p: [...jari.values()][0], v: { ...V }, j: 99, d: 0 } } if (!batal && s && s.j <= 5) { const i = kena(...pos(e)); if (i >= 0) pilihKec(i) } };
  c.addEventListener('pointerup', e => lepas(e)); c.addEventListener('pointercancel', e => lepas(e, true)); c.addEventListener('pointerleave', () => { if (hov >= 0) { hov = -1; isiInfo(pil); gambar() } });
  c.addEventListener('dblclick', e => { const p = pos(e); ke((p[0] - w / 2) / V.s + V.x, (p[1] - h / 2) / V.s + V.y, V.s * 2) });
  c.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); V = batas({ ...V, s: V.s * Math.exp(-e.deltaY / 300) }); gambar() }, { passive: false });
  el('z+').addEventListener('click', () => ke(V.x, V.y, V.s * 1.8)); el('z-').addEventListener('click', () => ke(V.x, V.y, V.s / 1.8)); satuPilih(el('kelas'), b => { kelas = +b.dataset.k; gambar() });
  el('p-cuaca').addEventListener('click', () => { ambilCuaca(wil[pil]); el('kota').value = wil[pil].nama; el('cuaca').scrollIntoView() });
  new ResizeObserver(() => { const awal = !w || V.s <= pas * 1.02; w = c.clientWidth; h = c.clientHeight; pas = Math.min((w - 24) / (B[2] - B[0]), (h - 24) / (B[3] - B[1])); if (awal) V.s = pas; V = batas(V); lukisPeta() }).observe(c); isiInfo(pil);
}
ambilCuaca(kabup.find(k => k.nama === 'Kota Bandung'));

/* ---------- edukasi ---------- */
const EDU = [
  ['Tangkap', 'Pasang talang yang cukup miring di tepi atap. Pastikan atap bersih dan talang tidak bocor.', 'talang', 'Talang dan pipa pembuangan di tepi atap', ['Pastikan atap tidak mengandung bahan berbahaya.', 'Bersihkan talang secara berkala dari daun dan kotoran.', 'Periksa kemiringan talang agar air mengalir ke penampungan.'], 'Talang yang tersumbat atau atap yang kotor dapat membawa sampah dan kontaminan ke dalam air tampungan.'],
  ['Saring', 'Pasang saringan daun di mulut talang. Buang air hujan pertama yang membawa debu dari atap.', 'daun', 'Air hujan tertahan di atas daun', ['Pasang saringan untuk menahan daun dan kotoran besar.', 'Buang aliran hujan pertama setelah periode kering. Istilahnya first flush.', 'Bersihkan saringan secara berkala agar aliran tidak terhambat.'], 'Saringan daun saja tidak membuat air hujan aman diminum. Mikroorganisme dan zat kimia masih mungkin ada.'],
  ['Simpan', 'Pakai tangki tertutup yang tidak tembus cahaya, dengan kasa di lubang udaranya.', 'tangki2', 'Deretan tangki hitam penampung air', ['Gunakan tangki yang tertutup dan tidak tembus cahaya.', 'Lindungi lubang masuk dan ventilasi dari nyamuk.', 'Bersihkan tangki dan periksa kondisinya secara berkala.'], 'Tangki yang terbuka atau jarang dibersihkan dapat menjadi tempat nyamuk berkembang dan menurunkan kualitas air.'],
  ['Gunakan', 'Pakai untuk menyiram tanaman, mencuci, dan toilet. Untuk minum dan memasak, olah dan uji dulu.', 'siram', 'Gembor hijau untuk menyiram tanaman', ['Dahulukan air hujan lama sebelum menambah yang baru.', 'Beri tanda pada keran bahwa ini bukan air minum.', 'Alirkan luapan ke sumur resapan atau biopori.'], 'Meminum air hujan tampungan tanpa pengolahan dan uji kualitas yang sesuai dapat membahayakan kesehatan.']];
const masuk = e => { if (gerak) e.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }) };
{
  const L = el('langkah'); L.innerHTML = EDU.map((e, i) => `<button class="kotak" type="button" aria-pressed="${!i}"><em>${i + 1}</em><span style="margin:0;color:inherit"><b>${e[0]}</b><span>${e[1]}</span></span></button>`).join('');
  const isi = i => { const e = EDU[i]; el('adegan').dataset.l = i; el('e-judul').textContent = `Tips langkah ${e[0].toLowerCase()}`; el('e-tips').innerHTML = e[4].map(x => `<li>${x}</li>`).join(''); el('e-salah').textContent = e[5]; const f = el('e-foto'); f.src = `foto/${e[2]}.webp`; f.alt = e[3]; [el('e-tips'), el('e-salah'), f].forEach(masuk) };
  satuPilih(L, b => isi([...L.children].indexOf(b))); isi(0);
  el('rintik').innerHTML = Array.from({ length: 22 }, (_, i) => { const x = 120 + i * 13.5, y = 70 + i * 37 % 46; return `<line x1="${x}" y1="${y}" x2="${x - 3}" y2="${y + 15}" style="--d:${-(i * .37 % .9).toFixed(2)}s"/>` }).join('');
}

/* ---------- kualitas air ---------- */
const GUNA = [
  ['Siram tanaman dan cuci lantai', 'Saringan kasar dan first flush sudah memadai.', [['First flush', 'Membuang aliran hujan pertama yang membilas atap.'], ['Saringan kasar', 'Menahan daun, ranting, dan kotoran besar.']], 'Pastikan air tidak tercampur bahan kimia atau limbah. Untuk tanaman pangan, perhatikan kualitas airnya.', .45],
  ['Toilet dan cuci pakaian', 'Tambah pengendapan dan filter pasir agar lebih jernih.', [['First flush', 'Membuang aliran hujan pertama dari atap.'], ['Saringan kasar', 'Menahan daun dan kotoran besar.'], ['Pengendapan', 'Mengurangi partikel yang terbawa air.'], ['Filter pasir', 'Mengurangi partikel halus agar lebih jernih.']], 'Pisahkan jaringan air hujan dari jaringan air minum.', .75],
  ['Mandi', 'Perlu filtrasi lebih lengkap dan disinfeksi.', [['First flush', 'Membuang aliran hujan pertama dari atap.'], ['Saringan kasar', 'Menahan daun, ranting, dan kotoran.'], ['Pengendapan dan filtrasi', 'Mengurangi partikel dan kotoran dalam air.'], ['Disinfeksi', 'Mengendalikan mikroorganisme dengan metode yang sesuai.']], 'Air mandi harus memenuhi syarat kualitas. Filtrasi dan disinfeksinya perlu dirancang dan dipantau dengan benar.', .9],
  ['Minum dan memasak', 'Hanya setelah diolah dan diuji kualitasnya.', [['First flush', 'Membuang aliran hujan pertama yang membilas atap.'], ['Saringan kasar', 'Menahan daun, ranting, dan kotoran besar.'], ['Pengendapan', 'Partikel halus turun ke dasar wadah.'], ['Filter pasir dan karbon aktif', 'Mengurangi partikel, bau, dan zat tertentu.'], ['Disinfeksi', 'Klorin atau sinar UV untuk mengendalikan mikroorganisme.']], 'Air konsumsi wajib memenuhi standar air minum dan diuji di laboratorium. Konsultasikan pengolahannya dengan pihak kesehatan setempat.', 1]];
{
  let n = 5, jernih = 1, P = [];
  const L = el('guna'); L.innerHTML = GUNA.map((e, i) => `<button class="kotak" type="button" aria-pressed="${i === 3}"><span style="margin:0;color:inherit"><b>${e[0]}</b><span>${e[1]}</span></span></button>`).join('');
  const isi = i => { const e = GUNA[i]; n = e[2].length; jernih = e[4]; P = []; const t = el('tahap'); t.style.setProperty('--n', n); t.innerHTML = e[2].map(([a, b], k) => `<li><b>${k + 1}. ${a}</b><span>${b}</span></li>`).join(''); el('q-catat').textContent = e[3];[...t.children].forEach(masuk); segar() };
  satuPilih(L, b => isi([...L.children].indexOf(b)));
  const warna = u => `rgb(${[[150, 128, 92], [120, 196, 218]].reduce((a, b) => a.map((v, i) => Math.round(campur(v, b[i], u * jernih))))})`;
  kanvas(el('pipa'), (g, w, h, t, dt) => {
    const y0 = h * .28, y1 = h * .8, q = g.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= n; i++) { q.addColorStop(jepit((i + .42) / n - .06), warna(i / n)); q.addColorStop(jepit((i + .5) / n + .04), warna((i + 1 > n ? n : i + 1) / n)) }
    gelombang(g, 0, w, y0, y1, t, 4, 90); g.fillStyle = q; g.fill();
    if (Math.random() < dt * 16 || P.length < 8) P.push({ x: -8, y: campur(y0 + 12, y1 - 8, Math.random()), r: 2 + Math.random() * 4.500, v: 34 + Math.random() * 28, k: 1 + Math.floor(Math.random() ** .8 * n / jernih), j: 0 });
    P = P.filter(o => { const pintu = (o.k - .5) / n * w; if (o.x >= pintu - o.r - 5 && o.k <= n) { o.j += dt; o.y += dt * 60; return o.y < y1 - o.r ? (bulat(g, o.x, o.y, o.r, '#6d5637'), true) : o.j < 4 && (o.y = y1 - o.r, bulat(g, o.x, o.y, o.r, '#6d5637'), true) } o.x += o.v * dt; o.y += Math.sin(t * 2 + o.r * 9) * .2; bulat(g, o.x, o.y, o.r, '#6d5637'); return o.x < w + 8 });
    for (let i = 0; i < n; i++) { const x = (i + .5) / n * w; g.strokeStyle = W.tinta; g.lineWidth = 2.500; g.setLineDash([3, Math.max(3, 9 - i * 1.6)]); g.beginPath(); g.moveTo(x, y0 - 16); g.lineTo(x, y1); g.stroke(); g.setLineDash([]); bulat(g, x, y0 - 22, 14, W.aksen); g.fillStyle = '#fff'; g.font = '650 14px Onest,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, x, y0 - 21.500) }
    g.fillStyle = W.garis; g.fillRect(0, y1, w, 2);
  }); isi(3);
}

/* ---------- resapan ---------- */
const RES = {
  sempit: { gembur: ['Lubang biopori dan area hijau', 'Lahan terbatas dengan tanah yang mudah meresapkan air dapat memakai lubang biopori dan area hijau kecil.', [1, 2], 'biopori', ['Pilih titik yang tidak mengganggu aktivitas.', 'Periksa kondisi tanah dan kedalaman air tanah.', 'Jauhkan dari septic tank dan sumber pencemaran.']], lempung: ['Tampungan air dan saluran drainase', 'Tanah lempung cenderung lambat meresapkan air. Pertimbangkan penampungan sementara dan pengaturan aliran.', [0, 1], 'bak', ['Pertimbangkan penampungan sementara.', 'Perhatikan kemampuan tanah meloloskan air.', 'Evaluasi tanah sebelum membuat fasilitas resapan.']] },
  sedang: { gembur: ['Sumur resapan dan area hijau', 'Lahan sedang dengan tanah yang mudah meresapkan air dapat mempertimbangkan sumur resapan dan area hijau.', [0, 2], 'sumur', ['Periksa daya resap tanah terlebih dahulu.', 'Pilih lokasi yang aman dari fondasi bangunan.', 'Jauhkan dari septic tank dan sumber pencemaran.']], lempung: ['Kolam tampungan dan taman hijau', 'Gabungan penampungan air dan tanaman dapat mengurangi limpasan permukaan.', [0, 2], 'kolam', ['Sediakan area untuk menampung limpasan.', 'Pakai tanaman yang sesuai kondisi lingkungan.', 'Jangan mengandalkan resapan tanpa pengujian tanah.']] },
  luas: { gembur: ['Kolam retensi dan ruang terbuka hijau', 'Lahan luas dapat menampung limpasan hujan sekaligus menyediakan ruang hijau.', [0, 2], 'kolam', ['Pilih area penampungan yang aman.', 'Perhatikan arah aliran air di sekitar lahan.', 'Sediakan saluran limpasan yang terkendali.']], lempung: ['Kolam retensi atau embung', 'Di lahan luas dengan tanah yang lambat meresap, penampungan sementara dapat dipertimbangkan.', [0], 'kolam', ['Pertimbangkan kapasitas penampungan air.', 'Perhatikan kestabilan tanah dan kondisi lereng.', 'Rencanakan saluran keluar air yang aman.']] }
};
{
  const S = { luas: 'sempit', tanah: 'gembur', lv: 0, P: [] };
  const isi = () => { const r = RES[S.luas][S.tanah]; S.b = r[3]; S.P = []; S.lv = 0; el('s-judul').textContent = r[0]; el('s-isi').textContent = r[1]; $$('.resap .b .cip').forEach((c, i) => c.classList.toggle('on', r[2].includes(i))); el('s-catat').innerHTML = r[4].map(x => `<li>${x}</li>`).join(''); [el('s-judul'), el('s-isi'), el('s-catat')].forEach(masuk); segar() };
  satuPilih(el('luas'), b => { S.luas = b.dataset.v; isi() }); satuPilih(el('tanah'), b => { S.tanah = b.dataset.v; isi() }); isi();
  const butir = Array.from({ length: 260 }, (_, i) => [i * .6180339 % 1, i * .7548776 % 1, i * .33 % 1]);
  kanvas(el('lahan'), (g, w, h, t, dt) => {
    const gem = S.tanah === 'gembur', Y = h * .52, lz = { sempit: .2, sedang: .32, luas: .5 }[S.luas], zx = Math.max(w * .47, w * .72 - w * lz / 2), zl = w * lz, u = Math.min(1, w / 620);
    g.fillStyle = '#dfeaf1'; g.fillRect(0, 0, w, Y); g.fillStyle = gem ? '#c9b08c' : '#a98467'; g.fillRect(0, Y, w, h); for (const [a, b, c] of butir) { const y = Y + 12 + b * (h - Y - 14); gem ? bulat(g, a * w, y, 1.500 + c * 3.500, c > .5 ? '#b4976f' : '#dcc7a6') : (g.fillStyle = 'rgba(90,58,38,.28)', g.fillRect(a * w, y, 16 + c * 22, 2.200)) }
    /* rumah, talang, tangki */
    const rx = w * .05, rl = w * .23, ry = Y - 84 * u - 14; g.fillStyle = W.kartu; g.fillRect(rx + 8, ry, rl - 16, Y - ry); g.fillStyle = '#b5553f'; g.beginPath(); g.moveTo(rx - 6, ry + 2); g.lineTo(rx + rl / 2, ry - 48 * u - 8); g.lineTo(rx + rl + 6, ry + 2); g.closePath(); g.fill(); g.fillStyle = '#cfe3ec'; g.fillRect(rx + rl * .2, ry + 22 * u, 28 * u, 28 * u); g.fillStyle = '#8a6a50'; g.fillRect(rx + rl * .58, Y - 50 * u, 27 * u, 50 * u);
    const tx = w * .325, tl = Math.max(38, w * .085), ty = Y - 72 * u - 8; g.strokeStyle = W.redup; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(rx + rl + 3, ry + 5); g.lineTo(tx + tl / 2, ry + 5); g.lineTo(tx + tl / 2, ty); g.stroke();
    g.save(); g.beginPath(); g.roundRect(tx, ty, tl, Y - ty, 8); g.fillStyle = W.kartu; g.fill(); g.clip(); gelombang(g, tx, tx + tl, ty + 11, Y, t, 2.500, 40); g.fillStyle = W.air; g.fill(); g.restore(); g.strokeStyle = W.aksen; g.lineWidth = 2.500; g.beginPath(); g.roundRect(tx, ty, tl, Y - ty, 8); g.stroke();
    /* fasilitas */
    g.fillStyle = '#6f9c72'; g.fillRect(0, Y - 5, w, 9); S.lv = dekati(S.lv, gem ? .45 : .82, dt, .7); const lub = [], dl = { biopori: 78, sumur: 108, kolam: 58, bak: 46 }[S.b] * Math.max(.72, u);
    if (S.b === 'biopori') for (let i = 0; i < 4; i++) lub.push([zx + zl * (i + .5) / 4 - 6, 12]); else if (S.b === 'sumur') lub.push([zx + zl / 2 - 32 * u, 64 * u]); else lub.push([zx, zl]);
    for (const [x, l] of lub) { g.save(); g.beginPath(); S.b === 'kolam' ? (g.moveTo(x, Y - 5), g.quadraticCurveTo(x + l * .1, Y + dl, x + l * .35, Y + dl), g.lineTo(x + l * .65, Y + dl), g.quadraticCurveTo(x + l * .9, Y + dl, x + l, Y - 5)) : g.rect(x, Y - 5, l, dl + 5); g.closePath(); g.fillStyle = S.b === 'kolam' ? '#eef4f7' : '#7d6149'; g.fill(); g.clip(); gelombang(g, x, x + l, Y + dl - (dl - 8) * S.lv, Y + dl + 4, t, 2.500, 60); g.fillStyle = W.air; g.fill(); g.restore(); if (S.b === 'sumur' || S.b === 'bak') { g.strokeStyle = '#b5553f'; g.lineWidth = 6; g.setLineDash(S.b === 'sumur' ? [11, 4] : []); g.beginPath(); g.moveTo(x, Y - 6); g.lineTo(x, Y + dl); if (S.b === 'bak') g.lineTo(x + l, Y + dl); else g.moveTo(x + l, Y + dl); g.lineTo(x + l, Y - 6); g.stroke(); g.setLineDash([]) } }
    /* luapan mengalir dan meresap */
    const ax = tx + tl, bx = lub[0][0] + Math.min(12, lub[0][1] / 2), py = Y - 22; g.strokeStyle = W.redup; g.lineWidth = 7; g.beginPath(); g.moveTo(ax, py - 22); g.lineTo(ax + 10, py - 22); g.lineTo(ax + 10, py); g.lineTo(S.b === 'biopori' ? lub[3][0] + 6 : bx, py); g.lineTo(S.b === 'biopori' ? lub[3][0] + 6 : bx, Y - 8); g.stroke(); g.strokeStyle = '#8fdcf0'; g.lineWidth = 3; g.setLineDash([4, 10]); g.lineDashOffset = -t * 42; g.stroke(); g.setLineDash([]);
    if (Math.random() < dt * (gem ? 30 : 5)) { const [x, l] = lub[Math.floor(Math.random() * lub.length)], s = Math.random() < .5 && S.b !== 'kolam'; S.P.push({ x: s ? x + (Math.random() < .5 ? 0 : l) : x + l * (.25 + Math.random() * .5), y: Y + dl * (s ? .6 + Math.random() * .4 : 1), vx: s ? (Math.random() - .5) * 34 : (Math.random() - .5) * 10, u: 0 }) }
    S.P = S.P.filter(o => { o.u += dt * (gem ? .42 : .25); o.y += dt * (gem ? 26 : 6); o.x += o.vx * dt; g.globalAlpha = jepit(1 - o.u); bulat(g, o.x, o.y, 3, '#2d86a6'); g.globalAlpha = 1; return o.u < 1 && o.y < h });
    if (S.b !== 'bak') for (let i = 0; i < (S.luas === 'luas' ? 5 : 3); i++) { const x = Math.min(w - 12, zx + zl + 12 + i * 17), a = Math.sin(t * 1.4 + i) * 3; if (x > w - 10) break; g.strokeStyle = '#4d7d50'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, Y - 4); g.quadraticCurveTo(x, Y - 18, x + a, Y - 30 - i % 2 * 9); g.stroke(); bulat(g, x + a, Y - 32 - i % 2 * 9, 8, '#5d9962') }
  });
}

/* ---------- alur kota dan gelombang ajakan ---------- */
kanvas(el('alur'), (g, w, h, t) => { const y = 16, k = (w + 24) / 4; g.strokeStyle = W.garis; g.lineWidth = 2; g.beginPath(); g.moveTo(10, y); g.lineTo(w, y); g.stroke(); g.save(); g.beginPath(); g.rect(10, 0, w, h); g.clip(); for (let i = 0; i < 16; i++) bulat(g, 10 + (t * 70 + i * w / 16) % w, y, 3.500, W.air); g.restore(); for (let i = 0; i < 4; i++) bulat(g, 10 + i * k, y, 9 + Math.max(0, Math.sin(t * 2 - i * 1.2)) * 3, W.aksen) });
{
  const c = $('#ajak canvas'), N = 90, a = new Float32Array(N), v = new Float32Array(N); let D = [];
  const m = kanvas(c, (g, w, h, t, dt) => {
    const yy = x => h * .1 - Math.sin(x / w * TAU * .95 - .1 + Math.sin(t * .25) * .25) * h * .052 + (p => campur(a[Math.floor(p)], a[Math.min(N - 1, Math.floor(p) + 1)], p % 1))(jepit(x / w) * (N - 1));
    if (m.x > 0 && m.y > 0 && m.y < h * .4) { const i = Math.round(jepit(m.x / w) * (N - 1)); v[i] += ((m.lx ?? m.x) - m.x) * .5 } m.lx = m.x;
    for (let k = 0; k < 3; k++) { for (let i = 1; i < N - 1; i++) v[i] = (v[i] + (a[i - 1] + a[i + 1] - 2 * a[i]) * .22 - a[i] * .004) * .985; for (let i = 1; i < N - 1; i++) a[i] = jepit(a[i] + v[i] * .3, -26, 26); for (let i = 1; i < N - 1; i++) { v[i] += (v[i - 1] + v[i + 1] - 2 * v[i]) * .2; a[i] += (a[i - 1] + a[i + 1] - 2 * a[i]) * .12 } }
    gelombang(g, w * .45, w, h * .085, h * .4, t * .4, 10, w * .6); g.fillStyle = W.isi; g.fill();
    g.save(); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) g.lineTo(x, yy(x)); g.lineTo(w, yy(w)); g.lineTo(w, h); g.closePath(); g.fillStyle = '#1d2a3c'; g.fill(); g.clip();
    const X = w / 2, Y = h * .56, R = Math.min(w * .3, 340); g.strokeStyle = '#8ea6bd'; g.lineWidth = 2; [1, 1.14, 1.24].forEach((k, i) => { g.globalAlpha = .55 - i * .18; g.beginPath(); g.arc(X, Y, R * k, 0, TAU); g.stroke() }); g.globalAlpha = .3; g.beginPath(); g.moveTo(0, Y); g.lineTo(X - R * 1.24, Y); g.moveTo(X + R * 1.24, Y); g.lineTo(w, Y); g.stroke(); g.globalAlpha = 1;
    bulat(g, X + Math.cos(t * .3) * R, Y + Math.sin(t * .3) * R, 6, W.air2); bulat(g, X + Math.cos(-t * .2 + 2) * R * 1.24, Y + Math.sin(-t * .2 + 2) * R * 1.24, 5, W.air); g.restore();
    if (Math.random() < dt * 7) D.push({ x: Math.random() * w, y: -10 }); g.strokeStyle = W.air; g.lineWidth = 2.200; g.lineCap = 'round'; D = D.filter(o => { o.y += dt * 190; const y = yy(o.x); if (o.y > y) { v[Math.round(o.x / w * (N - 1))] += 9; return false } g.beginPath(); g.moveTo(o.x, o.y - 10); g.lineTo(o.x, o.y); g.stroke(); return true });
  });
  el('ajak').addEventListener('pointerdown', () => { v[Math.round(jepit(m.x / m.c.clientWidth) * (N - 1))] += 40 });
}
document.fonts?.ready.then(segar);
