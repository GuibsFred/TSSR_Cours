/* ==========================================================================
   TSSR.lab — page « Cours »
   Deux vues :
   - « Ma formation » (par défaut) : ordre réel du planning (TSSR.formation),
     état de chaque module selon MA progression (terminé / en cours / à faire) ;
   - « Programme » : ordre officiel, regroupé par bloc.
   Les cours viennent de assets/data/donnees.js. Chargé AVANT site.js.
   ========================================================================== */
{
  const D = window.TSSR || {};
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (id) => document.getElementById(id);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const COURS = D.cours || [];
  const BLOCS = D.blocs || [];
  const F = D.formation || {};
  const byN = Object.fromEntries(COURS.map((c) => [c.n, c]));
  const planning = Array.isArray(F.ordre) && F.ordre.length > 0;
  const ORDRE = (planning ? F.ordre : COURS.map((c) => c.n)).filter((n) => byN[n]);
  COURS.forEach((c) => { if (!ORDRE.includes(c.n)) ORDRE.push(c.n); });
  /* État d'un module selon MA progression (localStorage « tssr-prog », tenu par site.js) */
  const PG = (() => {
    let p = {}; try { p = JSON.parse(localStorage.getItem('tssr-prog')) || {}; } catch (e) {}
    const f = p.faits || {}, sc = p.scores || {}, v = p.vus || {};
    const fait = (id) => !!f[id] || !!(sc[id] && sc[id].tot && sc[id].best / sc[id].tot >= 0.8);
    const dm = /[?&]m=(\d+)/.exec((p.dernier || {}).href || '');
    return { etat: (id) => (fait(id) ? 'fait' : (v[id] || sc[id]) ? 'encours' : ''), dernierMod: dm ? Number(dm[1]) : 0 };
  })();
  const pad2 = (x) => String(x).padStart(2, '0');
  const prog = (c) => {
    const es = (c.chapitres || []).map((x, i) => (x.href ? PG.etat(`m${pad2(c.n)}-c${pad2(i + 1)}`) : null)).filter((x) => x !== null);
    return { total: es.length, fait: es.filter((e) => e === 'fait').length, touche: es.filter(Boolean).length };
  };
  const etat = (c) => { const p = prog(c); return p.total && p.fait === p.total ? 'fait' : p.touche ? 'encours' : 'avenir'; };
  const ETAT = { fait: 'Terminé', encours: 'En cours', avenir: 'À faire' };

  /* Couleurs : une par bloc, reprises de la palette du bandeau d'accueil */
  const BC = window.TSSR_BC;
  const rgba = (hex, a) => { const h = parseInt(hex.slice(1), 16); return `rgba(${h >> 16},${(h >> 8) & 255},${h & 255},${a})`; };
  const FLAG = 'M5 21V4M5 4h12l-2.5 4L17 12H5';

  const visuel = window.TSSR_visuel;
  /* ======================================================================
     Cartes
     ====================================================================== */
  const card = (c, i, vue) => {
    const n = BC[c.bloc] || BC[1];
    const ch = c.chapitres || [];
    const VR = window.TSSR_VERROU, verrou = !!(VR && VR.ferme(c.n));
    const tag = c.href && !verrou ? 'a' : 'article';
    const e = etat(c);
    const date = (F.dates || {})[c.n];
    const dispo = ch.filter((x) => x.href).length;
    const pr = prog(c);
    const suite = pr.touche ? ` · ${pr.fait}/${pr.total} terminé${pr.fait > 1 ? "s" : ""}` : dispo && dispo < ch.length ? ` · ${dispo} disponible${dispo > 1 ? "s" : ""}` : "";
    const meta = [ch.length ? `${ch.length} cours${suite}` : "Cours à importer", date].filter(Boolean).map(esc).join(" · ");
    const pill = verrou ? `<span class="pill lock" title="Module pas encore commencé">🔒 ${esc(VR.libelle(c.n))}</span>` : vue === 'formation' ? `<span class="pill e-${e}">${ETAT[e]}</span>` : `<span class="pill${c.href ? ' ok' : ''}">${c.href ? 'Disponible' : 'À rédiger'}</span>`;
    const memeOrdre = ORDRE.every((x, k) => x === k + 1);
    const etape = vue === 'formation' && planning && !memeOrdre ? `<span class="co-step">Étape ${ORDRE.indexOf(c.n) + 1}</span>` : '';
    return `<${tag} class="card tc co up${c.msp ? ' msp' : ''} e-${e}${vue === 'formation' && PG.dernierMod === c.n ? ' now' : ''}${verrou ? ' verrou' : ''}" id="cours-${c.n}"${c.href && !verrou ? ` href="${esc(c.href)}"` : ''} style="--n:${n};--nb:${rgba(n, .2)};animation-delay:${(i * 0.05).toFixed(2)}s">
      ${visuel(c, i)}
      <div class="tb">
        <span class="tt">${esc(c.titre)}</span>
        <span class="ts co-k">Module ${c.n}${c.msp ? '<em>Mise en situation</em>' : ''}${etape}</span>
        ${ch.length ? `<ul class="co-ch">${ch.slice(0, 4).map((t) => `<li>${esc(t.t || t)}</li>`).join('')}${ch.length > 4 ? `<li>et ${ch.length - 4} autre${ch.length - 4 > 1 ? 's' : ''}…</li>` : ''}</ul>` : ''}
        <span class="tn"><span>${meta}</span>${pill}<svg class="i go" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
      </div>
    </${tag}>`;
  };

  /* ======================================================================
     Vues
     ====================================================================== */
  /* Vue « programme » (par blocs) disponible seulement si un bouton #vues est présent dans la page */
  let vue = $('vues') && store.get('tssr-cours-vue') === 'programme' ? 'programme' : 'formation';
  let filtre = 'tous';
  const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const match = (c, q) => !q || norm(c.titre + ' ' + (c.chapitres || []).map((x) => x.t || x).join(' ') + ' module ' + c.n).includes(q);

  const station = (c, cls = '') => c.msp
    ? `<button type="button" class="st msp ${cls}" data-go="${c.n}" title="Module ${c.n} · ${esc(c.titre)}" aria-label="Module ${c.n} : ${esc(c.titre)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${FLAG}"/></svg></button>`
    : `<button type="button" class="st ${cls}" data-go="${c.n}" title="Module ${c.n} · ${esc(c.titre)}" aria-label="Module ${c.n} : ${esc(c.titre)}">${c.n}</button>`;

  const drawHead = () => {
    const nb = (e) => COURS.filter((c) => etat(c) === e).length;
    const K = vue === 'formation'
      ? [[COURS.length, 'modules'], [nb('fait'), 'terminés'], [nb('encours'), 'en cours'], [nb('avenir'), 'à faire']]
      : [[COURS.length, 'modules'], [BLOCS.length, 'blocs'], [COURS.filter((c) => c.msp).length, 'mises en situation'], [COURS.filter((c) => c.href).length, 'disponibles']];
    $('kpi').innerHTML = K.map(([v, l]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('');
    $('lead').textContent = vue === 'formation'
      ? (planning ? `Les ${COURS.length} modules dans l'ordre où ils sont donnés pendant ta formation.` : `Les ${COURS.length} modules de la formation. Le planning n'est pas encore renseigné : ils s'affichent pour l'instant dans l'ordre du programme.`)
      : `Le programme officiel : ${COURS.length} modules répartis en ${BLOCS.length} blocs, dont ${COURS.filter((c) => c.msp).length} mises en situation professionnelles.`;

    if (vue === 'formation') {
      const list = ORDRE.map((n) => byN[n]);
      const last = Math.max(-1, ...list.map((c, i) => (etat(c) === 'fait' ? i : -1)));
      const p = list.length > 1 && last >= 0 ? (last / (list.length - 1)) * 100 : 0;
      $('track').innerHTML = `<div class="seg" style="--sc:#F08A35;flex:1 1 0">
        <span class="seg-l"><b>Ma formation</b> · ${planning ? 'ordre du planning' : 'ordre du programme en attendant le planning'}</span>
        <div class="stops prog-line" style="--p:${p.toFixed(1)}%">${list.map((c) => station(c, 'e-' + etat(c))).join('')}</div></div>`;
    } else {
      $('track').innerHTML = BLOCS.map((b) => {
        const list = COURS.filter((c) => c.bloc === b.n);
        return `<div class="seg" style="--sc:${BC[b.n] || '#888'};flex:${list.length} 1 0">
          <span class="seg-l"><b>Bloc ${b.n}</b> · ${esc(b.titre)}</span>
          <div class="stops">${list.map((c) => station(c)).join('')}</div></div>`;
      }).join('');
    }
    $('chips').innerHTML = (vue === 'formation'
      ? [['tous', 'Tous'], ['encours', 'En cours'], ['avenir', 'À faire'], ['fait', 'Terminés']]
      : [['tous', 'Tous'], ...BLOCS.map((b) => [String(b.n), 'Bloc ' + b.n])])
      .map(([v, l]) => `<button type="button" data-f="${v}" aria-pressed="${v === filtre}">${l}</button>`).join('');
    document.querySelectorAll('#vues button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === vue)));
  };

  const draw = () => {
    const q = norm($('find').value.trim());
    let html = '';
    if (vue === 'formation') {
      const list = ORDRE.map((n) => byN[n]).filter((c) => (filtre === 'tous' || etat(c) === filtre) && match(c, q));
      html = list.length ? `<div class="grid">${list.map((c, i) => card(c, i, 'formation')).join('')}</div>` : '';
    } else {
      html = BLOCS.filter((b) => filtre === 'tous' || String(b.n) === filtre).map((b) => {
        const list = COURS.filter((c) => c.bloc === b.n && match(c, q));
        if (!list.length) return '';
        return `<section class="bloc" style="--sc:${BC[b.n] || '#888'}" aria-labelledby="bloc-${b.n}-h">
          <div class="bloc-h"><h2 id="bloc-${b.n}-h"><span>Bloc ${b.n}</span> · ${esc(b.titre)}</h2><p>${esc(b.sous)}</p></div>
          <div class="grid">${list.map((c, i) => card(c, i, 'programme')).join('')}</div></section>`;
      }).join('');
    }
    const vide = q ? `Aucun cours ne correspond à « ${esc($('find').value.trim())} ».` : 'Aucun cours dans cette catégorie pour l\'instant.';
    $('blocs').innerHTML = html || `<p class="c-empty">${vide}</p>`;
  };

  /* --- Évènements --- */
  $('vues')?.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.dataset.v === vue) return;
    vue = b.dataset.v; filtre = 'tous'; store.set('tssr-cours-vue', vue); drawHead(); draw();
  });
  $('chips').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    filtre = b.dataset.f; $('chips').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw();
  });
  $('find').addEventListener('input', draw);
  $('track').addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]'); if (!b) return;
    if (filtre !== 'tous' || $('find').value) { filtre = 'tous'; $('find').value = ''; drawHead(); draw(); }
    const el = $('cours-' + b.dataset.go); if (!el) return;
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  });

  drawHead();
  draw();
  /* Remise à zéro de MA progression (ce navigateur seulement) */
  const raz = $('raz');
  if (raz) raz.addEventListener('click', () => {
    if (!confirm('Effacer ta progression (cours terminés, commencés, scores et erreurs des QCM) sur ce navigateur ?')) return;
    if (window.TSSR_PROG) window.TSSR_PROG.effacer(); else store.set('tssr-prog', '{}');
    location.reload();
  });
}