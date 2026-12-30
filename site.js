const V = JSON.parse(document.getElementById('veri').textContent), $ = s => document.querySelector(s);
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ara = (a, b, t) => a + (b - a) * t;
const sade = matchMedia('(prefers-reduced-motion: reduce)').matches;
const resim = u => { const i = new Image(); i.src = u; return i; };
const TURUNCU = '#ff7a2f', TURKUAZ = '#2fc4c6';

function sec(kutu, is) {
  $(kutu).addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    $(kutu).querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    is(b.dataset.i ?? b.dataset.id);
  });
}
function tuval(c, enCok) {
  const r = Math.min(devicePixelRatio || 1, enCok), W = c.clientWidth, H = c.clientHeight;
  if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); }
  const x = c.getContext('2d');
  x.setTransform(r, 0, 0, r, 0, 0);
  return [x, W, H];
}
function kapla(x, im, W, H, z = 1, cx = W / 2, cy = H / 2) {
  if (!im?.naturalWidth) return;
  const k = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z, w = im.naturalWidth * k, h = im.naturalHeight * k;
  x.drawImage(im, cx - w / 2, cy - h / 2, w, h);
}

/* ---- Logo açılışı: sekmede bir kez oynar; tuş, dokunma ya da kaydırma geçer. Üstteki logoya basınca yeniden oynar ---- */
const gir = $('#giris'), girV = $('#giris-v'), kok = document.documentElement;
let girS = 0;
function girKapat() {
  clearTimeout(girS);
  if (!kok.classList.contains('giris')) return;
  gir.classList.add('sol-git');
  girS = setTimeout(() => { kok.classList.remove('giris'); gir.classList.remove('sol-git'); girV.pause(); }, 500);
}
function girOyna() {
  clearTimeout(girS);
  gir.classList.remove('sol-git');
  kok.classList.add('giris');
  try { sessionStorage.giris = 1; } catch { /* gizli sekme */ }
  girV.currentTime = 0;
  girV.play().catch(girKapat);
  girS = setTimeout(girKapat, 3000);               /* video hiç başlamazsa bekletme */
}
girV.addEventListener('playing', () => { clearTimeout(girS); girS = setTimeout(girKapat, 6000); });
for (const o of ['ended', 'error']) girV.addEventListener(o, girKapat);
gir.addEventListener('click', girKapat);
for (const o of ['keydown', 'wheel', 'touchmove']) addEventListener(o, girKapat, { passive: true });
$('.marka').addEventListener('click', () => { if (!sade) girOyna(); });
if (kok.classList.contains('giris')) girOyna();

/* ---- Açılış afişi: takım ve arka plan fareyle ayrı ayrı kayar ---- */
const afis = $('.afis');
if (!sade) afis.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  afis.style.setProperty('--x', (.5 - e.clientX / innerWidth).toFixed(3));
});
/* ---- Maç filmi: ekrandayken oynar ---- */
const film = $('#film'), filmD = $('#film-d');
let dur = sade;
const filmYaz = () => { filmD.textContent = dur ? 'Videoyu oynat' : 'Videoyu durdur'; };
filmD.addEventListener('click', () => { dur = !dur; filmYaz(); dur ? film.pause() : film.play(); });
new IntersectionObserver(l => { l[0].isIntersecting && !dur ? film.play().catch(() => {}) : film.pause(); }, { threshold: .25 }).observe(film);
filmYaz();

/* ---- Ajanı çevir ---- */
const don = $('#don'), aci = $('#aci'), kisi = $('.kisi');
let ajan = 10, kare = 0, donT = 0;
function dondur(k) {
  kare = ((k % 24) + 24) % 24;
  const i = Math.round(kare) % 24;
  don.style.setProperty('--yer', `${i % 6 * 20}% ${Math.floor(i / 6) * 100 / 3}%`);
  aci.value = i;
}
function tamTur() {
  cancelAnimationFrame(donT);
  if (sade) return dondur(0);
  const b = performance.now(), f = z => { const t = kis((z - b) / 1200); dondur(24 * (1 - (1 - t) ** 3)); if (t < 1) donT = requestAnimationFrame(f); };
  donT = requestAnimationFrame(f);
}
function ajanSec(i, tur) {
  ajan = i;
  const im = resim(`g/don${i}.webp`);
  im.onload = () => { if (ajan !== i) return; don.style.aspectRatio = V.d[i]; don.style.setProperty('--im', `url(${im.src})`); dondur(0); if (tur) tamTur(); };
}
new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); ajanSec(ajan, true); } }, { rootMargin: '100px' }).observe(kisi);
aci.addEventListener('input', () => { cancelAnimationFrame(donT); dondur(+aci.value); });
kisi.addEventListener('pointerdown', e => {
  if (e.target === aci) return;
  cancelAnimationFrame(donT);
  const x0 = e.clientX, k0 = kare, tas = z => dondur(k0 + (z.clientX - x0) / 13), bit = () => { kisi.removeEventListener('pointermove', tas); };
  kisi.setPointerCapture(e.pointerId);
  kisi.addEventListener('pointermove', tas);
  kisi.addEventListener('pointerup', bit, { once: true });
  kisi.addEventListener('pointercancel', bit, { once: true });
});
sec('.secici', d => {
  const a = V.a[+d];
  $('#a-ad').textContent = a.ad;
  $('#a-rol').textContent = a.rol;
  $('#a-yet').replaceChildren(...a.y.map(([, ad, ne]) => {
    const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span');
    b.textContent = ad; s.textContent = ne + '.'; li.append(b, s);
    return li;
  }));
  ajanSec(+d, true);
});
sec('.liste', i => {
  $('#h-res').src = `g/harita${i}.webp`;
  $('#h-res').alt = V.h[i][0] + ' haritası';
  $('#h-ne').textContent = V.h[i][1];
});

