// ============================================================
//  SESSIONS – hier werden alle Sessions gepflegt.
//  Neue Session: einfach oben in SESSIONS einen Eintrag ergänzen.
//  Nächste Session ankündigen: NEXT_SESSION ausfüllen (sonst null).
// ============================================================

// WhatsApp-Kanal: Link eintragen, dann erscheint der Button automatisch (leer = ausgeblendet)
const WHATSAPP_CHANNEL = '';

// DJs: Name, Instagram (optional), Foto (optional, Hochformat 4:5)
const DJS = {
  langella: { name: 'LANGELLA',            ig: 'https://www.instagram.com/langella.wav', photo: 'assets/djs/langella.jpg' },
  soeren:   { name: 'sœren',               ig: 'https://www.instagram.com/soerenoffiziell/', photo: 'assets/djs/soeren.jpg' },
  hiasi:    { name: 'HIASI',               ig: '', photo: 'assets/djs/hiasi.jpg' },
  louisg:   { name: 'LOUIS G',             ig: '', photo: 'assets/djs/louisgi.jpg' },
  nell:     { name: 'NELL',                ig: '', photo: 'assets/djs/nell.jpg' },
  riss:     { name: 'RISS',                ig: '', photo: 'assets/djs/riss.jpg' },
  voyage:   { name: 'VOYAGE DE VALENTIN',  ig: '', photo: 'assets/djs/voyage.jpg' },
  doch:     { name: 'DOCH',                ig: '', photo: 'assets/djs/doch.jpg' },
  yekiza:   { name: 'YEKIZA',              ig: 'https://www.instagram.com/yekiza.ofc/', photo: 'assets/djs/yekiza.jpg' },
  jubaa:    { name: 'JUBAA',               ig: '', photo: 'assets/djs/jubaa.jpg' },
  gyanni:   { name: 'GYANNI',              ig: '', photo: 'assets/djs/gyanni.jpg' },
  fabian:   { name: 'FABIAN VANBRUNSWICK', ig: '', photo: 'assets/djs/fabian.jpg' },
  naughtilus: { name: 'NAUGHTILUS',        ig: '', photo: '' },
  egmn:     { name: 'EGMN',                ig: '', photo: 'assets/djs/egmn.jpg' },
  noma:     { name: 'NOMA(DE)',            ig: '', photo: 'assets/djs/noma.jpg', duo: true },
};

// Beispiel für eine angekündigte Session:
// const NEXT_SESSION = {
//   name: 'Session 004', date: '2027-01-24', time: '22:00', venue: 'Transit Rooftop',
//   lineup: [['langella', 'soeren']], tickets: 'https://…', guestlist: 'https://…',
// };
const NEXT_SESSION = null;

// Medien-Helfer: clipSet('003', 5) -> v1…v5.mp4 mit Standbild, photoSet('003', 18) -> p01…p18.jpg (+ Vorschau -t.jpg)
const clipSet = (id, n) => Array.from({ length: n }, (_, i) => ({ src: `assets/sessions/${id}/v${i + 1}.mp4`, poster: `assets/sessions/${id}/v${i + 1}.jpg` }));
const photoSet = (id, n) => Array.from({ length: n }, (_, i) => `assets/sessions/${id}/p${String(i + 1).padStart(2, '0')}.jpg`);

