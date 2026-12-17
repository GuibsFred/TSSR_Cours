/* ==========================================================================
   TSSR.lab — onglet « Fiches de révision »
   Données : assets/data/fiches.js (window.TSSR_FICHES), généré depuis les cours
   par outils/extraire-fiches.ps1 : synthèse (.recap), encadrés « À retenir »
   et définitions (glossaire). Rien à saisir à la main.
   Adresses : fiches.html#m04-c07 (une fiche) · #module-4 (tout un module)
   · #glossaire. Chargé APRÈS site.js.
   ========================================================================== */
{
  const D = window.TSSR || {};
  const FI = window.TSSR_FICHES || { cours: {}, glossaire: [] };
  const PROG = window.TSSR_PROG;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const BC = window.TSSR_BC || { 1: '#FF9A3C', 2: '#4FA8FF', 3: '#40E0D0' };
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Texte sans accents ni casse, même longueur que l'original (pour surligner) */
  const plie = (s) => Array.from(String(s), (c) => (c.normalize('NFD').replace(/[̀-ͯ]/g, '')[0] || c).toLowerCase()).join('');
  const brut = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };
  const surligne = (txt, q) => {
    if (!q) return esc(txt);
    const i = plie(txt).indexOf(q);
    return i < 0 ? esc(txt) : esc(txt.slice(0, i)) + '<mark>' + esc(txt.slice(i, i + q.length)) + '</mark>' + esc(txt.slice(i + q.length));
  };

  /* ---------- Catalogue ---------- */
  const MODS = [];
  const COURS = {};
  const ORDRE = [];
  const VR = window.TSSR_VERROU; /* modules pas encore commencés : ni fiches ni QCM */
  (D.cours || []).forEach((m) => {
    if (VR && VR.ferme(m.n)) return;
    const list = [];
    (m.chapitres || []).forEach((c, i) => {
      const id = `m${pad(m.n)}-c${pad(i + 1)}`;
      const f = FI.cours[id]; if (!f) return;
      const o = { id, m: m.n, c: i + 1, t: c.t || c, href: c.href || '', mod: m, r: f.r || [], a: f.a || [] };
      o.txt = plie(o.r.map(([k, v]) => brut(k) + ' ' + brut(v)).join(' · ') + ' · ' + o.a.map(brut).join(' · '));
      COURS[id] = o; list.push(o); ORDRE.push(id);
    });
    if (list.length) MODS.push({ m, list });
  });
  const GL = (FI.glossaire || []).map(([terme, def, ids]) => ({ terme, def, ids: ids.filter((x) => COURS[x]), cle: plie(terme).replace(/^(le |la |les |l'|l’|un |une )/, ''), txt: plie(terme + ' ' + brut(def)) })).filter((g) => g.ids.length);
  const defsDe = (id) => GL.filter((g) => g.ids.includes(id));
  const NB = { notions: Object.values(COURS).reduce((s, c) => s + c.r.length, 0), retenir: Object.values(COURS).reduce((s, c) => s + c.a.length, 0) };

  let vue = 'fiches', bloc = 'tous';

  /* ======================================================================
     Liste
     ====================================================================== */
  const drawHead = () => {
    $('kpi').innerHTML = [[ORDRE.length, 'fiches'], [NB.notions.toLocaleString('fr-FR'), 'notions'], [NB.retenir, 'à retenir'], [GL.length, 'définitions']]
      .map(([v, l]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('');
    $('blocs').innerHTML = [['tous', 'Tous les blocs']].concat((D.blocs || []).map((b) => [String(b.n), 'Bloc ' + b.n]))
      .map(([v, l]) => `<button type="button" data-b="${v}" aria-pressed="${v === bloc}">${l}</button>`).join('');
    $('blocs').hidden = vue !== 'fiches';
    $('vues').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === vue)));
    $('find').placeholder = vue === 'fiches' ? 'Chercher une notion : GPT, DHCP, chmod…' : 'Chercher un terme ou une définition…';
  };

  const extrait = (c, q) => {
    /* Première notion qui contient la recherche, pour montrer pourquoi la fiche sort */
    for (const [k, v] of c.r) { const t = brut(k) + ' : ' + brut(v); if (plie(t).includes(q)) return t; }
    for (const a of c.a) { const t = brut(a); const i = plie(t).indexOf(q); if (i >= 0) return (i > 40 ? '…' : '') + t.slice(Math.max(0, i - 40), i + 80) + '…'; }
    return '';
  };

  const drawFiches = (q) => {
    const html = MODS.filter(({ m }) => bloc === 'tous' || String(m.bloc) === bloc).map(({ m, list }) => {
      const vus = list.filter((c) => !q || plie(c.t + ' ' + m.titre).includes(q) || c.txt.includes(q));
      if (!vus.length) return '';
      const nn = list.reduce((s, c) => s + c.r.length, 0);
      return `<section class="f-mod" style="--sc:${BC[m.bloc] || '#888'}" aria-labelledby="fm-${m.n}">
        <div class="f-mod-h"><span class="f-num">${m.n}</span>
          <div class="f-mod-t"><h2 id="fm-${m.n}">${esc(m.titre)}</h2><span>${list.length} fiche${list.length > 1 ? 's' : ''} · ${nn} notions</span></div>
          <a class="f-all" href="#module-${m.n}" style="display:grid;place-items:center">Fiche du module</a></div>
        <ul class="f-rows">${vus.map((c) => {
          const ex = q && !plie(c.t).includes(q) ? extrait(c, q) : '';
          return `<li><a class="f-row" href="#${c.id}"><span class="k">${pad(c.c)}</span><span class="t">${surligne(c.t, q)}${ex ? `<small>${surligne(ex, q)}</small>` : ''}</span><span class="n">${c.r.length} notions</span></a></li>`;
        }).join('')}</ul></section>`;
    }).join('');
    $('contenu').innerHTML = html ? `<div class="f-list">${html}</div>` : `<p class="c-empty">Aucune fiche ne contient « ${esc($('find').value.trim())} ».</p>`;
  };

  const drawGlossaire = (q) => {
    const L = GL.filter((g) => !q || g.txt.includes(q));
    const par = {};
    L.forEach((g) => { const l = (g.cle[0] || '#').toUpperCase(); (par[l] = par[l] || []).push(g); });
    const lettres = Object.keys(par).sort();
    const src = (g) => g.ids.map((id) => { const c = COURS[id]; return `<a href="#${id}">Module ${c.m} · ${esc(c.t)} →</a>`; }).join('');
    $('contenu').innerHTML = L.length
      ? `<nav class="f-az" aria-label="Lettres">${lettres.map((l) => `<a href="#" data-l="${l}">${l}</a>`).join('')}</nav>
         <div class="f-gls">${lettres.map((l) => `<section class="f-let" id="lettre-${l}"><h2>${l}</h2><div>${par[l].map((g) => `<article class="f-gl"><h3>${surligne(g.terme, q)}</h3><p>${g.def}</p><span class="src">${src(g)}</span></article>`).join('')}</div></section>`).join('')}</div>
         <p class="f-note">Le glossaire reprend les encadrés « Définition » des cours : il s'enrichit tout seul à chaque nouveau cours.</p>`
      : `<p class="c-empty">Aucun terme ne correspond à « ${esc($('find').value.trim())} ».</p>`;
  };

  const draw = () => { const q = plie($('find').value.trim()); vue === 'fiches' ? drawFiches(q) : drawGlossaire(q); };

  /* ======================================================================
     Fiche (un cours ou tout un module)
     ====================================================================== */
  const carte = (c, seul) => {
    const s = PROG && PROG.etat.scores[c.id];
    const score = s && s.tot ? `<span class="f-score${s.best / s.tot >= 0.8 ? ' ok' : ''}">QCM : meilleur score ${s.best}/${s.tot}</span>` : '<span class="f-score">QCM pas encore fait</span>';
    const defs = defsDe(c.id);
    return `<article class="f-card" style="--sc:${BC[c.mod.bloc] || 'var(--ac)'}">
      <div class="f-card-h"><h2>${esc(c.t)}</h2><span>Module ${c.m} · cours ${c.c}</span></div>
      ${c.r.length ? `<h3>Notions clés</h3><div class="f-notions">${c.r.map(([k, v]) => `<div class="f-n"><code>${k}</code><span>${v}</span></div>`).join('')}</div>` : ''}
      ${c.a.length ? `<h3>À retenir</h3>${c.a.map((a) => `<p class="f-ret">${a}</p>`).join('')}` : ''}
      ${defs.length ? `<h3>Définitions</h3>${defs.map((g) => `<dl class="f-def"><dt>${esc(g.terme)}</dt><dd>${g.def}</dd></dl>`).join('')}` : ''}
      <div class="f-foot f-noprint">${score}<span class="sp"></span>
        ${c.href ? `<a class="btn" href="${esc(c.href)}">Lire le cours</a>` : ''}
        <a class="btn" href="qcm.html#${c.id}">Faire le QCM</a>
        ${seul ? '' : `<a class="btn" href="#${c.id}">Fiche seule</a>`}</div>
    </article>`;
  };

  const montrer = (fiche) => {
    $('liste').style.display = fiche ? 'none' : 'contents';
    $('fiche').hidden = !fiche;
  };

  const ouvrir = (h) => {
    const id = h, mm = /^module-(\d+)$/.exec(h);
    if (COURS[id]) {
      const c = COURS[id], k = ORDRE.indexOf(id), prev = COURS[ORDRE[k - 1]], next = COURS[ORDRE[k + 1]];
      $('fiche').innerHTML = `<div class="f-top f-noprint">
          <a class="btn" href="#">← Toutes les fiches</a>
          <div class="f-what"><small>Fiche de révision · module ${c.m}</small><b>${esc(c.mod.titre)}</b></div>
          ${prev ? `<a class="btn ico" href="#${prev.id}" title="Fiche précédente : ${esc(prev.t)}" aria-label="Fiche précédente">←</a>` : ''}
          ${next ? `<a class="btn ico" href="#${next.id}" title="Fiche suivante : ${esc(next.t)}" aria-label="Fiche suivante">→</a>` : ''}
          <button type="button" class="btn" data-print>Imprimer / PDF</button></div>${carte(c, true)}`;
      document.title = 'TSSR.lab — Fiche : ' + c.t;
    } else if (mm && MODS.find((x) => x.m.n === +mm[1])) {
      const M = MODS.find((x) => x.m.n === +mm[1]);
      $('fiche').innerHTML = `<div class="f-top f-noprint">
          <a class="btn" href="#">← Toutes les fiches</a>
          <div class="f-what"><small>Fiches du module ${M.m.n} · ${M.list.length} cours</small><b>${esc(M.m.titre)}</b></div>
          <button type="button" class="btn" data-print>Imprimer / PDF</button></div>${M.list.map((c) => carte(c, false)).join('')}`;
      document.title = 'TSSR.lab — Fiches : ' + M.m.titre;
    } else return false;
    montrer(true);
    scrollTo({ top: 0, behavior: 'auto' });
    return true;
  };

  const route = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (ouvrir(h)) return;
    document.title = 'TSSR.lab — Fiches de révision';
    if (h === 'glossaire' && vue !== 'glossaire') { vue = 'glossaire'; drawHead(); draw(); }
    montrer(false);
  };

  /* ---------- Évènements ---------- */
  $('vues').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.dataset.v === vue) return;
    vue = b.dataset.v; $('find').value = '';
    history.replaceState(null, '', vue === 'glossaire' ? '#glossaire' : location.pathname + location.search);
    drawHead(); draw();
  });
  $('blocs').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    bloc = b.dataset.b; $('blocs').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw();
  });
  $('find').addEventListener('input', draw);
  $('contenu').addEventListener('click', (e) => {
    const a = e.target.closest('[data-l]'); if (!a) return;
    e.preventDefault();
    $('lettre-' + a.dataset.l)?.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'start' });
  });
  $('fiche').addEventListener('click', (e) => { if (e.target.closest('[data-print]')) print(); });
  addEventListener('hashchange', route);

  drawHead();
  draw();
  route();
}
