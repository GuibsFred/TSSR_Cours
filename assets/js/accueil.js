/* ==========================================================================
   TSSR.lab — page d'accueil : remplit les blocs à partir de assets/data/donnees.js
   Chargé AVANT site.js, qui anime ensuite les compteurs [data-count].
   ========================================================================== */
{
  const D = window.TSSR || {};
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (id) => document.getElementById(id);

  /* --- Bandeau : mise à l'échelle de la scène 1086 × 362 --- */
  const pic = document.querySelector('.hero-pic');
  const hero = document.querySelector('.hero');
  const fit = () => { const s = pic.clientWidth / 1086; if (s > 0) hero.style.setProperty('--s', s.toFixed(4)); };
  fit();
  new ResizeObserver(fit).observe(pic);

  /* --- Bandeau : terminal qui défile (contenu doublé pour une boucle sans saut) --- */
  const P = '#C9A227', C = '#40E0D0', O = '#FF4757', A = '#FFA32B', G = '#8E969C', V = '#4CC38A';
  const TL = [
    [['$ ', P], ['ssh', C], [' admin@srv-ad01', A]],
    [['PS> ', P], ['Get-ADUser', C], [' -Filter', O], [' *', A]],
    [['  jdupont     Enabled  True', G]],
    [['$ ', P], ['ping', C], [' -c', O], [' 2 10.0.0.1', A]],
    [['  64 bytes from 10.0.0.1: icmp_seq=1', G]],
    [['$ ', P], ['systemctl', C], [' status sshd', A]],
    [['  ● active (running)', V]],
    [['C:\\> ', P], ['ipconfig', C], [' /all', O]],
    [['  IPv4 . . . : 192.168.10.12', G]],
    [['$ ', P], ['df', C], [' -h', O], [' /home', A]],
    [['  /dev/sdb1   50G   12G   38G  24%', G]],
    [['PS> ', P], ['Get-Service', C], [' -Name', O], [' DNS', A]],
    [['  Running  DNS  Serveur DNS', G]],
    [['$ ', P], ['sudo', C], [' apt update', A]]
  ];
  $('term').innerHTML = TL.concat(TL).map((l) =>
    `<div style="white-space:pre">${l.map(([t, c]) => `<span style="color:${c}">${esc(t)}</span>`).join('')}</div>`).join('');

  /* --- Tableau de bord --- */
  if (!D.exemple) $('ex-tag').hidden = true;
  const prog = Number(D.progression?.pourcent) || 0;
  const stats = (D.tableau || []).map(([label, key, color, w]) => ({ label, key, color, w }))
    .concat([{ label: 'Ma progression', key: 'progression', color: '#F0A465', w: prog, pct: true }]);
  $('stats').innerHTML = stats.map((s) => `
    <div class="card stat">
      <div class="stat-l"><i style="background:${esc(s.color)}"></i>${esc(s.label)}</div>
      <div class="stat-v"><span data-count="${esc(s.key)}">0</span>${s.pct ? ' %' : ''}</div>
      <div class="stat-t"><div class="stat-b" data-bar="${Number(s.w) || 0}" style="background:${esc(s.color)}"></div></div>
    </div>`).join('');

  /* --- Le Journal TSSR --- */
  $('news').innerHTML = (D.journal || []).map((n) => `
    <a href="${esc(n.url || 'journal.html')}" class="card art">
      <span class="art-i" style="background:${esc(n.bg)}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${esc(n.icon)}"/></svg></span>
      <span class="art-b">
        <span class="art-c" style="color:${esc(n.color)}">${esc(n.cat)}</span>
        <b class="art-t${n.titre ? '' : ' vide'}">${n.titre ? esc(n.titre) : 'Flux RSS à brancher'}</b>
        <span class="art-s">${n.source ? esc(n.source) + (n.date ? ' · ' + esc(n.date) : '') : 'Source à choisir'}</span>
      </span>
    </a>`).join('');

  /* --- Commandes essentielles --- */
  const ENV = { Linux: ['#2A3A1C', '#B5D27A'], Bash: ['#2A3A1C', '#B5D27A'], CMD: ['#1C2A3A', '#8EC1F0'], PowerShell: ['#24203A', '#B9A6F5'] };
  const CM = D.commandes || [];
  $('cmds').innerHTML = CM.map(([name, env, desc, cmd, opt, arg], i) => {
    const [bg, fg] = ENV[env] || ['#25272B', '#C9CED3'];
    return `
    <div class="card cmd">
      <div class="cmd-h"><span class="cmd-n">${esc(name)}</span><span class="cmd-e" style="background:${bg};color:${fg}">${esc(env)}</span><span class="cmd-d">${esc(desc)}</span></div>
      <div class="cmd-l"><span>$</span><code><span class="c">${esc(cmd)}</span> <span class="o">${esc(opt)}</span> <span class="a">${esc(arg)}</span></code>
        <button type="button" class="copy" data-i="${i}" aria-label="Copier la commande ${esc(name)}">Copier</button></div>
    </div>`;
  }).join('');
  $('cmds').addEventListener('click', async (e) => {
    const b = e.target.closest('.copy'); if (!b) return;
    const [, , , cmd, opt, arg] = CM[b.dataset.i];
    const txt = [cmd, opt, arg].join(' ').replace(/\s+/g, ' ').trim();
    try { await navigator.clipboard.writeText(txt); b.textContent = 'Copié ✓'; }
    catch (err) {
      const r = document.createRange(); r.selectNodeContents(b.previousElementSibling);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      b.textContent = 'Sélectionnée : Ctrl C';
    }
    b.classList.add('ok');
    clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = 'Copier'; b.classList.remove('ok'); }, 1800);
  });

  /* --- Derniers contenus + filtres --- */
  const W = 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z';
  const TY = {
    Tutoriel: [W, 'linear-gradient(135deg,#FFD976,#C38A12)'],
    Cours: ['M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5', 'linear-gradient(135deg,#FFB27A,#C8571A)'],
    Fiche: ['M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6', 'linear-gradient(135deg,#B8F0A8,#3F8A39)']
  };
  const FILT = { tout: () => true, cours: (r) => r.type === 'Cours', tutoriels: (r) => r.type === 'Tutoriel', fiches: (r) => r.type === 'Fiche', maj: (r) => r.maj };
  const drawRecent = (f) => {
    const rows = (D.recents || []).filter(FILT[f]);
    $('recent').innerHTML = rows.length ? rows.map((r) => {
      const [icon, grad] = TY[r.type] || TY.Cours;
      const meta = [r.type, r.niveau, r.date].filter(Boolean).map(esc).join(' · ');
      return `<a href="${esc(r.href || '#')}" class="row">
        <span class="ni" style="background:${grad}"><svg class="nia" viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg></span>
        <span class="row-t"><b>${esc(r.titre)}${r.aVenir ? '<span class="soon">à venir</span>' : ''}</b><span>${meta}</span></span>
        <svg class="i go" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>`;
    }).join('') : '<p class="list-0">Aucun contenu dans cette catégorie pour l\'instant.</p>';
  };
  $('filt').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    $('filt').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    drawRecent(b.dataset.f);
  });
  drawRecent('tout');

  /* --- Pied de page : compteurs réels (assets/js/audience.js, base de l'artifact) --- */
  const fmt = (v) => (v == null ? '—' : Number(v).toLocaleString('fr-FR'));
  const base = ((window.TSSR || {}).audience || {}).base || {};
  const plus = (v, b) => (v == null && b == null ? null : (Number(v) || 0) + (Number(b) || 0));
  window.TSSR_footer = (au) => {
    au = au || {};
    const live = au.visites != null;
    $('foot').innerHTML = `<span>Visites cumulées : <b>${fmt(plus(au.visites, base.visites))}</b></span>`
      + (live ? `<span>Visiteurs uniques : <b>${fmt(au.visiteurs)}</b></span><span>Téléchargements PDF : <b>${fmt(plus(au.telechargements, base.telechargements))}</b></span>` : '')
      + `<span class="m">${live ? 'Comptage anonyme, sans nom ni adresse' : 'Merci pour vos visites !'}</span>`;
  };
  window.TSSR_footer(null);
}