// Line-up: jedes Paar ['dj1', 'dj2'] = FACE2FACE. Ein einzelner Eintrag ['dj'] = Duo, das gegeneinander spielt.
const SESSIONS = [
  { id: '003', name: 'Session 003', date: '2026-11-21', venue: '749 Studio',
    lineup: [['noma'], ['gyanni', 'fabian']], sets: [], photos: photoSet('003', 18), videos: clipSet('003', 5), preview: 'assets/reel/s3-noma' },
  { id: 'secret', name: 'Secret Session', date: '2026-11-14', venue: null, secret: true,
    lineup: [['naughtilus', 'doch'], ['langella', 'egmn'], ['soeren', 'hiasi']], sets: [], photos: [], videos: clipSet('secret', 3), preview: 'assets/reel/sec-soeren' },
  { id: '002', name: 'Session 002', date: '2026-09-05', venue: 'Transit Rooftop',
    lineup: [['voyage', 'langella'], ['doch', 'soeren'], ['yekiza', 'jubaa']], sets: [], photos: photoSet('002', 11), videos: clipSet('002', 3), preview: 'assets/reel/s2-yekiza-jubaa' },
  {
    id: '001', name: 'Session 001', date: '2026-07-24', venue: 'Transit Rooftop',
    lineup: [['nell', 'riss'], ['langella', 'soeren'], ['hiasi', 'louisg']],
    sets: [
      { yt: 'z5qOrVJyJCA', title: 'LANGELLA vs. sœren', thumb: 'assets/img/yt-z5qOrVJyJCA.jpg' },
      { yt: '4zYheXYQF0Q', title: 'HIASI vs. LOUIS G', thumb: 'assets/img/yt-4zYheXYQF0Q.jpg' },
    ],
    photos: [],
    videos: clipSet('001', 5),
    preview: 'assets/reel/s1-hiasi-louisg',
  },
];

// ------------------------------------------------------------
//  Darstellung (ab hier muss normalerweise nichts geändert werden)
// ------------------------------------------------------------
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = (iso) => {
  const lang = document.documentElement.lang === 'de' ? 'de-DE' : 'en-GB';
  return new Intl.DateTimeFormat(lang, { day: '2-digit', month: lang === 'de-DE' ? '2-digit' : 'short', year: 'numeric' }).format(new Date(iso + 'T12:00:00'));
};

// Line-up-Karte: Vorderseite Name, Rückseite Foto + Instagram (dreht sich bei Hover/Tippen)
const djCard = (key) => {
  const d = DJS[key] || { name: key };
  const back = `
    <span class="dj__back">
      ${d.photo ? `<img src="${esc(d.photo)}" alt="${esc(d.name)}" loading="lazy">` : ''}
      ${d.ig ? `<a class="dj__ig" href="${esc(d.ig)}" target="_blank" rel="noopener">Instagram ↗</a>` : ''}
    </span>`;
  const flip = !!(d.photo || d.ig);
  return `<button type="button" class="dj${flip ? '' : ' dj--static'}" aria-label="${esc(d.name)}">
      <span class="dj__inner">
        <span class="dj__front"><span class="dj__name">${esc(d.name)}</span>${flip ? `<span class="dj__hint">${esc(t('lineup.flip'))}</span>` : ''}</span>
        ${flip ? back : ''}
      </span>
    </button>`;
};
const vsRow = (pair) => pair.length === 1
  ? `<div class="vs vs--duo">${djCard(pair[0])}<span class="vs__duo">${esc(t('lineup.duo'))}</span></div>`
  : `<div class="vs">${djCard(pair[0])}<span class="vs__mark" aria-label="versus">VS</span>${djCard(pair[1])}</div>`;

// Nächste Session (falls angekündigt) in die Event-Karte schreiben
function renderNext() {
  const body = document.querySelector('.event__body');
  if (!NEXT_SESSION || !body) return;
  const n = NEXT_SESSION;
  body.innerHTML = `
    <span class="event__no">${esc(n.name)}</span>
    <h3 class="event__title">${esc(fmtDate(n.date))}${n.time ? ' · ' + esc(n.time) : ''}</h3>
    <ul class="event__meta">
      <li><span>${esc(t('events.location'))}</span>${esc(n.venue || 'TBA')}</li>
    </ul>
    ${(n.lineup || []).map(vsRow).join('')}
    <div class="event__actions">
      ${n.tickets ? `<a href="${esc(n.tickets)}" target="_blank" rel="noopener" class="btn">${esc(t('events.tickets'))}</a>` : ''}
      ${n.guestlist ? `<a href="${esc(n.guestlist)}" target="_blank" rel="noopener" class="btn btn--ghost">${esc(t('events.guestlist'))}</a>` : ''}
    </div>`;
  bindDjCards(body);
}

