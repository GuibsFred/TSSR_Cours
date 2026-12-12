/* ==========================================================================
   TSSR.lab — visuel « bandeau » d'un module
   Fond sombre et chaud comme le bandeau d'accueil, grand numéro en Outfit,
   filet orange → bleu, et un pictogramme au trait propre à chaque module,
   parcouru par une lumière (comme les câbles du bandeau).
   Utilisé par la page Cours (cartes) et la page d'un module (en-tête).
   Styles : classes .cv* dans assets/css/cours.css.
   ========================================================================== */
{
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FLAG = 'M5 21V4M5 4h12l-2.5 4L17 12H5';

  /* d : tracé (viewBox 64×64) ; pts : points de connexion ; led : voyants */
  const PICTO = {
    1: { d: 'M32 14L14 46M32 14L50 46M14 46H50', pts: [[32, 14], [14, 46], [50, 46]] },
    2: { d: 'M8 12h48v30H8zM24 52h16M32 42v10M22 18h9v9h-9zM33 18h9v9h-9zM22 29h9v8h-9zM33 29h9v8h-9z' },
    3: { d: 'M8 12h48v40H8zM8 20h48M16 30l7 5-7 5M27 43h10', led: [[13, 16], [18, 16], [23, 16]] },
    4: { d: 'M8 12h48v40H8zM8 20h48M14 30l6 5-6 5M23 42h7M44 32a6 6 0 1 1 0 12a6 6 0 1 1 0-12M44 27v3M44 46v3M37 38h3M48 38h3M39 33l2 2M47 41l2 2M49 33l-2 2M41 41l-2 2', led: [[13, 16], [18, 16], [23, 16]] },
    5: { d: 'M18 56V8M18 10h32l-7 9 7 9H18', pts: [[18, 56]] },
    6: { d: 'M32 14a18 18 0 1 1 0 36a18 18 0 1 1 0-36M28 10h8v8h-8zM12.4 37h8v8h-8zM43.6 37h8v8h-8z' },
    7: { d: 'M6 27h52v12H6zM12 33h4M20 33h4M28 33h4M36 33h4M47 33h5M14 27V14M32 27V14M50 27V14M14 39v12M50 39v12', pts: [[14, 12], [32, 12], [50, 12], [14, 53], [50, 53]] },
    8: { d: 'M32 12L16 34M32 12L48 34M16 34L9 52M16 34L23 52M48 34L41 52M48 34L55 52', pts: [[32, 12], [16, 34], [48, 34], [9, 52], [23, 52], [41, 52], [55, 52]] },
    9: { d: 'M12 9h40v13H12zM12 26h40v13H12zM12 43h40v13H12zM32 15.5h14M32 32.5h14M32 49.5h14', led: [[19, 15.5], [24, 15.5], [19, 32.5], [24, 32.5], [19, 49.5], [24, 49.5]] },
    10: { d: 'M30 12a20 20 0 1 1 0 40a20 20 0 1 1 0-40M30 22a10 10 0 1 1 0 20a10 10 0 1 1 0-20M30 32L54 8M47 8h7v7', pts: [[30, 32]] },
    11: { d: 'M14 8h26l10 10v38H14zM40 8v10h10M21 28l6 4-6 4M30 38h12M21 47h22' },
    12: { d: 'M16 14h40l-8 36H8zM20 24l9 7-9 7M31 40h11' },
    13: { d: 'M6 50h52v6H6zM10 42h44v5H10zM10 20h12v18H10zM26 20h12v18H26zM42 20h12v18H42z', led: [[51, 53]] },
    14: { d: 'M18 38h28a10 10 0 0 0 1-20a14 14 0 0 0-27-2a11 11 0 0 0-2 22zM32 38v6M22 44h20v13H22zM22 44l10 7 10-7' },
    15: { d: 'M14 16c0-4 8-6 18-6s18 2 18 6-8 6-18 6-18-2-18-6zM14 16v32c0 4 8 6 18 6s18-2 18-6V16M14 32c0 4 8 6 18 6s18-2 18-6', led: [[42, 30], [42, 46]] },
    16: { d: 'M32 8l20 7v14c0 13-9 22-20 27-11-5-20-14-20-27V15zM24 32l6 6 11-12' },
    17: { d: 'M5 14h24v18H5zM13 38h8M17 32v6M35 26h24v18H35zM43 50h8M47 44v6M29 23c5 0 3 10 6 10', pts: [[29, 23], [35, 33]] },
    18: { d: 'M8 8h26l8 8v34H8zM34 8v8h8M14 24h20M14 31h20M14 38h12M38 34h20v14h-9l-6 6v-6h-5z', pts: [[44, 41], [52, 41]] }
  };
  const SUR = { reseau: 'Réseau', windows: 'Microsoft', linux: 'GNU/Linux', itil: 'ITIL', script: 'Scripting', virtu: 'Virtualisation', cloud: 'Cloud', sauve: 'Sauvegarde', secu: 'Sécurité', msp: 'Mise en situation', m365: 'Microsoft 365' };

  const picto = (c, i) => {
    const p = PICTO[c.n] || { d: FLAG };
    const dl = (-(i * 0.8) % 4.5).toFixed(1);
    const pts = (p.pts || []).map(([x, y], k) => `<circle class="cv-pt" cx="${x}" cy="${y}" r="3"/><circle class="rip" cx="${x}" cy="${y}" r="3" fill="none" stroke="var(--n)" stroke-width="1" style="animation-delay:${(-(k * 0.5 + i * 0.3) % 2.4).toFixed(1)}s"/>`).join('');
    const led = (p.led || []).map(([x, y], k) => `<circle class="led3" cx="${x}" cy="${y}" r="1.6" fill="${k % 3 === 2 ? '#FFB35C' : '#3DF59A'}" style="animation-delay:${(-(k * 0.45)).toFixed(2)}s"/>`).join('');
    return `<svg class="cv-p" viewBox="0 0 64 64"><path class="cv-base" d="${p.d}"/><path class="cv-run" pathLength="100" d="${p.d}" style="animation-delay:${dl}s"/>${pts}${led}</svg>`;
  };

  /* Couleur de chaque bloc, reprise de la palette du bandeau */
  window.TSSR_BC = { 1: '#FF9A3C', 2: '#4FA8FF', 3: '#40E0D0' };
  window.TSSR_SUR = SUR;
  window.TSSR_visuel = (c, i = 0, extra = '') => `<div class="cv" aria-hidden="true">
      <div class="cv-l"><span class="cv-sur">${esc(SUR[c.theme] || 'Module')}</span><span class="cv-bar bar" style="animation-delay:${(-(i * 0.6) % 4).toFixed(1)}s"></span><span class="cv-n glowt">${String(c.n).padStart(2, '0')}</span>${extra}</div>
      ${picto(c, i)}</div>`;
}
