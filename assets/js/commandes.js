/* ==========================================================================
   TSSR.lab — onglet Commandes (liste à gauche, fiche à droite)
   Sources :
     TSSR_CMD_INDEX (commandes-index.js, généré) : commandes relevées dans les cours
     TSSR_CMD_DATA  (cmd-*.js)                   : fiches rédigées
       { sh, c, t: thème, d: description, s: syntaxe, o: options, x: danger, n: note, alias: [] }
       o : [option, rôle, exemple(s), '!' si dangereuse]  ou  ['#Titre de groupe']
     TSSR_CMD_EQ    (cmd-eq.js)                  : équivalences Bash / PowerShell / CMD
   ========================================================================== */
{
  const D = window.TSSR || {};
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- Terminaux et thèmes ---------- */
  const SH = {
    bash: { n: 'Bash', l: 'Bash · Linux', b: 'BASH', k: 'var(--bash)', p: '$' },
    ps:   { n: 'PowerShell', l: 'PowerShell', b: 'POWERSHELL', k: 'var(--ps)', p: 'PS C:\\>' },
    cmd:  { n: 'CMD', l: 'Invite de commandes', b: 'CMD', k: 'var(--cmd)', p: 'C:\\>' },
    ios:  { n: 'Cisco IOS', l: 'Cisco IOS', b: 'CISCO IOS', k: 'var(--ios)', p: '' }
  };
  const ORDRE = ['bash', 'ps', 'cmd', 'ios'];
  const TH = {
    aide: 'Aide et shell', fichiers: 'Fichiers et dossiers', texte: 'Texte et filtres', archives: 'Archives et sauvegarde',
    systeme: 'Système et matériel', processus: 'Processus et tâches', utilisateurs: 'Utilisateurs et groupes', droits: 'Droits et ACL',
    disques: 'Disques et stockage', demarrage: 'Démarrage et récupération', services: 'Services', journaux: 'Journaux',
    paquets: 'Paquets et logiciels', reseau: 'Réseau', distant: 'Accès à distance', securite: 'Sécurité et pare-feu',
    script: 'Scripting', objets: 'Objets et pipeline', ad: 'Active Directory', gpo: 'Stratégies de groupe', dns: 'DNS', dhcp: 'DHCP',
    partage: 'Partages et impression', web: 'Web et bases de données', virtualisation: 'Virtualisation', deploiement: 'Déploiement',
    consoles: 'Consoles et outils graphiques', cloud: 'Cloud et Microsoft 365', messagerie: 'Exchange et messagerie', sauvegarde: 'Sauvegarde et stockage', pki: 'Certificats et VPN', ios_base: 'IOS : base et configuration', ios_int: 'IOS : interfaces et VLAN',
    ios_route: 'IOS : routage', ios_secu: 'IOS : sécurité et accès', ios_diag: 'IOS : vérification et dépannage'
  };

  const coursInfo = (id) => {
    const m = /^m(\d+)-c(\d+)$/.exec(id); if (!m) return null;
    const n = +m[1], c = +m[2], mod = (D.cours || []).find((x) => x.n === n);
    const ch = mod && mod.chapitres ? mod.chapitres[c - 1] : null;
    return { n, c, mt: mod ? mod.titre : 'Module ' + n, t: ch ? ch.t : 'Cours ' + c, href: `cours-chapitre.html?m=${n}&c=${c}` };
  };

  /* ---------- Fusion fiches + index des cours ---------- */
  const idOf = (sh, c) => sh + '-' + c.toLowerCase().replace(/[^a-z0-9._-]+/g, '_');
  const key = (sh, c) => sh + '|' + c.toLowerCase();
  const byKey = new Map();
  for (const f of window.TSSR_CMD_DATA || []) {
    const e = { ...f, id: idOf(f.sh, f.c), o: f.o || [], alias: f.alias || [], cours: [], ex: [], eq: [] };
    byKey.set(key(f.sh, f.c), e);
    for (const a of e.alias) if (!byKey.has(key(f.sh, a))) byKey.set(key(f.sh, a), e);
  }
  for (const x of window.TSSR_CMD_INDEX || []) {
    let e = byKey.get(key(x.sh, x.c));
    if (!e) { e = { sh: x.sh, c: x.c, id: idOf(x.sh, x.c), t: '', d: '', o: [], alias: [], cours: [], ex: [], eq: [], wip: true }; byKey.set(key(x.sh, x.c), e); }
    for (const id of x.cours) if (!e.cours.includes(id)) e.cours.push(id);
    for (const l of x.ex) if (e.ex.length < 5 && !e.ex.includes(l)) e.ex.push(l);
  }
  const ALL = [...new Set(byKey.values())].sort((a, b) => ORDRE.indexOf(a.sh) - ORDRE.indexOf(b.sh) || a.c.toLowerCase().localeCompare(b.c.toLowerCase(), 'fr'));
  const BYID = new Map(ALL.map((e) => [e.id, e]));
  for (const e of ALL) {
    e.mods = [...new Set(e.cours.map((id) => +id.slice(1, 3)))].sort((a, b) => a - b); e.cours.sort();
    e.nopt = e.o.filter((o) => o.length > 1).length;
  }

  /* ---------- Équivalences ---------- */
  const EQ = window.TSSR_CMD_EQ || [];
  const EQSH = ['bash', 'ps', 'cmd'];
  const ficheDe = (sh, txt) => { const w = String(txt || '').trim().split(/\s+/)[0]; return w ? byKey.get(key(sh, w)) : null; };
  for (const g of EQ) for (const r of g.r) {
    EQSH.forEach((sh, i) => {
      const f = ficheDe(sh, r[i + 1]); if (!f) return;
      f.eq.push({ t: r[0], cells: EQSH.map((s, j) => (j === i ? null : { sh: s, txt: r[j + 1] })).filter((c) => c && c.txt) });
    });
  }

  /* ---------- Coloration ---------- */
  const tok = (w, sh, state) => {
    /* « $var = commande » : la variable et le = ne sont pas la commande */
    if (state.first && sh !== 'ios' && /^[$(\[@]/.test(w)) return '<span class="k-a">' + esc(w) + '</span>';
    if (state.first && w === '=') return '<span class="k-op">=</span>';
    if (state.first) { state.first = false; return '<span class="k-c">' + esc(w) + '</span>'; }
    if (w === '|' || w === '&&' || w === '||' || w === ';') { state.first = true; return '<span class="k-op">' + esc(w) + '</span>'; }
    if (/^\d?>>?$|^<<?$|^2>&1$/.test(w)) return '<span class="k-op">' + esc(w) + '</span>';
    if (/^-[A-Za-z?-]/.test(w) || (sh === 'cmd' && /^\/[^/\\]+$/.test(w))) return '<span class="k-o">' + esc(w) + '</span>';
    return '<span class="k-a">' + esc(w) + '</span>';
  };
  const hl = (line, sh) => {
    if (line.charAt(0) === '#') return '<span class="k-m"># ' + esc(line.slice(1).replace(/^ /, '')) + '</span>';
    if (line.charAt(0) === '>') return '<span class="k-out">' + esc(line.slice(1)) + '</span>';
    let p = SH[sh] ? SH[sh].p : '$';
    const m = /^\{([^}]*)\}/.exec(line); if (m) { p = m[1]; line = line.slice(m[0].length); }
    const state = { first: true };
    return (p ? '<span class="k-p">' + esc(p) + ' </span>' : '') + line.split(/(\s+)/).map((w) => (!w || /^\s+$/.test(w) ? w : tok(w, sh, state))).join('');
  };
  /* Syntaxe générale : commande en cyan, [option] et -x en rouge, le reste en orange */
  const hlSyn = (s, sh) => s.split('\n').map((line) => { const state = { first: true }; return line.split(/(\s+)/).map((w) => {
    if (!w || /^\s+$/.test(w)) return w;
    if (state.first) return tok(w, sh, state);
    if (/^\[?-|^\[?\/[A-Za-z?]|option|paramètre|^\[-/i.test(w)) return '<span class="k-o">' + esc(w) + '</span>';
    if (w === '|' || w === '&&') { state.first = true; return '<span class="k-op">' + esc(w) + '</span>'; }
    return '<span class="k-a">' + esc(w) + '</span>'; }).join(''); }).join('\n');
  const exLines = (ex) => (Array.isArray(ex) ? ex : String(ex || '').split('\n')).filter((l) => l !== '');
  const copyTxt = (L) => L.filter((l) => l[0] !== '#' && l[0] !== '>').map((l) => l.replace(/^\{[^}]*\}/, '')).join('\n');
  const codeBlock = (ex, sh) => { const L = exLines(ex); if (!L.length) return ''; return `<pre class="cm-code">${L.map((l) => hl(l, sh)).join('\n')}<button type="button" class="cm-cp" data-cp="${esc(copyTxt(L))}">Copier</button></pre>`; };

  /* ---------- État et filtres ---------- */
  const st = { q: '', sh: '', m: '', t: '', fav: false, dg: false, vue: 'f', sel: '' };
  let favs = []; try { favs = JSON.parse(store.get('tssr-cmd-fav') || '[]'); } catch (e) {}
  const isFav = (id) => favs.includes(id);
  const setFav = (id, on) => { favs = on ? [...new Set([...favs, id])] : favs.filter((x) => x !== id); store.set('tssr-cmd-fav', JSON.stringify(favs)); };
  const isDanger = (e) => !!e.x || e.o.some((o) => o[3] === '!');

  const chips = $('#tiles'), cq = $('#cq'), fm = $('#fm'), ft = $('#ft'), cn = $('#cn'), list = $('#list'), card = $('#card'), body = $('#body'), eqv = $('#eqv');
  const ffav = $('#ffav'), fdg = $('#fdg');

  chips.innerHTML = `<button type="button" class="cm-chip-b" data-sh="" aria-pressed="true" style="--k:var(--ac)">Toutes <small>${ALL.length}</small></button>` +
    ORDRE.map((sh) => `<button type="button" class="cm-chip-b" data-sh="${sh}" aria-pressed="false" style="--k:${SH[sh].k}"><i></i>${esc(SH[sh].n)} <small>${ALL.filter((e) => e.sh === sh).length}</small></button>`).join('');
  const modsUsed = [...new Set(ALL.flatMap((e) => e.mods))].sort((a, b) => a - b);
  fm.insertAdjacentHTML('beforeend', modsUsed.map((n) => { const mod = (D.cours || []).find((x) => x.n === n); return `<option value="${n}">Module ${n}${mod ? ' · ' + esc(mod.titre) : ''}</option>`; }).join(''));
  const thUsed = [...new Set(ALL.map((e) => e.t).filter(Boolean))].sort((a, b) => (TH[a] || a).localeCompare(TH[b] || b, 'fr'));
  ft.insertAdjacentHTML('beforeend', thUsed.map((t) => `<option value="${t}">${esc(TH[t] || t)}</option>`).join(''));

  const hay = (e) => e._h || (e._h = norm([e.c, ...e.alias, e.d, TH[e.t] || '', e.n || '', ...e.o.map((o) => o.slice(0, 2).join(' ')), ...e.eq.map((q) => q.t)].join(' ')));
  const match = (e, toks) => {
    if (!toks.length) return { s: 1, hits: [] };
    const h = hay(e), nm = norm(e.c), al = e.alias.map(norm);
    let s = 0;
    for (const t of toks) {
      if (!h.includes(t)) return null;
      if (nm === t || al.includes(t)) s += 100; else if (nm.startsWith(t)) s += 50; else if (nm.includes(t)) s += 30; else if (norm(e.d).includes(t)) s += 10; else s += 3;
    }
    const hits = e.o.filter((o) => o.length > 1 && toks.some((t) => (t.startsWith('-') || t.startsWith('/')) && norm(o[0]).includes(t))).map((o) => o[0]);
    return { s, hits };
  };
  let LIST = [], HITS = new Map();
  const filtrer = () => {
    const toks = norm(st.q).split(/\s+/).filter(Boolean);
    const out = [];
    for (const e of ALL) {
      if (st.sh && e.sh !== st.sh) continue;
      if (st.m && !e.mods.includes(+st.m)) continue;
      if (st.t && e.t !== st.t) continue;
      if (st.fav && !isFav(e.id)) continue;
      if (st.dg && !isDanger(e)) continue;
      const r = match(e, toks); if (!r) continue;
      out.push({ e, s: r.s, hits: r.hits });
    }
    if (toks.length) out.sort((a, b) => ORDRE.indexOf(a.e.sh) - ORDRE.indexOf(b.e.sh) || b.s - a.s || a.e.c.localeCompare(b.e.c, 'fr'));
    LIST = out.map((x) => x.e); HITS = new Map(out.map((x) => [x.e.id, x.hits]));
  };

  /* ---------- Liste de gauche ---------- */
  const renderList = () => {
    if (!LIST.length) { list.innerHTML = `<p class="cm-none">Aucune commande ne correspond.${st.fav && !favs.length ? '<br>Mes commandes est vide : ouvrez une fiche et cliquez l’étoile.' : ''}</p>`; return; }
    list.innerHTML = ORDRE.map((sh) => {
      const L = LIST.filter((e) => e.sh === sh); if (!L.length) return '';
      return `<div class="cm-g" style="--k:${SH[sh].k}"><i></i>${esc(SH[sh].l)}<small>${L.length}</small></div>` + L.map((e) => {
        const h = HITS.get(e.id) || [];
        return `<button type="button" class="cm-li" data-id="${esc(e.id)}" aria-current="${e.id === st.sel}" style="--k:${SH[sh].k}">
          <span class="cm-li-t"><b>${esc(e.c)}</b><span class="mk">${isFav(e.id) ? '<em class="f">★</em>' : ''}${isDanger(e) ? '<em class="d">⚠</em>' : ''}${e.wip ? '<em class="w">à venir</em>' : ''}</span></span>
          <span>${esc(e.d || 'Fiche en cours de rédaction')}</span>${h.length ? `<span class="hit">${h.slice(0, 5).map(esc).join(' · ')}</span>` : ''}</button>`;
      }).join('');
    }).join('');
  };

  /* ---------- Fiche de droite ---------- */
  const warnIco = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l10 18H2zM12 10v5M12 18h.01"/></svg>';
  const star = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
  const renderCard = () => {
    const e = BYID.get(st.sel);
    if (!e) { card.innerHTML = '<p class="cm-none">Choisissez une commande dans la liste.</p>'; return; }
    const k = SH[e.sh].k, hits = HITS.get(e.id) || [];
    let h = `<p class="cm-fk">Fiche de commande <span class="cm-badge" style="--k:${k}">${SH[e.sh].b}</span></p>
      <div class="cm-fh"><h2>${esc(e.c)}</h2><div class="cm-act">
        <button type="button" class="fav" data-fav="${esc(e.id)}" aria-pressed="${isFav(e.id)}">${star}<span>${isFav(e.id) ? 'Dans Mes commandes' : 'Mes commandes'}</span></button>
        <button type="button" data-lien="${esc(e.id)}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg><span>Copier le lien</span></button></div></div>
      <p class="cm-fd">${esc(e.d || 'Commande relevée dans les cours.')}</p>
      <div class="cm-tags">${e.t ? `<span class="cm-tag">${esc(TH[e.t] || e.t)}</span>` : ''}${e.alias.length ? `<span class="cm-tag">alias : ${e.alias.map(esc).join(', ')}</span>` : ''}${e.mods.map((n) => `<span class="cm-tag">Module ${n}</span>`).join('')}${isDanger(e) ? '<span class="cm-tag dgb">⚠ dangereuse</span>' : ''}</div>`;
    if (isDanger(e)) h += `<div class="cm-warn">${warnIco}<div><b>Attention.</b> ${esc(e.x || 'Certaines options peuvent détruire des données ou couper un service : elles sont signalées dans le tableau.')}</div></div>`;
    if (e.s) h += `<section class="cm-sec"><h3>Syntaxe générale</h3><p class="cm-leg"><span class="c">Commande</span><span class="o">Option</span><span class="a">Argument</span></p><pre class="cm-code syn">${hlSyn(e.s, e.sh)}<button type="button" class="cm-cp" data-cp="${esc(e.s)}">Copier</button></pre>${e.n ? `<p class="cm-note">${esc(e.n)}</p>` : ''}</section>`;
    if (e.nopt) {
      h += `<section class="cm-sec"><h3>Options <small>${e.nopt} option${e.nopt > 1 ? 's' : ''}, un exemple pour chacune</small></h3><table class="cm-ot"><thead><tr><th>Option</th><th>Ce qu’elle fait</th><th>Exemple</th></tr></thead><tbody>` +
        e.o.map((o) => o.length === 1 ? `<tr class="grp"><td colspan="3">${esc(o[0].replace(/^#/, ''))}</td></tr>`
          : `<tr${hits.includes(o[0]) ? ' class="hit"' : ''}><td class="op">${esc(o[0])}</td><td class="rl">${esc(o[1])}${o[3] === '!' ? '<span class="odg">⚠ dangereuse</span>' : ''}</td><td>${codeBlock(o[2], e.sh)}</td></tr>`).join('') + '</tbody></table></section>';
    }
    if (e.ex.length) h += `<section class="cm-sec"><h3>Utilisée dans les cours</h3>${e.ex.map((l) => codeBlock([l], e.sh)).join('')}</section>`;
    if (e.eq.length) h += `<section class="cm-sec"><h3>Équivalents dans les autres terminaux</h3>${e.eq.map((q) => `<div class="cm-eqr"><span>${esc(q.t)}</span><div class="cm-eqs">${q.cells.map((c) => { const f = ficheDe(c.sh, c.txt); const inner = `<i style="--k:${SH[c.sh].k}">${SH[c.sh].b}</i>${esc(c.txt)}`; return f ? `<a href="#${esc(f.id)}">${inner}</a>` : `<span>${inner}</span>`; }).join('')}</div></div>`).join('')}</section>`;
    if (e.cours.length) h += `<section class="cm-sec"><h3>Cours où elle apparaît <small>${e.cours.length}</small></h3><ul class="cm-crs">${e.cours.map(coursInfo).filter(Boolean).map((c) => `<li><a href="${esc(c.href)}"><small>Module ${c.n} · Cours ${c.c}</small>${esc(c.t)}</a></li>`).join('')}</ul></section>`;
    if (e.wip) h += `<p class="cm-wipn">La fiche complète de cette commande (toutes ses options, un exemple par option) est en cours de rédaction.</p>`;
    card.innerHTML = h; card.scrollTop = 0;
  };

  /* ---------- Vue Équivalences ---------- */
  const renderEq = () => {
    const toks = norm(st.q).split(/\s+/).filter(Boolean);
    const cell = (sh, txt) => { if (!txt) return '<span class="na">pas d’équivalent direct</span>'; const f = ficheDe(sh, txt); const c = `<code>${hl('{}' + txt, sh)}</code>`; return f ? `<a href="#${esc(f.id)}">${c}</a>` : c; };
    let n = 0;
    const rows = EQ.map((g) => {
      const R = g.r.filter((r) => !toks.length || toks.every((t) => norm(r.join(' ') + ' ' + g.t).includes(t)));
      n += R.length; if (!R.length) return '';
      return `<tr class="grp"><td colspan="4">${esc(g.t)}</td></tr>` + R.map((r) => `<tr><td>${esc(r[0])}</td>${EQSH.map((sh, i) => `<td data-l="${SH[sh].n}">${cell(sh, r[i + 1])}</td>`).join('')}</tr>`).join('');
    }).join('');
    eqv.innerHTML = n ? `<table class="cm-eqt"><thead><tr><th>Tâche</th>${EQSH.map((sh) => `<th style="--k:${SH[sh].k}"><i></i>${SH[sh].n}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>` : `<p class="cm-none">Aucune équivalence ne correspond.</p>`;
    cn.textContent = `${n} tâche${n > 1 ? 's' : ''}`;
  };

  const render = (keepSel) => {
    chips.querySelectorAll('.cm-chip-b').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sh === st.sh)));
    ffav.setAttribute('aria-pressed', String(st.fav)); fdg.setAttribute('aria-pressed', String(st.dg));
    $('#v-f').setAttribute('aria-selected', String(st.vue === 'f')); $('#v-e').setAttribute('aria-selected', String(st.vue === 'e'));
    body.hidden = st.vue !== 'f'; eqv.hidden = st.vue !== 'e';
    if (st.vue === 'e') { renderEq(); return; }
    filtrer();
    if (!keepSel && (!st.sel || !LIST.some((e) => e.id === st.sel))) st.sel = LIST.length ? LIST[0].id : '';
    cn.textContent = `${LIST.length} résultat${LIST.length > 1 ? 's' : ''}`;
    renderList(); renderCard();
  };
  const select = (id, scroll) => {
    if (!BYID.has(id)) return false;
    st.vue = 'f';
    if (!LIST.some((e) => e.id === id)) { Object.assign(st, { q: '', sh: '', m: '', t: '', fav: false, dg: false }); cq.value = ''; fm.value = ''; ft.value = ''; }
    st.sel = id; render(true);
    const li = list.querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (li && (li.offsetTop < list.scrollTop + 40 || li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight)) list.scrollTop = li.offsetTop - list.clientHeight / 3;
    if (scroll && matchMedia('(max-width:1000px)').matches) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + id);
    return true;
  };

  /* ---------- Événements ---------- */
  let tq;
  cq.addEventListener('input', () => { clearTimeout(tq); tq = setTimeout(() => { st.q = cq.value; st.sel = ''; render(); }, 120); });
  cq.addEventListener('keydown', (ev) => {
    if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp' && ev.key !== 'Enter') return;
    ev.preventDefault(); const i = LIST.findIndex((e) => e.id === st.sel);
    if (ev.key === 'Enter') { card.focus(); return; }
    const n = LIST[Math.max(0, Math.min(LIST.length - 1, i + (ev.key === 'ArrowDown' ? 1 : -1)))]; if (n) select(n.id);
  });
  fm.addEventListener('change', () => { st.m = fm.value; render(); });
  ft.addEventListener('change', () => { st.t = ft.value; render(); });
  chips.addEventListener('click', (ev) => { const b = ev.target.closest('.cm-chip-b'); if (!b) return; st.sh = b.dataset.sh; render(); });
  ffav.addEventListener('click', () => { st.fav = !st.fav; render(); });
  fdg.addEventListener('click', () => { st.dg = !st.dg; render(); });
  $('#v-f').addEventListener('click', () => { st.vue = 'f'; render(); });
  $('#v-e').addEventListener('click', () => { st.vue = 'e'; render(); });
  document.addEventListener('keydown', (ev) => { if (ev.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { ev.preventDefault(); cq.focus(); } });
  list.addEventListener('click', (ev) => { const b = ev.target.closest('.cm-li'); if (b) select(b.dataset.id, true); });

  const onClick = (ev) => {
    const cp = ev.target.closest('.cm-cp');
    if (cp) { navigator.clipboard.writeText(cp.dataset.cp).then(() => { cp.textContent = 'Copié ✓'; setTimeout(() => { cp.textContent = 'Copier'; }, 1400); }, () => { cp.textContent = 'Copie refusée'; }); return; }
    const fv = ev.target.closest('[data-fav]');
    if (fv) { const id = fv.dataset.fav, on = !isFav(id); setFav(id, on); render(true); return; }
    const ln = ev.target.closest('[data-lien]');
    if (ln) { const u = location.href.split('#')[0].split('?')[0] + '#' + ln.dataset.lien; navigator.clipboard.writeText(u).then(() => { ln.lastChild.textContent = 'Lien copié ✓'; setTimeout(() => { ln.lastChild.textContent = 'Copier le lien'; }, 1400); }); return; }
    const a = ev.target.closest('a[href^="#"]');
    if (a) { ev.preventDefault(); select(decodeURIComponent(a.getAttribute('href').slice(1)), true); }
  };
  card.addEventListener('click', onClick);
  eqv.addEventListener('click', onClick);

  /* ---------- Aide-mémoire imprimable ---------- */
  const dlg = $('#dlg'), pr = $('#print');
  $('#pr').addEventListener('click', () => { if (dlg.showModal) dlg.showModal(); else imprimer('sh', 'c'); });
  dlg.addEventListener('close', () => { if (dlg.returnValue !== 'ok') return; const f = dlg.querySelector('form'); imprimer(f.pg.value, f.pd.value); });
  const imprimer = (par, niv) => {
    filtrer();
    const L = LIST.filter((e) => e.nopt || e.ex.length);
    const groupes = par === 'm'
      ? [...new Set(L.flatMap((e) => e.mods))].sort((a, b) => a - b).map((n) => { const mod = (D.cours || []).find((x) => x.n === n); return { t: `Module ${n}${mod ? ' · ' + mod.titre : ''}`, k: 'var(--ac)', L: L.filter((e) => e.mods.includes(n)) }; })
      : ORDRE.map((sh) => ({ t: SH[sh].l, k: SH[sh].k, L: L.filter((e) => e.sh === sh) })).filter((g) => g.L.length);
    const carte = (e) => {
      const O = e.o.filter((o) => o.length > 1);
      const opts = O.map((o) => `<li><code>${esc(o[0])}</code><span>${esc(o[1])}${niv === 't' && o[2] ? `<span class="e">${exLines(o[2]).filter((l) => l[0] !== '#' && l[0] !== '>').map((l) => hl(l, e.sh)).join('<br>')}</span>` : ''}</span></li>`).join('');
      const ex = !O.length && e.ex.length ? `<li><span class="e">${hl(e.ex[0], e.sh)}</span></li>` : '';
      return `<div class="pc"><b>${esc(e.c)}</b>${par === 'm' ? ` <small>(${SH[e.sh].n})</small>` : ''} <span class="d">— ${esc(e.d || '')}</span><ul>${opts}${ex}</ul></div>`;
    };
    pr.innerHTML = `<h1>TSSR.lab — Aide-mémoire des commandes</h1><p class="sub">${L.length} commandes · par ${par === 'm' ? 'module' : 'terminal'} · ${new Date().toLocaleDateString('fr-FR')}</p>` +
      groupes.map((g) => `<h2 style="--k:${g.k}">${esc(g.t)}</h2><div class="grid">${g.L.map(carte).join('')}</div>`).join('');
    setTimeout(() => window.print(), 50);
  };

  /* ---------- Démarrage : ?q=…, ?sh=…, #fiche ---------- */
  const P = new URLSearchParams(location.search);
  if (P.get('q')) { st.q = P.get('q'); cq.value = st.q; }
  if (P.get('sh') && SH[P.get('sh')]) st.sh = P.get('sh');
  const fromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && select(id)) return;
    if (id) { const c = id.replace(/^[a-z]+-/, ''); st.q = c; cq.value = c; }
    render();
  };
  fromHash();
  addEventListener('hashchange', () => { const id = decodeURIComponent(location.hash.slice(1)); if (id !== st.sel) fromHash(); });
}
