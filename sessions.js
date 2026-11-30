// ============================================================
//  SESSIONS – hier werden alle Sessions gepflegt.
//  Neue Session: einfach oben in SESSIONS einen Eintrag ergänzen.
//  Nächste Session ankündigen: NEXT_SESSION ausfüllen (sonst null).
// ============================================================

// WhatsApp-Kanal: Link eintragen, dann erscheint der Button automatisch (leer = ausgeblendet)
const WHATSAPP_CHANNEL = '';

// DJs: Name, Instagram (optional), Foto (optional, Hochformat 4:5)
const DJS = {
  langella: { name: 'LANGELLA', ig: 'https://www.instagram.com/langella.wav', photo: 'assets/djs/langella.jpg' },
  soeren:   { name: 'sœren',    ig: 'https://www.instagram.com/soerenoffiziell/', photo: 'assets/djs/soeren.jpg' },
  hiasi:    { name: 'HIASI',    ig: '', photo: 'assets/djs/hiasi.jpg' },
  louisgi:  { name: 'LOUIS GI', ig: '', photo: 'assets/djs/louisgi.jpg' },
};

// Beispiel für eine angekündigte Session:
// const NEXT_SESSION = {
//   name: 'Session 004', date: '2027-01-24', time: '22:00', venue: 'Transit Rooftop',
//   lineup: [['langella', 'soeren']], tickets: 'https://…', guestlist: 'https://…',
// };
const NEXT_SESSION = null;

const SESSIONS = [
  { id: '003', name: 'Session 003', date: '2026-11-21', venue: '749 Studio', lineup: [], sets: [], photos: [], videos: [] },
  { id: 'secret', name: 'Secret Session', date: '2026-11-14', venue: null, secret: true, lineup: [], sets: [], photos: [], videos: [] },
  { id: '002', name: 'Session 002', date: '2026-09-05', venue: 'Transit Rooftop', lineup: [], sets: [], photos: [], videos: [] },
  {
    id: '001', name: 'Session 001', date: '2026-07-24', venue: 'Transit Rooftop',
    lineup: [['langella', 'soeren'], ['hiasi', 'louisgi']],
    sets: [
      { yt: 'z5qOrVJyJCA', title: 'LANGELLA vs. sœren', thumb: 'assets/img/yt-z5qOrVJyJCA.jpg' },
      { yt: '4zYheXYQF0Q', title: 'HIASI vs. LOUIS GI', thumb: 'assets/img/yt-4zYheXYQF0Q.jpg' },
    ],
    photos: [],
    videos: [],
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
  return `<button type="button" class="dj" aria-label="${esc(d.name)}">
      <span class="dj__inner">
        <span class="dj__front"><span class="dj__name">${esc(d.name)}</span><span class="dj__hint">${esc(t('lineup.flip'))}</span></span>
        ${back}
      </span>
    </button>`;
};
const vsRow = (pair) => `<div class="vs">${djCard(pair[0])}<span class="vs__mark" aria-label="versus">VS</span>${djCard(pair[1])}</div>`;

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
        <span class="timeline__go" aria-hidden="true">→</span>
      </button>
    </li>`).join('');
  ol.querySelectorAll('[data-session]').forEach(b => b.addEventListener('click', () => openSession(b.dataset.session)));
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
    parts.push(`<h4 class="sheet__h">Videos</h4><div class="sheet__videos">` +
      s.videos.map(v => `<video src="${esc(v)}" controls muted playsinline preload="metadata"></video>`).join('') + `</div>`);
  }
  if (s.photos.length) {
    parts.push(`<h4 class="sheet__h">${esc(t('sheet.photos'))}</h4><div class="sheet__photos">` +
      s.photos.map(p => `<img src="${esc(p)}" alt="${esc(s.name)}" loading="lazy">`).join('') + `</div>`);
  }
  sheet.querySelector('.sheet__body').innerHTML = `
    <p class="eyebrow">${esc(fmtDate(s.date))}</p>
    <h3 class="sheet__title ${s.secret ? 'is-secret' : ''}">${esc(s.name)}</h3>
    <p class="sheet__venue">${esc(s.venue || t('events.secret'))}</p>
    ${parts.join('')}`;
  bindDjCards(sheet);
  bindSets(sheet);
  if (!sheet.open) sheet.showModal();
  document.body.style.overflow = 'hidden';
}
if (sheet) {
  sheet.addEventListener('close', () => { openId = null; document.body.style.overflow = ''; sheet.querySelector('.sheet__body').innerHTML = ''; });
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  sheet.querySelector('.sheet__close').addEventListener('click', () => sheet.close());
}

function bindDjCards(root) {
  root.querySelectorAll('.dj').forEach(c => c.addEventListener('click', e => {
    if (e.target.closest('.dj__ig')) return;
    c.classList.toggle('is-flipped');
  }));
}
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