/* ---- Atış poligonu ---- */
const at = $('#atis'), psil = $('#p-sil'), arka = resim('g/harita0.webp');
let S = V.s.tufek, mermi = 30, dolT = 0, sonAtis = 0, tepme = 0, basili = false, nis = [.5, .5], hedef = [], iz = [], alev = 0, basla = 0, atilan = 0, yeni = 0, gorunur = false, once = 0;
let ses, sesAcik = true; const tampon = {};
const PARCA = { yan: ['cik_yan', 'tak_yan', 'kur_yan'], av: ['cik_av', 'fisek0', 'kur_pompa'] };
const parca = () => PARCA[S.sinif] || ['cik_tufek', 'tak_tufek', 'kur_tufek'];
const getir = ad => tampon[ad] ||= fetch(`s/${ad}.mp3`).then(r => r.arrayBuffer()).then(b => { tampon[ad] = b; }).catch(() => { delete tampon[ad]; });
const hazirla = () => [S.id + 0, S.id + 1, ...parca()].forEach(getir);
async function cal(ad, gec = 0, guc = .5) {
  if (!sesAcik) return;
  ses ||= new AudioContext();
  if (ses.state === 'suspended') ses.resume();
  await getir(ad);
  let b = tampon[ad];
  if (b instanceof Promise) { await b; b = tampon[ad]; }
  if (b instanceof ArrayBuffer) { tampon[ad] = ses.decodeAudioData(b).then(z => { tampon[ad] = z; }); await tampon[ad]; b = tampon[ad]; }
  if (!(b instanceof AudioBuffer)) return;
  const k = ses.createBufferSource(), g = ses.createGain();
  k.buffer = b; g.gain.value = guc; k.connect(g).connect(ses.destination); k.start(ses.currentTime + gec);
}
function kur() {
  hedef = [0, 1, 2, 3, 4].map(i => ({ x: .1 + i * .165 + Math.random() * .1, y: .5 + Math.random() * .26, d: 0 }));
  basla = atilan = 0; iz = [];
}
const hBoy = (h, W, H) => Math.min(W * .1, H * .24) * (.55 + (h.y - .5) * 2.1) * (W < 760 ? 1.7 : 1);
function yaz() { $('#p-mermi').textContent = dolT ? 'Dolduruyor' : `${mermi} / ${S.sarjor}`; }
function doldur() {
  if (dolT || mermi === S.sarjor) return;
  const [a, b, c] = parca(), t = S.dolum;
  dolT = performance.now() + t * 1000; yaz();
  cal(a, t * .1); cal(b, t * .55); cal(c, t * .82);
}
function ates(otomatik) {
  const z = performance.now();
  if (dolT || z - sonAtis < S.ara * 1000 - 4) return;
  if (!mermi) return doldur();
  sonAtis = z; mermi--; atilan++; basla ||= z; alev = z;
  cal(S.id + (atilan & 1), 0, S.id === 'golge' || S.id === 'sessiz' ? .35 : .5);
  const W = at.clientWidth, H = at.clientHeight, pk = H / 55;                    /* bir derece kaç piksel */
  let hx = nis[0] * W, hy = nis[1] * H;
  if (otomatik) { const h = hedef.find(h => !h.d); if (h) { hx = h.x * W; hy = h.y * H - hBoy(h, W, H) * .5; } }
  hy -= tepme * pk;
  const [say, ac] = S.sacma.length ? S.sacma : [1, S.sac];
  for (let i = 0; i < say; i++) {
    const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * ac * pk, x = hx + Math.cos(a) * r, y = hy + Math.sin(a) * r;
    const v = hedef.filter(h => !h.d).sort((a, b) => b.y - a.y).find(h => { const b = hBoy(h, W, H), X = (x - h.x * W) / b, Y = (h.y * H - y) / b; return Math.abs(X) < .42 && Y > 0 && Y < 1 && (Y < .37 || (X / .42) ** 2 + ((Y - .37) / .63) ** 2 < 1); });
    if (v) v.d = z; else iz.push([x / W, y / H]);
  }
  if (iz.length > 90) iz.splice(0, iz.length - 90);
  tepme = Math.min(tepme + S.tepme * .9, 9);
  if (hedef.every(h => h.d) && !yeni) {
    const sn = ((z - basla) / 1000).toFixed(1).replace('.', ',');
    $('#p-sonuc').textContent = `5 hedef, ${sn} saniye, ${atilan} atış`; yeni = z + 1300;
  }
  yaz(); if (!mermi) doldur();
}
function dongu(z) {
  if (!gorunur) return;
  requestAnimationFrame(dongu);
  const dt = Math.min(.05, (z - once) / 1000); once = z;
  if (dolT && z >= dolT) { dolT = 0; mermi = S.sarjor; yaz(); }
  if (yeni && z > yeni) { yeni = 0; kur(); }
  if (basili && S.oto) ates();
  if (z - sonAtis > S.ara * 1000 * .7) tepme = Math.max(0, tepme - dt * 14);
  const [x, W, H] = tuval(at, 2), kay = sade ? 0 : tepme * H / 55 * .5;
  kapla(x, arka, W, H, 1.12, W / 2, H / 2 + kay);
  x.fillStyle = 'rgb(14 24 34/.28)'; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgb(14 24 34/.85)';
  for (const [a, b] of iz) { x.beginPath(); x.arc(a * W, b * H + kay, 2.4, 0, 7); x.fill(); }
  for (const h of [...hedef].sort((a, b) => a.y - b.y)) {
    const b = hBoy(h, W, H), k = h.d ? 1 - kis((z - h.d) / 160) : 1;
    if (k <= 0) continue;
    x.save(); x.translate(h.x * W, h.y * H + kay); x.fillStyle = 'rgb(0 0 0/.4)'; x.beginPath(); x.ellipse(0, 0, b * .5, b * .07, 0, 0, 7); x.fill();
    x.scale(b, b * k);
    for (const y of [-1, 1]) { x.fillStyle = y < 0 ? TURUNCU : TURKUAZ; x.beginPath(); x.moveTo(y * .025, 0); x.lineTo(y * .42, 0); x.lineTo(y * .42, -.37); x.bezierCurveTo(y * .42, -.65, y * .25, -.88, y * .025, -1); x.fill(); }
    x.restore();
  }
  const nx = nis[0] * W, ny = nis[1] * H, b = 5 + tepme * 3 + (S.sacma.length ? S.sacma[1] * H / 55 : 0);
  for (const [r, k] of [['#0e1822', 4], ['#fff', 2]]) { x.strokeStyle = r; x.lineWidth = k; x.beginPath(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { x.moveTo(nx + i * b, ny + j * b); x.lineTo(nx + i * (b + 9), ny + j * (b + 9)); } x.stroke(); }
  psil.style.transform = `translateX(${kis(1 - (z - sonAtis) / 110) * 14}px) rotate(${sade ? 0 : tepme * 1.5}deg)`;
  if (z - alev < 45) {
    const c = at.getBoundingClientRect(), r = psil.getBoundingClientRect(), fx = r.left - c.left, fy = r.top - c.top + r.height * .3, g = x.createRadialGradient(fx, fy, 0, fx, fy, W * .05);
    g.addColorStop(0, 'rgb(255 240 200/.95)'); g.addColorStop(.3, 'rgb(255 150 60/.7)'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(fx - W * .06, fy - W * .06, W * .12, W * .12);
  }
}
const nisan = e => { const r = at.getBoundingClientRect(); nis = [kis((e.clientX - r.left) / r.width), kis((e.clientY - r.top) / r.height)]; };
at.addEventListener('pointermove', nisan);
at.addEventListener('pointerdown', e => { if (e.button) return; nisan(e); basili = true; ates(); });
for (const o of ['pointerup', 'pointercancel', 'blur']) addEventListener(o, () => { basili = false; });
$('#p-ates').addEventListener('click', () => ates(true));
$('#p-dol').addEventListener('click', doldur);
$('#p-ses').addEventListener('click', e => { sesAcik = !sesAcik; e.target.setAttribute('aria-pressed', sesAcik); e.target.textContent = sesAcik ? 'Ses açık' : 'Ses kapalı'; });
sec('.raf', id => {
  S = V.s[id]; mermi = S.sarjor; dolT = 0; tepme = 0; kur(); yeni = 0; hazirla();
  psil.src = `g/s_${id}.webp`; $('#p-ad').textContent = S.ad; $('#p-sonuc').textContent = 'Beş hedefi vur'; yaz();
  $('.poligon').scrollIntoView({ behavior: sade ? 'auto' : 'smooth', block: 'start' });
});
kur(); yaz();
new IntersectionObserver(l => { const g = l[0].isIntersecting; if (g && !gorunur) { gorunur = true; once = performance.now(); hazirla(); requestAnimationFrame(dongu); } gorunur = g; }).observe(at);

/* Android'de Android düğmesi öne geçer */
if (/Android/.test(navigator.userAgent)) $('#i-win').before($('#i-and'));

/* Fragman: basınca açılır, kapanınca durur */
{
  const d = $('#fragman'), v = d.querySelector('video');
  $('#fr-ac').addEventListener('click', () => { d.showModal(); v.play().catch(() => {}); });
  d.addEventListener('click', e => { if (e.target !== v) { v.pause(); d.close(); } });
  d.addEventListener('cancel', () => v.pause());
  d.addEventListener('close', () => { v.pause(); v.currentTime = 0; });
}
