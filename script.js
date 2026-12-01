document.documentElement.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Nav: Hintergrund beim Scrollen + Mobile-Menü
const nav = document.getElementById('nav');
const toggle = nav.querySelector('.nav__toggle');
const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
});
nav.querySelectorAll('.nav__links a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', false);
  document.body.style.overflow = '';
}));

// YouTube erst nach Klick laden (Datenschutz)
document.querySelectorAll('.set[data-yt]').forEach(btn => {
  btn.addEventListener('click', () => {
    const thumb = btn.querySelector('.set__thumb');
    if (thumb.querySelector('iframe')) return;
    thumb.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${btn.dataset.yt}?autoplay=1"
      title="sync. FACE2FACE Set" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  });
});

// Lightbox: Galerie und Session-Fotos, Pfeile, Tastatur, Wischen
const lb = document.getElementById('lightbox');
const lbImg = lb.querySelector('img');
const lbCount = lb.querySelector('.lightbox__count');
let pics = [];   // [{ src, alt, el }]
let cur = 0;
const show = (i) => {
  cur = (i + pics.length) % pics.length;
  lbImg.src = pics[cur].src; lbImg.alt = pics[cur].alt || '';
  lbCount.textContent = `${cur + 1} / ${pics.length}`;
  const nx = pics[(cur + 1) % pics.length]; if (nx) { const im = new Image(); im.src = nx.src; } // nächstes vorladen
};
window.openLightbox = (list, i) => {
  pics = list;
  const sheetEl = document.getElementById('session-sheet');
  (sheetEl && sheetEl.open ? sheetEl : document.body).appendChild(lb); // im offenen Session-Fenster anzeigen
  show(i); lb.hidden = false; document.body.style.overflow = 'hidden';
  lb.querySelector('.lightbox__close').focus();
};
window.closeLightbox = () => {
  if (lb.hidden) return false;
  lb.hidden = true;
  const sheetEl = document.getElementById('session-sheet');
  if (!(sheetEl && sheetEl.open)) document.body.style.overflow = '';
  pics[cur] && pics[cur].el && pics[cur].el.focus && pics[cur].el.focus();
  return true;
};
const galleryPics = [...document.querySelectorAll('.gallery img')];
const galleryList = () => galleryPics.map(p => ({ src: p.dataset.full || p.src, alt: p.alt, el: p }));
galleryPics.forEach((img, i) => {
  img.tabIndex = 0;
  img.addEventListener('click', () => openLightbox(galleryList(), i));
  img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(galleryList(), i); } });
});
lb.querySelector('.lightbox__prev').addEventListener('click', e => { e.stopPropagation(); show(cur - 1); });
lb.querySelector('.lightbox__next').addEventListener('click', e => { e.stopPropagation(); show(cur + 1); });
lb.querySelector('.lightbox__close').addEventListener('click', e => { e.stopPropagation(); closeLightbox(); });
lb.addEventListener('click', e => { if (e.target === lb) { e.stopPropagation(); closeLightbox(); } });
document.addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
  if (e.key === 'ArrowLeft') show(cur - 1);
  if (e.key === 'ArrowRight') show(cur + 1);
});
let touchX = null;
lb.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX; touchX = null;
  if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
});

// Aktiven Menüpunkt beim Scrollen markieren
const navLinks = [...document.querySelectorAll('.nav__links a[href^="#"]')];
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
['events', 'sets', 'about', 'gallery', 'contact'].forEach(id => { const el = document.getElementById(id); if (el) spy.observe(el); });

document.getElementById('year').textContent = new Date().getFullYear();

// Hero-Slogan Wort für Wort einblenden
const tag = document.querySelector('[data-split]');
const splitTag = (first) => {
  if (!tag) return;
  tag.innerHTML = tag.textContent.trim().split(' ').map((w, i) =>
    `<span class="w" style="animation-delay:${(first ? 0.5 : 0) + i * 0.07}s">${w}</span>`).join(' ');
};
splitTag(true);
document.addEventListener('langchange', () => splitTag(false));

// Scroll-Reveal mit Staffelung
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); io.unobserve(e.target);
}), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('[data-reveal]').forEach(el => {
  const sibs = [...el.parentElement.children].filter(c => c.hasAttribute('data-reveal'));
  el.style.setProperty('--d', (Math.min(sibs.indexOf(el), 6) * 0.08) + 's');
  io.observe(el);
});

