/* ==========================================================================
   TSSR.lab — onglet « QCM »
   Les questions viennent de assets/data/qcm.js (window.TSSR_QCM), généré
   depuis les cours par outils/extraire-qcm.ps1 : rien à saisir à la main.
   Les résultats sont gardés par window.TSSR_PROG (site.js), sur l'appareil.
   Modes : un cours · révision d'un module (20 questions) · examen blanc
   (40 questions, 40 min, correction à la fin) · mes erreurs.
   Chargé APRÈS site.js.
   ========================================================================== */
{
  const D = window.TSSR || {};
  const QCM = window.TSSR_QCM || {};
  const PROG = window.TSSR_PROG;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const pad = (n) => String(n).padStart(2, '0');
  const BC = window.TSSR_BC || { 1: '#FF9A3C', 2: '#4FA8FF', 3: '#40E0D0' };
  const LET = 'ABCDEF';
  const REUSSI = 0.8;
  const EXAMEN = { n: 40, min: 40 };
  const REVISION = 20;
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Catalogue : un QCM par cours publié ---------- */
  const MODS = [];
  const COURS = {};
  const VR = window.TSSR_VERROU; /* modules pas encore commencés : ni fiches ni QCM */
  (D.cours || []).forEach((m) => {
    if (VR && VR.ferme(m.n)) return;
    const list = [];
    (m.chapitres || []).forEach((c, i) => {
      const id = `m${pad(m.n)}-c${pad(i + 1)}`;
      if (!QCM[id] || !QCM[id].length) return;
      const o = { id, m: m.n, c: i + 1, t: c.t || c, href: c.href || '', mod: m, q: QCM[id] };
      COURS[id] = o; list.push(o);
    });
    if (list.length) MODS.push({ m, list });
  });
  const TOUS = Object.values(COURS);
  const NBQ = TOUS.reduce((s, c) => s + c.q.length, 0);

  const sc = (id) => (PROG && PROG.etat.scores[id]) || null;
  const etat = (id) => { const s = sc(id); if (!s || !s.tot) return 'afaire'; return s.best / s.tot >= REUSSI ? 'reussi' : 'retravailler'; };
  const erreurs = () => (PROG ? Object.keys(PROG.etat.erreurs) : []).filter((k) => { const [id, i] = k.split('#'); return COURS[id] && COURS[id].q[+i]; });
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const melange = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const question = (id, i) => {
    const [q, ch, ok, ex] = COURS[id].q[i];
    return { id, i, q, ex, ch: melange(ch.map((t, k) => ({ t, ok: k === ok }))) };
  };

  /* ======================================================================
     Liste
     ====================================================================== */
  let filtre = 'tous', bloc = 'tous';
  const ICO = {
    cours: 'M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 21V5M9 8h6M9 12h4',
    module: 'M4 6h16M4 12h16M4 18h10M18 16l2 2 3-4',
    examen: 'M12 7v5l3 2M12 22a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 2h6',
    erreurs: 'M12 3l9 16H3zM12 10v4M12 17h.01'
  };
  const mode = (cle, c, titre, texte, pied, attr = '') => `<button type="button" class="q-mode" data-mode="${cle}" style="--mc:${c}"${attr}>
      <span class="q-mode-h"><span class="q-mode-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[cle]}"/></svg></span><b>${titre}</b></span>
      <p>${texte}</p><small>${pied}</small></button>`;

  const drawHead = () => {
    const n = (e) => TOUS.filter((c) => etat(c.id) === e).length;
    const err = erreurs().length;
    $('kpi').innerHTML = [[NBQ.toLocaleString('fr-FR'), 'questions'], [TOUS.length, 'QCM'], [n('reussi'), 'réussis'], [err, 'erreurs à revoir']]
      .map(([v, l]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('');
    let ex = null; try { ex = JSON.parse(store.get('tssr-qcm-examen')); } catch (e) {}
    const opts = MODS.map(({ m, list }) => `<option value="${m.n}">Module ${m.n} · ${esc(m.titre)} (${list.reduce((s, c) => s + c.q.length, 0)} q.)</option>`).join('');
    $('modes').innerHTML =
      mode('cours', '#4FA8FF', 'Un cours', 'Choisis un cours dans la liste : réponse et explication après chaque question.', `${TOUS.length} QCM disponibles`, ' data-cible="grid"')
      + `<div class="q-mode" style="--mc:#40E0D0;cursor:default"><span class="q-mode-h"><span class="q-mode-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO.module}"/></svg></span><b>Réviser un module</b></span>
          <p>${REVISION} questions tirées au hasard dans tous les cours du module.</p>
          <select id="mod-sel" aria-label="Module à réviser">${opts}</select>
          <button type="button" class="btn" data-mode="module" style="min-height:36px;justify-content:center">Lancer la révision</button></div>`
      + mode('examen', '#E8914C', 'Examen blanc', `${EXAMEN.n} questions sur toute la formation, ${EXAMEN.min} minutes. La correction arrive à la fin.`, ex ? `Dernier examen : ${ex.ok}/${ex.tot} · meilleur ${ex.best}/${ex.tot}` : 'Jamais passé')
      + mode('erreurs', '#FF6B5E', 'Mes erreurs', 'Les questions ratées reviennent jusqu\'à ce que tu y répondes juste.', err ? `${err} question${err > 1 ? 's' : ''} à revoir` : 'Aucune erreur enregistrée', err ? '' : ' disabled');
    const E = [['tous', 'Tous', TOUS.length], ['afaire', 'À faire', n('afaire')], ['retravailler', 'À retravailler', n('retravailler')], ['reussi', 'Réussis', n('reussi')]];
    $('etats').innerHTML = E.map(([v, l, k]) => `<button type="button" data-f="${v}" aria-pressed="${v === filtre}">${l} · ${k}</button>`).join('');
    $('blocs').innerHTML = [['tous', 'Tous les blocs']].concat((D.blocs || []).map((b) => [String(b.n), 'Bloc ' + b.n]))
      .map(([v, l]) => `<button type="button" data-b="${v}" aria-pressed="${v === bloc}">${l}</button>`).join('');
  };

  const badge = (id) => {
    const s = sc(id), e = etat(id);
    if (e === 'afaire') return '<span class="q-b">À faire</span>';
    const p = Math.round(s.best / s.tot * 100);
    return `<span class="q-b ${e === 'reussi' ? 'ok' : 'ko'}" title="Meilleur score ${s.best}/${s.tot}">${e === 'reussi' ? '✓ ' : ''}${p} %</span>`;
  };

  const draw = () => {
    const q = norm($('find').value.trim());
    const html = MODS.filter(({ m }) => bloc === 'tous' || String(m.bloc) === bloc).map(({ m, list }) => {
      const vus = list.filter((c) => (filtre === 'tous' || etat(c.id) === filtre) && (!q || norm(c.t + ' ' + m.titre + ' module ' + m.n).includes(q)));
      if (!vus.length) return '';
      const ok = list.filter((c) => etat(c.id) === 'reussi').length;
      const nq = list.reduce((s, c) => s + c.q.length, 0);
      return `<section class="q-mod" style="--sc:${BC[m.bloc] || '#888'}" aria-labelledby="qm-${m.n}">
        <div class="q-mod-h"><span class="q-num">${m.n}</span>
          <div class="q-mod-t"><h2 id="qm-${m.n}">${esc(m.titre)}</h2><span>${list.length} QCM · ${nq} questions · ${ok} réussi${ok > 1 ? 's' : ''}</span>
          <div class="q-meter" aria-hidden="true"><i style="width:${(ok / list.length * 100).toFixed(1)}%"></i></div></div>
          <button type="button" class="q-rev" data-rev="${m.n}">Réviser le module</button></div>
        <ul class="q-rows">${vus.map((c) => `<li><button type="button" class="q-row" data-id="${c.id}"><span class="k">${pad(c.c)}</span><span class="t">${esc(c.t)}</span><span class="n">${c.q.length} q.</span>${badge(c.id)}</button></li>`).join('')}</ul>
      </section>`;
    }).join('');
    $('grid').innerHTML = html || `<p class="c-empty">${q ? `Aucun QCM ne correspond à « ${esc($('find').value.trim())} ».` : 'Aucun QCM dans cette catégorie pour l\'instant.'}</p>`;
  };

  /* ======================================================================
     Lecteur
     ====================================================================== */
  let S = null; /* session en cours */
  let tic = null;

  const montrer = (jeu) => {
    $('liste').style.display = jeu ? 'none' : 'contents';
    $('jeu').hidden = !jeu;
    if (!jeu) { clearInterval(tic); S = null; drawHead(); draw(); }
    scrollTo({ top: 0, behavior: reduit ? 'auto' : 'smooth' });
  };

  const lancer = (type, qs, titre, extra = {}) => {
    if (!qs.length) return;
    S = { type, titre, qs, pos: 0, rep: qs.map(() => null), vu: qs.map(() => false), fin: 0, ...extra };
    if (type === 'examen') { S.fin = Date.now() + EXAMEN.min * 60000; clearInterval(tic); tic = setInterval(horloge, 1000); }
    if (type === 'cours') history.replaceState(null, '', '#' + extra.cours);
    montrer(true); ecran();
  };
  const lancerCours = (id) => { const c = COURS[id]; if (c) lancer('cours', c.q.map((_, i) => question(id, i)), c.t, { cours: id, sur: `Module ${c.m} · cours ${c.c}` }); };
  const lancerModule = (n) => {
    const M = MODS.find((x) => x.m.n === +n); if (!M) return;
    const tout = M.list.flatMap((c) => c.q.map((_, i) => [c.id, i]));
    lancer('module', melange(tout).slice(0, REVISION).map(([id, i]) => question(id, i)), M.m.titre, { sur: `Révision · module ${M.m.n}`, mod: M.m.n });
  };
  const lancerExamen = () => {
    /* Tirage réparti : au plus une question par cours tant que c'est possible */
    const parCours = melange(TOUS).map((c) => [c.id, Math.floor(Math.random() * c.q.length)]);
    lancer('examen', parCours.slice(0, EXAMEN.n).map(([id, i]) => question(id, i)), 'Examen blanc', { sur: `${EXAMEN.n} questions · ${EXAMEN.min} min` });
  };
  const lancerErreurs = (cles) => {
    const L = melange(cles || erreurs()).map((k) => k.split('#')).map(([id, i]) => question(id, +i));
    lancer('erreurs', L, 'Mes erreurs', { sur: `${L.length} question${L.length > 1 ? 's' : ''} à revoir` });
  };

  const horloge = () => {
    if (!S || S.type !== 'examen') return clearInterval(tic);
    const r = Math.max(0, S.fin - Date.now());
    const el = $('q-time');
    if (el) { el.textContent = `${Math.floor(r / 60000)}:${pad(Math.floor(r / 1000) % 60)}`; el.classList.toggle('low', r < 5 * 60000); }
    if (r <= 0) { clearInterval(tic); resultat(true); }
  };

  const avecCorrection = () => S.type !== 'examen';

  const ecran = () => {
    const Q = S.qs[S.pos], r = S.rep[S.pos], corrige = avecCorrection() && S.vu[S.pos];
    const C = COURS[Q.id];
    const choix = Q.ch.map((c, k) => {
      let cls = '';
      if (corrige) cls = c.ok ? ' good' : k === r ? ' bad' : '';
      else if (k === r) cls = ' sel';
      return `<li><button type="button" class="q-c${cls}" data-k="${k}"${corrige ? ' disabled' : ''}><span class="l">${LET[k]}</span><span>${esc(c.t)}</span></button></li>`;
    }).join('');
    const juste = corrige && Q.ch[r] && Q.ch[r].ok;
    const expl = corrige ? `<p class="q-ex" style="--xc:${juste ? '#4CC38A' : '#FF6B5E'}"><b>${juste ? 'Bonne réponse.' : 'Pas tout à fait.'}</b> ${esc(Q.ex)}</p>` : '';
    const dernier = S.pos === S.qs.length - 1;
    const suivant = avecCorrection()
      ? (corrige ? `<button type="button" class="btn pri" data-act="next">${dernier ? 'Voir le résultat' : 'Question suivante →'}</button>` : `<button type="button" class="btn pri" data-act="valider"${r == null ? ' disabled' : ''}>Valider</button>`)
      : `<button type="button" class="btn pri" data-act="next"${r == null ? ' disabled' : ''}>${dernier ? 'Terminer l\'examen' : 'Question suivante →'}</button>`;
    const faites = S.type === 'examen' ? S.rep.filter((x) => x != null).length : S.pos + (corrige ? 1 : 0);
    $('jeu').innerHTML = `
      <div class="q-top">
        <button type="button" class="btn" data-act="quitter">← Liste des QCM</button>
        <div class="q-what"><small>${esc(S.sur || '')}</small><b>${esc(S.titre)}</b></div>
        ${S.type === 'examen' ? '<span class="q-time" id="q-time" aria-label="Temps restant">--:--</span>' : ''}
      </div>
      <div class="q-prog"><span>Question ${S.pos + 1} / ${S.qs.length}</span><div class="q-meter"><i style="width:${(faites / S.qs.length * 100).toFixed(1)}%"></i></div></div>
      <div class="q-card">
        ${S.type !== 'cours' ? `<span class="q-src">Module ${C.m} · ${esc(C.t)}</span>` : ''}
        <h2 class="q-q" id="q-q">${esc(Q.q)}</h2>
        <ul class="q-ch" role="group" aria-labelledby="q-q">${choix}</ul>
        ${expl}
        <div class="q-act">
          ${S.type === 'examen' && S.pos > 0 ? '<button type="button" class="btn" data-act="prev">← Précédente</button>' : '<span class="hint">Clavier : touches 1 à 4 ou A à D, puis Entrée.</span>'}
          ${suivant}
        </div>
      </div>`;
    if (S.type === 'examen') horloge();
  };

  const valider = () => {
    if (S.rep[S.pos] == null) return;
    S.vu[S.pos] = true;
    const Q = S.qs[S.pos];
    if (PROG) PROG.erreur(`${Q.id}#${Q.i}`, !Q.ch[S.rep[S.pos]].ok);
    ecran();
  };
  const suivante = () => {
    if (S.pos < S.qs.length - 1) { S.pos++; ecran(); $('jeu').querySelector('.q-c')?.focus({ preventScroll: true }); }
    else resultat(false);
  };

  const resultat = (tempsEcoule) => {
    clearInterval(tic);
    const T = S.qs.map((Q, k) => ({ Q, r: S.rep[k], ok: S.rep[k] != null && Q.ch[S.rep[k]].ok }));
    const ok = T.filter((x) => x.ok).length, tot = T.length, p = Math.round(ok / tot * 100);
    if (S.type === 'examen' && PROG) T.forEach((x) => PROG.erreur(`${x.Q.id}#${x.Q.i}`, !x.ok));
    if (S.type === 'cours' && PROG) PROG.score(S.cours, ok, tot);
    if (S.type === 'examen') {
      let ex = {}; try { ex = JSON.parse(store.get('tssr-qcm-examen')) || {}; } catch (e) {}
      store.set('tssr-qcm-examen', JSON.stringify({ ok, tot, best: Math.max(ex.best || 0, ok), date: Date.now() }));
    }
    const rc = p >= REUSSI * 100 ? '#4CC38A' : p >= 50 ? '#F08A35' : '#FF6B5E';
    const titre = p === 100 ? 'Sans faute !' : p >= REUSSI * 100 ? 'QCM réussi' : p >= 50 ? 'Encore un effort' : 'À retravailler';
    const msg = (tempsEcoule ? 'Temps écoulé : les questions sans réponse comptent comme fausses. ' : '')
      + (p >= REUSSI * 100 ? 'Au-dessus de 80 %, le cours est compté comme acquis dans ta progression.' : 'Relis les explications ci-dessous, puis refais tes erreurs : elles restent dans « Mes erreurs » jusqu\'à une bonne réponse.');
    const rates = T.filter((x) => !x.ok);
    const C = S.cours ? COURS[S.cours] : null;
    $('jeu').innerHTML = `
      <div class="q-top">
        <button type="button" class="btn" data-act="quitter">← Liste des QCM</button>
        <div class="q-what"><small>${esc(S.sur || '')}</small><b>${esc(S.titre)}</b></div>
      </div>
      <div class="q-card">
        <div class="q-res">
          <div class="q-ring" style="--p:${p};--rc:${rc}"><div><span><b>${ok}/${tot}</b>${p} %</span></div></div>
          <div style="flex:1;min-width:220px"><h2>${titre}</h2><p>${msg}</p></div>
        </div>
        <div class="q-act" style="justify-content:flex-start">
          ${rates.length ? '<button type="button" class="btn pri" data-act="refaire">Refaire mes erreurs</button>' : ''}
          <button type="button" class="btn" data-act="rejouer">Recommencer</button>
          ${C && C.href ? `<a class="btn" href="${esc(C.href)}">Revoir le cours</a>` : ''}
        </div>
      </div>
      ${rates.length ? `<div class="q-card"><h2 class="q-q" style="font-size:20px">${rates.length} question${rates.length > 1 ? 's' : ''} à revoir</h2>
        <ul class="q-errs">${rates.map(({ Q, r }) => {
          const Cx = COURS[Q.id], bonne = Q.ch.find((c) => c.ok);
          return `<li class="q-err"><b>${esc(Q.q)}</b>
            <span class="yo">${r == null ? 'Sans réponse' : '✗ ' + esc(Q.ch[r].t)}</span>
            <span class="ri">✓ ${esc(bonne ? bonne.t : '')}</span>
            <em>${esc(Q.ex)}</em>
            ${S.type !== 'cours' && Cx.href ? `<a href="${esc(Cx.href)}">Module ${Cx.m} · ${esc(Cx.t)} →</a>` : ''}</li>`;
        }).join('')}</ul></div>` : ''}`;
    S.rates = rates.map(({ Q }) => `${Q.id}#${Q.i}`);
    S.fini = true;
  };

  /* ---------- Évènements ---------- */
  const choisir = (k) => {
    if (!S || S.fini || k >= S.qs[S.pos].ch.length) return;
    if (avecCorrection() && S.vu[S.pos]) return;
    S.rep[S.pos] = k; ecran();
    $('jeu').querySelector(`.q-c[data-k="${k}"]`)?.focus({ preventScroll: true });
  };
  const rejouer = () => {
    const s = S;
    if (s.type === 'cours') lancerCours(s.cours);
    else if (s.type === 'module') lancerModule(s.mod);
    else if (s.type === 'examen') lancerExamen();
    else lancerErreurs();
  };
  const quitter = () => {
    if (S && !S.fini && S.type === 'examen' && S.rep.some((x) => x != null) && !confirm('Quitter l\'examen blanc ? Tes réponses seront perdues.')) return;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    montrer(false);
  };

  $('jeu').addEventListener('click', (e) => {
    const c = e.target.closest('.q-c'); if (c) return choisir(+c.dataset.k);
    const b = e.target.closest('[data-act]'); if (!b || !S) return;
    const a = b.dataset.act;
    if (a === 'quitter') quitter();
    else if (a === 'valider') valider();
    else if (a === 'next') suivante();
    else if (a === 'prev' && S.pos > 0) { S.pos--; ecran(); }
    else if (a === 'rejouer') rejouer();
    else if (a === 'refaire') { const r = S.rates; S = null; lancerErreurs(r); }
  });
  addEventListener('keydown', (e) => {
    if (!S || S.fini || $('jeu').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName || '')) return;
    const k = e.key.toUpperCase();
    let i = '1234'.indexOf(k); if (i < 0 && k.length === 1) i = 'ABCD'.indexOf(k);
    if (i >= 0) { e.preventDefault(); choisir(i); return; }
    if (e.key === 'Enter' && !(document.activeElement && document.activeElement.matches('[data-act]'))) {
      e.preventDefault();
      if (S.rep[S.pos] == null) return;
      if (avecCorrection() && !S.vu[S.pos]) valider(); else suivante();
    }
  });

  $('modes').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mode]'); if (!b || b.disabled) return;
    const m = b.dataset.mode;
    if (m === 'cours') $('grid').scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'start' });
    else if (m === 'module') lancerModule($('mod-sel').value);
    else if (m === 'examen') lancerExamen();
    else if (m === 'erreurs') lancerErreurs();
  });
  $('grid').addEventListener('click', (e) => {
    const r = e.target.closest('[data-rev]'); if (r) return lancerModule(r.dataset.rev);
    const b = e.target.closest('.q-row'); if (b) lancerCours(b.dataset.id);
  });
  $('etats').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    filtre = b.dataset.f; $('etats').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw();
  });
  $('blocs').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    bloc = b.dataset.b; $('blocs').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw();
  });
  $('find').addEventListener('input', draw);

  drawHead();
  draw();
  /* Lien direct : qcm.html#m04-c02 ouvre le QCM du cours, qcm.html#erreurs les erreurs */
  const h = decodeURIComponent(location.hash.slice(1));
  if (COURS[h]) lancerCours(h);
  else if (h === 'erreurs' && erreurs().length) lancerErreurs();
}
