/* ==========================================================================
   TSSR.lab — onglet « Dictionnaire »
   Données : assets/data/dico-termes.js (termes saisis, domaines)
             assets/data/dico-index.js (généré : liens vers les cours + définitions des cours)
   Adresses : dictionnaire.html#t-dhcp (un terme) · #d-res (un domaine)
   Chargé APRÈS site.js.
   ========================================================================== */
{
  const D = window.TSSR || {};
  const IDX = window.TSSR_DICO_INDEX || { liens: {}, cours: [] };
  const DOMS = (window.TSSR_DICO_DOMAINES || []).map(([k, nom, c]) => ({ k, nom, c }));
  const DOM = Object.fromEntries(DOMS.map((d) => [d.k, d]));
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Sans accents ni casse, même longueur que l'original (pour surligner) */
  const plie = (s) => Array.from(String(s), (c) => (c.normalize('NFD').replace(/[̀-ͯ]/g, '')[0] || c).toLowerCase()).join('');
  const brut = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Cours ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const COURS = {};
  (D.cours || []).forEach((m) => (m.chapitres || []).forEach((c, i) => {
    COURS[`m${pad(m.n)}-c${pad(i + 1)}`] = { m: m.n, t: c.t || c, href: `cours-chapitre.html?m=${m.n}&c=${i + 1}` };
  }));

  /* ---------- Termes ---------- */
  const vus = new Set();
  const slug = (s) => { let b = 't-' + plie(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), x = b, n = 2; while (vus.has(x)) x = b + '-' + n++; vus.add(x); return x; };
  const mk = (t, f, doms, def, ids, deCours) => {
    const cle = plie(t).replace(/^(le |la |les |l'|l’|un |une )/, '').replace(/^[^a-z0-9]+/, '');
    const l = /^[0-9]/.test(cle) ? '0-9' : (cle[0] || '#').toUpperCase();
    return { id: slug(t), t, f, doms: doms.filter((d) => DOM[d]), def, ids: (ids || []).filter((x) => COURS[x]), deCours, cle, l, txt: plie(t + ' ' + f + ' ' + brut(def)) };
  };
  const T = (window.TSSR_DICO_TERMES || []).map(([t, f, d, def]) => mk(t, f, d.split(','), def, IDX.liens[t]))
    .concat((IDX.cours || []).map(([t, d, def, ids]) => mk(t, '', [d], def, ids, true)))
    .sort((a, b) => a.cle.localeCompare(b.cle, 'fr'));
  const PAR_ID = Object.fromEntries(T.map((x) => [x.id, x]));

  /* Renvois : sigles cités dans une définition → lien vers leur fiche */
  const SIGLES = new Map();
  T.forEach((x) => {
    const parts = x.t.replace(/\s*\([^)]*\)/g, '').split(/\s+\/\s+|\s+·\s+/).concat(x.f.split(/\s+·\s+|\s+—\s+/));
    parts.forEach((p) => { p = p.trim(); if (/^[A-Z][A-Z0-9]{1,6}$/.test(p) && !SIGLES.has(p)) SIGLES.set(p, x.id); });
  });
  const RE_SIGLES = SIGLES.size ? new RegExp('(^|[^\\wÀ-ÿ/.=-])(' + [...SIGLES.keys()].sort((a, b) => b.length - a.length).join('|') + ')(?![\\wÀ-ÿ=-])', 'g') : null;

  /* Transforme le texte d'une définition hors balises et hors <code> */
  const parTexte = (html, fn) => {
    let code = 0;
    return html.split(/(<[^>]+>)/).map((s) => {
      if (s.startsWith('<')) { if (/^<code\b/i.test(s)) code++; else if (/^<\/code>/i.test(s)) code--; return s; }
      return code > 0 ? s : fn(s);
    }).join('');
  };
  const renvois = (x) => {
    if (!RE_SIGLES) return x.def;
    const faits = new Set();
    return parTexte(x.def, (s) => s.replace(RE_SIGLES, (m, a, k) => {
      const id = SIGLES.get(k);
      if (id === x.id || faits.has(k)) return m;
      faits.add(k);
      return `${a}<a class="d-x" href="#${id}" data-go="${id}" title="Voir « ${esc(PAR_ID[id].t)} »">${k}</a>`;
    }));
  };
  const marque = (s, q) => {
    if (!q) return s;
    const p = plie(s); let out = '', i = 0, j;
    while ((j = p.indexOf(q, i)) >= 0) { out += s.slice(i, j) + '<mark>' + s.slice(j, j + q.length) + '</mark>'; i = j + q.length; }
    return out + s.slice(i);
  };

  /* ---------- État ---------- */
  let vue = 'az', dom = '', q = '';
  try { const v = localStorage.getItem('tssr-dico-vue'); if (v === 'dom' || v === 'az') vue = v; } catch (e) {}

  const filtre = () => T.filter((x) => (!dom || x.doms.includes(dom)) && (!q || x.txt.includes(q)));

  const carte = (x, d0) => {
    const c = (DOM[d0] || DOM[x.doms[0]] || {}).c || 'var(--ac)';
    const src = x.ids.map((id) => { const c2 = COURS[id]; return `<a href="${c2.href}" title="${esc(c2.t)}"><b>M${c2.m}</b>${esc(c2.t)}</a>`; }).join('');
    return `<article class="d-t" ${d0 ? `data-t="${x.id}"` : `id="${x.id}" data-t="${x.id}"`} style="--dc:${c}">
      <div class="d-t-h"><h3>${marque(esc(x.t), q)}${x.f ? `<small>${marque(esc(x.f), q)}</small>` : ''}</h3>
        <button type="button" class="d-lien" data-copie="${x.id}" title="Copier le lien vers ce terme" aria-label="Copier le lien vers ${esc(x.t)}"><svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg></button></div>
      <div class="d-tags">${x.doms.map((k) => `<button type="button" class="d-tag" data-dom="${k}" style="--dc:${DOM[k].c}">${esc(DOM[k].nom)}</button>`).join('')}${x.deCours ? '<span class="d-cours">· définition du cours</span>' : ''}</div>
      <p>${parTexte(renvois(x), (s) => marque(s, q))}</p>
      ${src ? `<div class="d-src"><span>Dans les cours</span>${src}</div>` : ''}
    </article>`;
  };

  const vide = () => `<p class="c-empty">Aucun terme ne correspond à « ${esc($('find').value.trim())} »${dom ? ` dans le domaine ${esc(DOM[dom].nom)}` : ''}.</p>`;

  const draw = () => {
    const L = filtre();
    $('vues').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === vue)));
    $('doms').querySelectorAll('.d-dom').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dom === dom)));
    $('etat').innerHTML = `<b>${L.length}</b> terme${L.length > 1 ? 's' : ''}${dom ? ` · ${esc(DOM[dom].nom)}` : ''}${q ? ` · « ${esc($('find').value.trim())} »` : ''}`
      + (dom || q ? '<button type="button" id="raz">Tout afficher</button>' : '');

    const az = $('az');
    if (vue === 'az') {
      const par = {};
      L.forEach((x) => (par[x.l] = par[x.l] || []).push(x));
      const lettres = ['0-9'].concat('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));
      az.hidden = !L.length;
      az.innerHTML = lettres.map((l) => par[l] ? `<a href="#lettre-${l}" data-l="${l}">${l === '0-9' ? '#' : l}</a>` : `<span aria-hidden="true">${l === '0-9' ? '#' : l}</span>`).join('');
      $('contenu').innerHTML = L.length ? lettres.filter((l) => par[l]).map((l) =>
        `<section class="d-sec" id="lettre-${l}"><h2>${l === '0-9' ? '0 – 9' : l}<small>${par[l].length} terme${par[l].length > 1 ? 's' : ''}</small></h2><div class="d-grid">${par[l].map((x) => carte(x)).join('')}</div></section>`).join('') : vide();
    } else {
      az.hidden = true;
      const secs = DOMS.filter((d) => !dom || d.k === dom).map((d) => {
        const l = L.filter((x) => x.doms.includes(d.k));
        return l.length ? `<section class="d-sec dom" id="dom-${d.k}" style="--dc:${d.c}"><h2><i></i>${esc(d.nom)}<small>${l.length} terme${l.length > 1 ? 's' : ''}</small></h2><div class="d-grid">${l.map((x) => carte(x, d.k)).join('')}</div></section>` : '';
      }).join('');
      $('contenu').innerHTML = secs || vide();
    }
  };

  /* ---------- Aller à un terme ---------- */
  const flash = (el) => { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); };
  const aller = (id) => {
    if (!PAR_ID[id]) return;
    let el = document.querySelector(`[data-t="${id}"]`);
    if (!el) { q = ''; $('find').value = ''; dom = ''; draw(); el = document.querySelector(`[data-t="${id}"]`); }
    if (!el) return;
    el.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' });
    flash(el);
    history.replaceState(null, '', '#' + id);
  };

  /* ---------- En-tête et filtres ---------- */
  const lies = T.filter((x) => x.ids.length).length;
  $('kpi').innerHTML = [[T.length, 'termes'], [DOMS.length, 'domaines'], [lies, 'reliés aux cours']]
    .map(([v, l]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('');
  $('doms').innerHTML = DOMS.map((d) => `<button type="button" class="d-dom" data-dom="${d.k}" style="--dc:${d.c}" aria-pressed="false">${esc(d.nom)} <b>${T.filter((x) => x.doms.includes(d.k)).length}</b></button>`).join('');

  const choisirDom = (k) => {
    dom = dom === k ? '' : k; draw();
    history.replaceState(null, '', dom ? '#d-' + dom : location.pathname + location.search);
    $('doms').scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'start' });
  };

  $('vues').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-v]'); if (!b || b.dataset.v === vue) return;
    vue = b.dataset.v; try { localStorage.setItem('tssr-dico-vue', vue); } catch (er) {} draw();
  });
  $('doms').addEventListener('click', (e) => { const b = e.target.closest('.d-dom'); if (b) choisirDom(b.dataset.dom); });

  let tempo;
  $('find').addEventListener('input', () => { clearTimeout(tempo); tempo = setTimeout(() => { q = plie($('find').value.trim()); draw(); }, 120); });
  $('find').addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('find').value = ''; q = ''; draw(); } });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) { e.preventDefault(); $('find').focus(); }
  });

  $('hasard').addEventListener('click', () => {
    const L = filtre(); if (!L.length) return;
    aller(L[Math.floor(Math.random() * L.length)].id);
  });

  document.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]'); if (go) { e.preventDefault(); aller(go.dataset.go); return; }
    const tg = e.target.closest('.d-tag'); if (tg) { choisirDom(tg.dataset.dom); return; }
    if (e.target.closest('#raz')) { dom = ''; q = ''; $('find').value = ''; draw(); history.replaceState(null, '', location.pathname + location.search); return; }
    const lt = e.target.closest('.d-az a'); if (lt) { e.preventDefault(); const s = $('lettre-' + lt.dataset.l); if (s) s.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'start' }); return; }
    const cp = e.target.closest('[data-copie]');
    if (cp) {
      const url = location.origin + location.pathname + '#' + cp.dataset.copie;
      const ok = () => { cp.classList.add('ok'); cp.title = 'Lien copié'; setTimeout(() => { cp.classList.remove('ok'); cp.title = 'Copier le lien vers ce terme'; }, 1500); };
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(ok, () => { history.replaceState(null, '', '#' + cp.dataset.copie); ok(); });
    }
  });

  /* ---------- Démarrage ---------- */
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('d-') && DOM[h.slice(2)]) dom = h.slice(2);
  draw();
  if (h.startsWith('t-')) requestAnimationFrame(() => aller(h));
}
