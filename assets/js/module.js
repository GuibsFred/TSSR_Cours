/* ==========================================================================
   TSSR.lab — page d'un module (module.html?n=4)
   En-tête dans le style du bandeau, puis le sommaire : une ligne par cours.
   Les données viennent de assets/data/donnees.js (cours[].chapitres).
   Chargé AVANT site.js.
   ========================================================================== */
{
  const D = window.TSSR || {};
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (id) => document.getElementById(id);
  const rgba = (hex, a) => { const h = parseInt(hex.slice(1), 16); return `rgba(${h >> 16},${(h >> 8) & 255},${h & 255},${a})`; };
  const MODS = D.cours || [];
  const F = D.formation || {};
  const ORDRE = (F.ordre && F.ordre.length ? F.ordre : MODS.map((m) => m.n)).filter((n) => MODS.some((m) => m.n === n));
  const n = Number(new URLSearchParams(location.search).get('n'));
  const m = MODS.find((x) => x.n === n);

  /* État d'un cours : disponible sur le site, sinon selon la source trouvée dans le ZIP */
  const ETAT = {
    dispo: ['Disponible', 'ok'],
    complet: ['À intégrer', 'todo'],
    partiel: ['À intégrer · source incomplète', 'todo'],
    pdf: ['PDF seulement', 'pdf'],
    vide: ['Contenu manquant', 'miss']
  };
  const etatDe = (c) => (c.href ? 'dispo' : ETAT[c.src] ? c.src : 'complet');
  /* Ma progression (localStorage « tssr-prog », tenu par site.js, chargé après ce fichier) */
  const PG = (() => {
    let p = {}; try { p = JSON.parse(localStorage.getItem('tssr-prog')) || {}; } catch (e) {}
    const f = p.faits || {}, sc = p.scores || {}, v = p.vus || {};
    const fait = (id) => !!f[id] || !!(sc[id] && sc[id].tot && sc[id].best / sc[id].tot >= 0.8);
    return { etat: (id) => (fait(id) ? 'fait' : (v[id] || sc[id]) ? 'encours' : ''), score: (id) => sc[id] };
  })();
  const idDe = (i) => `m${String(n).padStart(2, '0')}-c${String(i + 1).padStart(2, '0')}`;
  const ARROW = '<svg class="i go" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  if (!m) {
    $('crumb').innerHTML = '<a href="cours.html">Cours</a>';
    $('head').innerHTML = '<div class="md-none"><h1 id="md-titre">Module introuvable</h1><p>Ce module n\'existe pas. Retourne à la liste des modules.</p><a class="btn" href="cours.html" style="display:inline-flex">← Tous les modules</a></div>';
    document.querySelector('.md-sec').hidden = true;
  } else {
    const col = (window.TSSR_BC || {})[m.bloc] || '#FF9A3C';
    const ch = m.chapitres || [];
    const nbDispo = ch.filter((c) => c.href).length;
    const nbManque = ch.filter((c) => !c.href && (c.src === 'vide' || c.src === 'pdf')).length;
    const bloc = (D.blocs || []).find((b) => b.n === m.bloc);
    document.title = `TSSR.lab — Module ${m.n} · ${m.titre}`;
    document.body.style.setProperty('--n', col);
    document.body.style.setProperty('--nb', rgba(col, 0.2));

    $('crumb').innerHTML = `<a href="cours.html">Cours</a> › <b>Module ${m.n}</b>`;

    const etats = ch.map((c, i) => (c.href ? PG.etat(idDe(i)) : ''));
    const nbFait = etats.filter((e) => e === 'fait').length, nbEnCours = etats.filter((e) => e === 'encours').length;
    const pct = nbDispo ? Math.round((nbFait / nbDispo) * 100) : 0;
    $('head').innerHTML = `
      ${window.TSSR_visuel(m, 0)}
      <div class="md-info">
        <div class="md-k">Module ${m.n}${bloc ? ` · Bloc ${bloc.n} · ${esc(bloc.titre)}` : ''}${m.msp ? '<em>Mise en situation</em>' : ''}</div>
        <h1 id="md-titre">${esc(m.titre)}</h1>
        <div class="md-stats">
          <span><b>${ch.length}</b> cours</span>
          <span class="md-ok"><b>${nbFait}</b> terminé${nbFait > 1 ? 's' : ''}</span>
          ${nbEnCours ? `<span class="md-en"><b>${nbEnCours}</b> commencé${nbEnCours > 1 ? 's' : ''}</span>` : ''}
          ${nbManque ? `<span class="warn"><b>${nbManque}</b> à récupérer</span>` : ''}
        </div>
        <div class="md-bar" role="img" aria-label="Ma progression : ${nbFait} cours terminés sur ${nbDispo}" title="Ma progression : ${pct} %"><i style="width:${pct}%"></i></div>
      </div>`;

    const verrou = !!(window.TSSR_VERROU && window.TSSR_VERROU.ferme(m.n));
    $('leg').textContent = verrou ? '🔒 Module pas encore commencé : ' + window.TSSR_VERROU.libelle(m.n).toLowerCase() + '.' : ch.length ? 'Clique sur un cours disponible pour l\'ouvrir.' : '';
    $('list').innerHTML = ch.length ? ch.map((c, i) => {
      const e = etatDe(c);
      let [lib, cls] = ETAT[e];
      const pe = etats[i], sc = c.href ? PG.score(idDe(i)) : null;
      if (c.href && verrou) [lib, cls] = ['🔒 Verrouillé', 'lock'];
      else if (c.href) [lib, cls] = pe === 'fait' ? ['✓ Terminé', 'ok'] : pe === 'encours' ? ['Commencé', 'en'] : ['À lire', 'lire'];
      const inner = `<span class="md-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="md-t">${esc(c.t)}</span>
        ${sc && sc.tot ? `<span class="md-sc" title="Meilleur score au quiz">${sc.best}/${sc.tot}</span>` : ''}<span class="md-pill ${cls}">${lib}</span>${c.href && !verrou ? ARROW : '<span class="md-gap"></span>'}`;
      const lien = c.href && !verrou;
      return `<li class="md-row${lien ? ' on' : ''}${pe ? ' is-' + pe : ''}" style="animation-delay:${(0.2 + i * 0.03).toFixed(2)}s">${lien ? `<a href="${esc(c.href)}">${inner}</a>` : `<div>${inner}</div>`}</li>`;
    }).join('') : '<li class="md-empty">Aucun cours importé pour ce module.</li>';

    /* Modules précédent / suivant, dans l'ordre de la formation */
    const k = ORDRE.indexOf(m.n);
    const lien = (x, sens) => {
      const mm = MODS.find((y) => y.n === x);
      return mm ? `<a class="md-pn-a ${sens}" href="module.html?n=${mm.n}"><span>${sens === 'prev' ? '← Module précédent' : 'Module suivant →'}</span><b>${mm.n} · ${esc(mm.titre)}</b></a>` : '<span></span>';
    };
    $('pn').innerHTML = lien(ORDRE[k - 1], 'prev') + lien(ORDRE[k + 1], 'next');
  }
}