// Timeline der vergangenen Sessions
function renderTimeline() {
  const ol = document.getElementById('timeline');
  if (!ol) return;
  ol.innerHTML = SESSIONS.map(s => `
    <li class="${s.secret ? 'is-secret' : ''}">
      <button type="button" class="timeline__btn" data-session="${esc(s.id)}">
        <span class="timeline__date">${esc(fmtDate(s.date))}</span>
        <span class="timeline__name">${esc(s.name)}</span>
        <span class="timeline__place">${esc(s.venue || t('events.secret'))}</span>
        <span class="timeline__meta">${[s.videos.length ? `${s.videos.length} ${esc(t('meta.clips'))}` : '', s.photos.length ? `${s.photos.length} ${esc(t('meta.photos'))}` : ''].filter(Boolean).join(' · ')}</span>
        <span class="timeline__go" aria-hidden="true">→</span>
      </button>
    </li>`).join('');
  ol.querySelectorAll('[data-session]').forEach(b => b.addEventListener('click', () => openSession(b.dataset.session)));
  bindPreview(ol);
}

// Detailansicht einer Session
const sheet = document.getElementById('session-sheet');
let openId = null;
function openSession(id) {
  const s = SESSIONS.find(x => x.id === id);
  if (!s || !sheet) return;
  openId = id;
  const parts = [];
  parts.push(`<h4 class="sheet__h">Line-up</h4>`);
  parts.push(s.lineup.length ? s.lineup.map(vsRow).join('') : `<p class="sheet__empty">${esc(t('sheet.noLineup'))}</p>`);
  if (s.sets.length) {
    parts.push(`<h4 class="sheet__h">Sets</h4><div class="sheet__sets">` + s.sets.map(x => `
      <button type="button" class="set" data-yt="${esc(x.yt)}">
        <span class="set__thumb"><img src="${esc(x.thumb)}" alt="" loading="lazy"><span class="set__play">▶</span></span>
        <span class="set__title">${esc(x.title)}</span>
      </button>`).join('') + `</div>`);
  }
  if ((s.videos || []).length) {
    parts.push(`<h4 class="sheet__h">${esc(t('sheet.clips'))}</h4><div class="sheet__videos">` +
      s.videos.map(v => `<button type="button" class="clip" data-src="${esc(v.src)}" aria-label="Play clip">
        <img src="${esc(v.poster)}" alt="" loading="lazy"><span class="set__play">▶</span></button>`).join('') + `</div>`);
  }
  if (s.photos.length) {
    parts.push(`<h4 class="sheet__h">${esc(t('sheet.photos'))}</h4><div class="sheet__photos">` +
      s.photos.map((p, i) => `<button type="button" class="photo" data-i="${i}"><img src="${esc(p.replace(/\.jpg$/, '-t.jpg'))}" alt="${esc(s.name)}" loading="lazy"></button>`).join('') + `</div>`);
  }
  sheet.querySelector('.sheet__body').innerHTML = `
    ${s.preview ? `<div class="sheet__cover"><video src="${esc(s.preview)}.mp4" poster="${esc(s.preview)}.jpg" autoplay muted loop playsinline disablepictureinpicture aria-hidden="true"></video></div>` : ''}
    <p class="eyebrow">${esc(fmtDate(s.date))}</p>
    <h3 class="sheet__title ${s.secret ? 'is-secret' : ''}">${esc(s.name)}</h3>
    <p class="sheet__venue">${esc(s.venue || t('events.secret'))}</p>
    ${parts.join('')}`;
  bindDjCards(sheet);
  bindSets(sheet);
  bindClips(sheet);
  sheet.querySelectorAll('.photo').forEach(b => b.addEventListener('click', () => {
    const list = s.photos.map((src, i) => ({ src, alt: s.name, el: sheet.querySelectorAll('.photo')[i] }));
    openLightbox(list, +b.dataset.i);
  }));
  if (!sheet.open) sheet.showModal();
  document.body.style.overflow = 'hidden';
}
if (sheet) {
  sheet.addEventListener('close', () => {
    if (sheet.open) return; // wurde direkt wieder geöffnet
    openId = null; document.body.style.overflow = '';
    const lbEl = document.getElementById('lightbox'); if (lbEl && lbEl.parentElement === sheet) { lbEl.hidden = true; document.body.appendChild(lbEl); }
    sheet.querySelector('.sheet__body').innerHTML = '';
  });
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  sheet.addEventListener('cancel', e => { if (window.closeLightbox && closeLightbox()) e.preventDefault(); });
  sheet.querySelector('.sheet__close').addEventListener('click', () => sheet.close());
}

