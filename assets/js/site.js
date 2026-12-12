/* ==========================================================================
   TSSR.lab — coquille commune à toutes les pages
   Construit la barre supérieure et le menu latéral, gère le thème jour/nuit,
   le repli du menu, la recherche (Ctrl K) et le panneau « Personnaliser ».
   Chaque page : <body class="root" data-page="…"><div class="layout"><main>…
   ========================================================================== */
{
  /* Compteurs de visites et de téléchargements (assets/js/audience.js) */
  if (!window.TSSR_audience) { const au = document.createElement('script'); au.src = 'assets/js/audience.js'; document.head.appendChild(au); }
  const D = window.TSSR || {};
  const root = document.documentElement;
  const page = document.body.dataset.page || 'accueil';
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* --- Rubriques du menu : id, libellé, page, icône, remplissage, dégradé, animation --- */
  const B = 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5';
  const NAV = [
    ['accueil', 'Accueil', 'index.html', 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', 'M9 21v-6h6v6z', '#FFB06B', '#E0641C', 'a-bounce'],
    ['cours', 'Cours', 'cours.html', B, 'M6 3h13v16H6a2 2 0 0 0-2 2V5a2 2 0 0 1 2-2z', '#8DBBFF', '#2F5FD0', 'a-flip'],
    ['tutoriels', 'Tutoriels techniques', 'tutoriels.html', 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z', '', '#FFD976', '#C38A12', 'a-wiggle'],
    ['outils', 'Outils & Aide-mémoire', 'outils.html', 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 7h8M8 12h2M14 12h2M8 16h2M14 16h2', 'M8 5h8v4H8z', '#7AF0E0', '#12857A', 'a-blink'],
    ['fiches', 'Fiches de révision', 'fiches.html', 'M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6', 'M14 3v4h4z', '#A8EE8F', '#3F8A39', 'a-slide'],
    ['dico', 'Dictionnaire', 'dictionnaire.html', 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9.5 11.5l2-5.5 2 5.5M10.2 9.7h2.6', '', '#FFB3D9', '#B8407E', 'a-flip'],
    ['qcm', 'QCM interactifs', 'qcm.html', 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 12l3 3 5-6', '', '#CDB9FF', '#6040C8', 'a-pop'],
    ['commandes', 'Commandes', 'commandes.html', 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM7 9l3 3-3 3M13 15h4', '', '#FF9BAA', '#C0304D', 'a-type'],
    ['journal', 'Le Journal TSSR', 'journal.html', 'M4 5h13v14a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2zM17 9h3v10a2 2 0 0 1-2 2M8 9h5M8 13h5M8 17h3', '', '#E9BE92', '#8E5E36', 'a-float'],
    ['homelab', 'Homelab', 'homelab.html', 'M4 4h16v7H4zM4 13h16v7H4zM7 7.5h.01M7 16.5h.01', 'M4 4h16v7H4z', '#B9C9E4', '#4E5F82', 'a-led']
  ];
  window.TSSR_NAV = NAV;

  /* --- Barre supérieure --- */
  const header = `
<header class="top" id="top">
  <a href="index.html" class="logo">
    <svg class="lg" viewBox="0 0 48 48" width="46" height="46" role="img" aria-label="Logo TSSR">
      <defs><linearGradient id="lgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC48E"/><stop offset=".5" stop-color="#E8782C"/><stop offset="1" stop-color="#8E4214"/></linearGradient><linearGradient id="lgD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B2F36"/><stop offset="1" stop-color="#14161A"/></linearGradient></defs>
      <path d="M24 2.5 L43 13.5 V34.5 L24 45.5 L5 34.5 V13.5Z" fill="url(#lgG)"/>
      <path d="M24 7 L39 15.7 V32.3 L24 41 L9 32.3 V15.7Z" fill="url(#lgD)"/>
      <path d="M24 7 L39 15.7 L24 24.3 L9 15.7Z" fill="#FFFFFF" opacity=".06"/>
      <path d="M15 17.5 H33 M24 17.5 V33 M24 25 H31 V30" stroke="#F2A86C" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="15" cy="17.5" r="2.6" fill="#40E0D0"/><circle cx="33" cy="17.5" r="2.6" fill="#40E0D0"/><circle class="pulse" cx="24" cy="33" r="2.8" fill="#FFA32B"/><circle class="pulse" cx="31" cy="30" r="2.2" fill="#FF4757" style="animation-delay:.8s"/>
    </svg>
    <span class="logo-t"><b>TSSR<span style="color:var(--ac)">.</span>lab</b><span>Apprentissage &amp; révision</span></span>
  </a>
  <div class="top-r">
    <div class="search">
      <label class="search-f">
        <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
        <input id="q" type="search" placeholder="Rechercher un cours, une commande…" aria-label="Recherche globale" autocomplete="off" aria-controls="q-res" aria-expanded="false">
        <kbd>Ctrl K</kbd>
      </label>
      <div class="search-res" id="q-res" role="listbox" hidden></div>
    </div>
    <div class="perso">
      <button class="btn" type="button" id="perso-btn" aria-expanded="false" aria-controls="perso-pan"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1 0 1.5-.7 1.5-1.5 0-1-.8-1.3-.8-2.2 0-.8.7-1.3 1.5-1.3H17a4 4 0 0 0 4-4c0-5-4-9-9-9z"/><circle cx="7.5" cy="11" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16.5" cy="11" r="1"/></svg><span class="hide-s">Personnaliser le site</span></button>
      <div class="perso-pan" id="perso-pan" hidden></div>
    </div>
    <button class="btn ico" type="button" id="inst-btn" hidden aria-label="Installer TSSR.lab sur cet appareil" title="Installer l'application (révision hors connexion)"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M12 7v5M9.5 9.5 12 12l2.5-2.5"/></svg></button>
    <button class="btn ico" type="button" id="theme-btn" aria-label="Basculer mode jour / nuit">
      <svg class="i sun" viewBox="0 0 24 24" aria-hidden="true" style="color:#F2B866"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
      <svg class="i moon" viewBox="0 0 24 24" aria-hidden="true" style="color:#6B5BA8"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
    </button>
    <a class="btn ico" href="https://github.com/guibsfred/TSSR_Cours" aria-label="Dépôt GitHub"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 8v8M18 10c0 4-6 3-10 6"/></svg></a>
    <a class="btn" href="admin.html"${page === 'admin' ? ' aria-current="page"' : ''}><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span class="hide-s">Admin</span></a>
  </div>
</header>`;

  /* --- Ma progression : enregistrée dans ce navigateur (localStorage « tssr-prog ») ---
     faits   : { 'm04-c07': date }            cours marqués terminés
     scores  : { 'm04-c07': {best, last, tot, date} }   meilleur score au quiz
     erreurs : { 'm04-c07#3': date }          questions ratées, à retravailler
     vus     : { 'm04-c07': date }            cours ouverts au moins une fois
     dernier : { href, t, date }              dernier cours ouvert                   */
  const PROG = window.TSSR_PROG = (() => {
    let s = {};
    try { s = JSON.parse(store.get('tssr-prog')) || {}; } catch (e) { s = {}; }
    ['faits', 'scores', 'erreurs', 'vus'].forEach((k) => { if (!s[k] || typeof s[k] !== 'object') s[k] = {}; });
    const save = () => store.set('tssr-prog', JSON.stringify(s));
    const tous = (D.cours || []).flatMap((m) => (m.chapitres || []).map((c, i) => (c.href ? `m${String(m.n).padStart(2, '0')}-c${String(i + 1).padStart(2, '0')}` : null)).filter(Boolean));
    /* Un cours compte comme terminé s'il est marqué ou si son quiz est réussi à 80 % */
    const termine = (id) => !!s.faits[id] || (s.scores[id] && s.scores[id].tot && s.scores[id].best / s.scores[id].tot >= 0.8);
    /* État d'un cours pour l'affichage : 'fait', 'encours' (ouvert ou quiz tenté) ou '' */
    const etatCours = (id) => (termine(id) ? 'fait' : (s.vus[id] || s.scores[id]) ? 'encours' : '');
    return {
      etat: s, tous, termine, etatCours,
      pourcent: () => (tous.length ? Math.round(tous.filter(termine).length / tous.length * 100) : 0),
      fait(id, v) { if (v) s.faits[id] = Date.now(); else delete s.faits[id]; save(); },
      score(id, ok, tot) { const o = s.scores[id] || { best: 0 }; o.last = ok; o.tot = tot; o.best = Math.max(o.best || 0, ok); o.date = Date.now(); s.scores[id] = o; save(); },
      erreur(cle, ratee) { if (ratee) s.erreurs[cle] = Date.now(); else delete s.erreurs[cle]; save(); },
      dernier(href, t) { s.dernier = { href, t, date: Date.now() }; save(); },
      vu(id) { if (!s.vus[id]) { s.vus[id] = Date.now(); save(); } },
      effacer() { s = { faits: {}, scores: {}, erreurs: {}, vus: {} }; this.etat = s; save(); }
    };
  })();

  /* --- Menu latéral --- */
  const P = { pourcent: PROG.pourcent(), dernier: (PROG.etat.dernier || {}).t || '' };
  if (D.progression) D.progression.pourcent = P.pourcent;
  /* Dernier cours ouvert : lien du menu et bouton « Reprendre la lecture » de l'accueil */
  const DN = (PROG.etat.dernier && /^(cours-chapitre|tutoriel)\.html\?[\w=&.-]+$/.test(PROG.etat.dernier.href || '')) ? PROG.etat.dernier : null;
  if (DN) document.querySelectorAll('.hero-cta').forEach((a) => { a.href = DN.href; a.title = 'Reprendre : ' + DN.t; });
  const items = NAV.map(([id, label, href, icon, fill, c1, c2, anim], i) => {
    const cur = id === page;
    const d = (-i * 0.37).toFixed(2) + 's';
    return `<a class="nav${cur ? ' cur' : ''}" href="${href}"${cur ? ` aria-current="page" style="--c:${c2}"` : ''} title="${esc(label)}">
      <span class="ni" style="background:linear-gradient(135deg,${c1},${c2});box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -3px 6px rgba(0,0,0,.18),0 4px 10px ${c2}55;animation-delay:${d}">
        <svg class="nia ${anim}" viewBox="0 0 24 24" aria-hidden="true" style="animation-delay:${d}"><path d="${icon}"/><path d="${fill || 'M0 0'}" fill="#FFFFFF" fill-opacity=".35" stroke="none"/></svg>
      </span><span class="lbl">${esc(label)}</span></a>`;
  }).join('');
  const nav = `
<nav class="side" id="side" aria-label="Navigation principale">
  <button type="button" class="nav toggle" id="nav-btn" aria-label="Réduire ou déplier le menu" aria-expanded="true">
    <span class="ni plain"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg></span>
    <span class="lbl nav-cap">Navigation</span>
  </button>
  ${items}
  <div class="prog">
    <div class="prog-h"><span>Ma progression</span><span style="color:var(--ac)"><span data-count="progression">0</span> %</span></div>
    <div class="prog-t"><div class="prog-b" data-bar="${Number(P.pourcent) || 0}"></div></div>
    <div class="prog-d">Dernier : ${DN ? `<a href="${esc(DN.href)}" style="color:inherit;text-decoration:underline">${esc(DN.t)}</a>` : 'aucun cours ouvert'}</div>
  </div>
</nav>`;

  /* Icône de la rubrique dans les pages en construction */
  const slot = document.querySelector('[data-icone]');
  const it = NAV.find((n) => n[0] === page);
  if (slot && it) slot.outerHTML = `<span class="ni" style="background:linear-gradient(135deg,${it[5]},${it[6]})"><svg class="nia ${it[7]}" viewBox="0 0 24 24" aria-hidden="true"><path d="${it[3]}"/></svg></span>`;

  const layout = document.querySelector('.layout');
  layout.insertAdjacentHTML('beforebegin', header);
  layout.insertAdjacentHTML('afterbegin', nav);

  /* --- Hauteur de la barre (pour le menu collant) --- */
  const top = document.getElementById('top');
  const setH = () => root.style.setProperty('--hh', top.offsetHeight + 'px');
  setH();
  new ResizeObserver(setH).observe(top);

  /* --- Thème jour / nuit --- */
  document.getElementById('theme-btn').addEventListener('click', () => {
    const t = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = t;
    store.set('tssr-theme', t);
  });

  /* --- Repli du menu --- */
  const side = document.getElementById('side');
  const navBtn = document.getElementById('nav-btn');
  const setNav = (min) => { side.classList.toggle('min', min); navBtn.setAttribute('aria-expanded', String(!min)); };
  setNav(store.get('tssr-nav') === 'min');
  navBtn.addEventListener('click', () => { const m = !side.classList.contains('min'); setNav(m); store.set('tssr-nav', m ? 'min' : 'open'); });

  /* --- Recherche globale --- */
  const q = document.getElementById('q');
  const res = document.getElementById('q-res');
  const index = [
    ...NAV.map(([, label, href]) => ({ t: label, k: 'Rubrique', href })),
    ...(D.tutoriels || []).map((r) => ({ t: r.titre, k: 'Tutoriel · ' + r.cat, href: 'tutoriel.html?t=' + r.id })),
    ...(D.cours || []).flatMap((m) => (m.chapitres || []).filter((c) => c.href).map((c) => ({ t: c.t, k: 'Cours · module ' + m.n, href: c.href }))),
    ...(D.commandes || []).map(([name, env, desc, c, o, a]) => ({ t: [c, o, a].join(' ').trim(), k: env + ' · ' + desc, href: 'commandes.html?q=' + encodeURIComponent(c) }))
  ];
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  let sel = -1;
  const show = () => {
    const v = norm(q.value.trim());
    if (!v) { res.hidden = true; q.setAttribute('aria-expanded', 'false'); return; }
    const hits = index.filter((x) => norm(x.t + ' ' + x.k).includes(v)).slice(0, 8);
    sel = -1;
    res.innerHTML = hits.length
      ? hits.map((x, i) => `<a role="option" id="q-o${i}" href="${esc(x.href)}"><b>${esc(x.t)}</b><span>${esc(x.k)}</span></a>`).join('')
      : `<p class="search-0">Aucun résultat pour « ${esc(q.value.trim())} »</p>`;
    res.hidden = false; q.setAttribute('aria-expanded', 'true');
  };
  q.addEventListener('input', show);
  q.addEventListener('focus', show);
  q.addEventListener('keydown', (e) => {
    const opts = [...res.querySelectorAll('a')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!opts.length) return;
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
      opts.forEach((o, i) => o.classList.toggle('on', i === sel));
      q.setAttribute('aria-activedescendant', opts[sel].id);
    } else if (e.key === 'Enter') {
      const o = opts[sel >= 0 ? sel : 0]; if (o) { e.preventDefault(); location.href = o.getAttribute('href'); }
    } else if (e.key === 'Escape') { q.value = ''; show(); q.blur(); }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); q.focus(); q.select(); }
  });

  /* --- Personnaliser : afficher / masquer les blocs de la page --- */
  const pBtn = document.getElementById('perso-btn');
  const pan = document.getElementById('perso-pan');
  const blocs = [...document.querySelectorAll('[data-bloc]')];
  const KEY = 'tssr-masques-' + page;
  let masques = []; try { masques = JSON.parse(store.get(KEY) || '[]'); } catch (e) {}
  const applyBlocs = () => blocs.forEach((b) => { b.hidden = masques.includes(b.dataset.bloc); });
  applyBlocs();
  pan.innerHTML = `<p class="perso-h">Blocs affichés sur cette page</p>` + (blocs.length
    ? blocs.map((b) => `<label class="perso-l"><input type="checkbox" value="${esc(b.dataset.bloc)}"${masques.includes(b.dataset.bloc) ? '' : ' checked'}> ${esc(b.dataset.bloc)}</label>`).join('')
      + `<button type="button" class="perso-r" id="perso-reset">Tout réafficher</button>`
    : `<p class="perso-0">Rien à personnaliser sur cette page pour l'instant.</p>`);
  pan.addEventListener('change', (e) => {
    const v = e.target.value;
    masques = e.target.checked ? masques.filter((m) => m !== v) : [...masques, v];
    store.set(KEY, JSON.stringify(masques)); applyBlocs();
  });
  pan.addEventListener('click', (e) => {
    if (e.target.id !== 'perso-reset') return;
    masques = []; store.set(KEY, '[]'); applyBlocs();
    pan.querySelectorAll('input').forEach((i) => { i.checked = true; });
  });
  pBtn.addEventListener('click', () => { pan.hidden = !pan.hidden; pBtn.setAttribute('aria-expanded', String(!pan.hidden)); });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.perso')) { pan.hidden = true; pBtn.setAttribute('aria-expanded', 'false'); }
    if (!e.target.closest('.search')) { res.hidden = true; q.setAttribute('aria-expanded', 'false'); }
  });

  /* --- Compteurs qui montent de zéro + barres qui se remplissent --- */
  window.TSSR_animate = () => {
    const vals = { ...(D.compteurs || {}), progression: Number(P.pourcent) || 0 };
    const els = [...document.querySelectorAll('[data-count]')];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    const step = (now) => {
      const t = reduce ? 1 : Math.min(1, (now - t0) / 1600);
      const e = 1 - Math.pow(1 - t, 3);
      els.forEach((el) => { el.textContent = Math.round((Number(vals[el.dataset.count]) || 0) * e); });
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    requestAnimationFrame(() => document.querySelectorAll('[data-bar]').forEach((b) => { b.style.width = b.dataset.bar + '%'; }));
  };
  window.TSSR_animate();

  /* ---------- Application installable et révision hors connexion (sw.js) ---------- */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  }
  const inst = document.getElementById('inst-btn');
  let invite = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); invite = e; if (inst) inst.hidden = false; });
  inst?.addEventListener('click', async () => {
    if (!invite) return;
    invite.prompt();
    try { await invite.userChoice; } catch (e) {}
    invite = null; inst.hidden = true;
  });
  addEventListener('appinstalled', () => { if (inst) inst.hidden = true; });
}