if (!reduce) {
  // Logo folgt der Maus (3D-Tilt)
  const hero = document.querySelector('.hero');
  const tilt = document.querySelector('[data-tilt]');
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    tilt.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`;
  });
  hero.addEventListener('pointerleave', () => { tilt.style.transform = ''; });

  // Scroll-Effekte: Hero-Logo zoomt weg, Parallax, Laufschrift
  const heroInner = document.querySelector('.hero__inner');
  const para = document.querySelectorAll('[data-parallax]');
  const drift = document.querySelectorAll('[data-drift]');
  let ticking = false;
  const frame = () => {
    const y = scrollY, vh = innerHeight;
    if (y < vh) { const p = y / vh; heroInner.style.transform = `translateY(${y * 0.35}px) scale(${1 - p * 0.15})`; heroInner.style.opacity = 1 - p * 1.1; }
    para.forEach(el => { const r = el.parentElement.getBoundingClientRect(); const p = (r.top + r.height / 2 - vh / 2) / vh; el.style.transform = `scale(1.15) translateY(${p * -40}px)`; });
    drift.forEach(el => { const r = el.getBoundingClientRect(); el.style.transform = `translateX(${(r.top - vh) * 0.5}px)`; });
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  // Eigener Cursor (nur Desktop)
  if (fine) {
    const c = document.querySelector('.cursor');
    addEventListener('pointermove', e => { c.classList.add('on'); c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; });
    document.addEventListener('pointerleave', () => c.classList.remove('on'));
    document.querySelectorAll('a, button, .gallery img').forEach(el => {
      el.addEventListener('pointerenter', () => c.classList.add('big'));
      el.addEventListener('pointerleave', () => c.classList.remove('big'));
    });
  }
}

// Kontaktformular: per E-Mail (mailto) oder Instagram-DM (Text kopieren + DMs öffnen)
const form = document.getElementById('contact-form');
const toast = document.getElementById('toast');
const showToast = (msg) => {
  toast.textContent = msg; toast.classList.add('show');
  clearTimeout(showToast.t); showToast.t = setTimeout(() => toast.classList.remove('show'), 4500);
};
if (form) {
  let via = 'mail';
  form.querySelectorAll('[data-via]').forEach(b => b.addEventListener('click', () => { via = b.dataset.via; }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const message = form.elements.message.value.trim();
    const topic = form.elements.topic.options[form.elements.topic.selectedIndex].text;
    const err = document.getElementById('form-error');
    err.hidden = !!(name && message);
    form.querySelectorAll('[required]').forEach(f => f.classList.toggle('invalid', !f.value.trim()));
    if (!name || !message) return;

    if (via === 'mail') {
      const subject = t('contact.subject').replace('{topic}', topic).replace('{name}', name);
      location.href = `mailto:sync.session.ofc@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message + '\n\n– ' + name)}`;
    } else {
      const text = `[${topic}] ${message}\n\n– ${name}`;
      // erst kopieren (solange die Seite Fokus hat), dann Instagram öffnen
      let copied = false;
      try { await navigator.clipboard.writeText(text); copied = true; } catch (_) {}
      showToast(t(copied ? 'contact.copied' : 'contact.copyFail'));
      const win = window.open('https://ig.me/m/sync.session', '_blank'); // 'noopener' würde immer null liefern
      if (win) win.opener = null;
      else setTimeout(() => { location.href = 'https://ig.me/m/sync.session'; }, 1200);
    }
  });
  form.querySelectorAll('[required]').forEach(f => f.addEventListener('input', () => f.classList.remove('invalid')));
}

// ---------------------------------------------------------------
// Videos automatisch abspielen – auch auf iPhone/Safari.
// Browser erlauben Autoplay nur stumm; im iPhone-Stromsparmodus wird
// es trotzdem blockiert. Dann starten wir die Videos bei der ersten
// Berührung / beim ersten Scrollen (kein Play-Button nötig).
// ---------------------------------------------------------------
const autoVideos = [...document.querySelectorAll('video[autoplay], video[data-src]')];
const prep = (v) => { v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.playsInline = true; v.controls = false; };
const tryPlay = (v) => {
  prep(v);
  if (v.dataset.src && !v.getAttribute('src')) v.src = v.dataset.src;
  const p = v.play();
  return p && p.catch ? p.catch(() => { armUnlock(); }) : Promise.resolve();
};
let unlockArmed = false;
function armUnlock() {
  if (unlockArmed) return; unlockArmed = true;
  const unlock = () => {
    autoVideos.forEach(v => { if (v.dataset.visible !== '0') { prep(v); v.play().catch(() => {}); } });
    ['touchstart', 'pointerdown', 'scroll', 'keydown', 'wheel'].forEach(ev => removeEventListener(ev, unlock, true));
  };
  ['touchstart', 'pointerdown', 'scroll', 'keydown', 'wheel'].forEach(ev => addEventListener(ev, unlock, { capture: true, passive: true }));
}
// Nur sichtbare Videos laufen lassen (spart Akku), unsichtbare pausieren
const vio = new IntersectionObserver(entries => entries.forEach(({ target: v, isIntersecting }) => {
  v.dataset.visible = isIntersecting ? '1' : '0';
  if (isIntersecting && !reduce) tryPlay(v); else if (!isIntersecting) v.pause();
}), { rootMargin: '200px 0px' });
autoVideos.forEach(v => { prep(v); vio.observe(v); });
// Nach Tab-Wechsel / Zurückkehren in die App wieder starten
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) autoVideos.forEach(v => { if (v.dataset.visible === '1') tryPlay(v); });
});