function bindDjCards(root) {
  root.querySelectorAll('.dj').forEach(c => c.addEventListener('click', e => {
    if (e.target.closest('.dj__ig') || c.classList.contains('dj--static')) return;
    c.classList.toggle('is-flipped');
  }));
}
// Clip im Archiv: Standbild -> Video mit Ton (nur eins gleichzeitig)
function bindClips(root) {
  root.querySelectorAll('.clip').forEach(btn => btn.addEventListener('click', () => {
    if (btn.querySelector('video')) return;
    root.querySelectorAll('.clip video').forEach(v => v.pause());
    const v = document.createElement('video');
    v.src = btn.dataset.src; v.controls = true; v.playsInline = true; v.autoplay = true; v.setAttribute('playsinline', '');
    v.poster = btn.querySelector('img').src;
    btn.replaceChildren(v); btn.classList.add('is-playing');
    v.play().catch(() => {});
    v.addEventListener('play', () => root.querySelectorAll('.clip video').forEach(o => { if (o !== v) o.pause(); }));
  }));
}

// Desktop: beim Überfahren einer Session schwebt eine Video-Vorschau neben dem Mauszeiger
const tlp = document.querySelector('.tl-preview');
const tlpV = tlp && tlp.querySelector('video');
function bindPreview(root) {
  if (!tlp || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  root.querySelectorAll('[data-session]').forEach(b => {
    const s = SESSIONS.find(x => x.id === b.dataset.session);
    if (!s || !s.preview) return;
    b.addEventListener('pointerenter', () => {
      if (!tlpV.src.endsWith(s.preview + '.mp4')) { tlpV.poster = s.preview + '.jpg'; tlpV.src = s.preview + '.mp4'; }
      tlpV.muted = true; tlpV.play().catch(() => {}); tlp.classList.add('on');
    });
    b.addEventListener('pointermove', e => { tlp.style.transform = `translate(${e.clientX + 24}px, ${e.clientY - 120}px)`; });
    b.addEventListener('pointerleave', () => { tlp.classList.remove('on'); tlpV.pause(); });
  });
}

// Reel im Hero: Klick öffnet die passende Session
document.querySelectorAll('.reel__card').forEach(c => c.addEventListener('click', () => openSession(c.dataset.session)));

function bindSets(root) {
  root.querySelectorAll('.set[data-yt]').forEach(btn => btn.addEventListener('click', () => {
    const thumb = btn.querySelector('.set__thumb');
    if (thumb.querySelector('iframe')) return;
    thumb.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${btn.dataset.yt}?autoplay=1"
      title="sync. FACE2FACE Set" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  }));
}

const wa = document.getElementById('wa-link');
if (wa && WHATSAPP_CHANNEL) { wa.href = WHATSAPP_CHANNEL; wa.hidden = false; }

renderNext();
renderTimeline();
document.addEventListener('langchange', () => { renderTimeline(); renderNext(); if (openId) openSession(openId); });
