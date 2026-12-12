/* ==========================================================================
   TSSR.lab — Labo : plan du centre hospitalier (image + calques interactifs)
   L'image (assets/img/labo/hopital.jpg, 1448×1086) porte des cadres vides ;
   les textes, badges, zones cliquables et animations sont posés par-dessus,
   en pourcentages, pour rester nets et alignés à toutes les tailles.
   LABO_CARTE.dessiner(conteneur, { incident: 'id', onClic: fn, compte: {id: n}, sel: 'id' })
   ========================================================================== */
(function () {
  'use strict';
  var IW = 1448, IH = 1086;
  var ICON = {
    h: 'M4 21V5h16v16M9 21v-4h6v4M10 8v6M14 8v6M10 11h4',
    lit: 'M3 18V7M3 13h18v5M21 18v-3a3 3 0 0 0-3-3h-7v1M7 11a1.5 1.5 0 1 0 0-.01',
    scan: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2M12 19v2',
    alerte: 'M12 4L2.5 20h19zM12 10v4M12 17h.01',
    gens: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M17 11a2.5 2.5 0 1 0 0-5M21 20a5 5 0 0 0-4-4.9',
    outil: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z',
    srv: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01M12 7h5M12 17h5'
  };
  /* cadres de l'image : c = cercle (cx, cy, r), b = barre de titre, p = panneau (x1, y1, x2, y2) */
  var ZONES = [
    { id: 'principal', t: 'Bâtiment principal', ic: 'h', k: '#7FD8FF', c: [678, 170, 34], b: [712, 146, 952, 191], p: [692, 194, 938, 298],
      l: ['Accueil · Admissions', 'Direction · RH · Facturation', 'DSI · support niveau 1 et 2'] },
    { id: 'soins', t: 'Bâtiment soins', ic: 'lit', k: '#7FD8FF', c: [188, 302, 34], b: [222, 282, 428, 326], p: [203, 330, 417, 437],
      l: ['Hospitalisation · Bloc', 'Postes infirmiers', 'Wi-Fi soins · VLAN 20'] },
    { id: 'imagerie', t: 'Imagerie', ic: 'scan', k: '#7FD8FF', c: [1131, 335, 34], b: [1165, 315, 1373, 358], p: [1146, 362, 1349, 470],
      l: ['IRM · Scanner · Radio', 'Serveur d\'images PACS', 'VLAN 40 isolé'] },
    { id: 'urgences', t: 'Urgences', ic: 'alerte', k: '#FF6B7A', pill: [532, 490, 816, 554], l: [] },
    { id: 'consultations', t: 'Consultations', ic: 'gens', k: '#7FD8FF', c: [140, 638, 35], b: [178, 619, 425, 663], p: [150, 667, 407, 774],
      l: ['Consultations externes', 'Laboratoire · Pharmacie', 'Imprimantes · VLAN 30'] },
    { id: 'technique', t: 'Bâtiment technique', ic: 'outil', k: '#7FD8FF', c: [1155, 612, 35], b: [1192, 592, 1413, 634], p: [1168, 638, 1397, 747],
      l: ['GTC · Climatisation', 'Vidéoprotection · VLAN 60', 'Onduleurs · Énergie'] },
    { id: 'datacenter', t: 'Datacenter', ic: 'srv', k: '#5CFF9A', c: [706, 821, 30], b: [738, 799, 898, 841], p: [708, 846, 940, 995],
      l: ['srv-lab01 · Linux', 'AD · DNS · DHCP', 'Stockage DPI · Sauvegarde', 'Pare-feu · VPN', 'Supervision'] }
  ];
  /* nœuds réseau visibles sur l'image : on les fait « respirer » */
  var NOEUDS = [[348, 243], [313, 484], [150, 563], [912, 403], [1247, 517], [1081, 510], [1012, 683], [518, 728], [682, 795]];

  function pc(v, t) { return (v / t * 100).toFixed(3) + '%'; }
  function boite(r) { return 'left:' + pc(r[0], IW) + ';top:' + pc(r[1], IH) + ';width:' + pc(r[2] - r[0], IW) + ';height:' + pc(r[3] - r[1], IH); }
  function svg(d, k) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '" fill="none" stroke="' + k + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }

  function dessiner(el, opt) {
    opt = opt || {};
    var cpt = opt.compte || {}, o = '<div class="lc"><img src="assets/img/labo/hopital.jpg" alt="Vue aérienne du centre hospitalier : sept bâtiments reliés au datacenter" width="1448" height="1086">';
    o += '<div class="lc-cart"><b>Centre hospitalier</b><span>hopital.lan · 7 bâtiments · 1 200 agents</span></div>';
    NOEUDS.forEach(function (n, i) { o += '<i class="lc-pulse" style="left:' + pc(n[0], IW) + ';top:' + pc(n[1], IH) + ';animation-delay:' + (i * .37).toFixed(2) + 's"></i>'; });
    ZONES.forEach(function (z) {
      var n = cpt[z.id] || 0, inc = opt.incident === z.id, sel = opt.sel === z.id ? ' sel' : '';
      var lab = z.t + (n ? ' : ' + n + ' ticket' + (n > 1 ? 's' : '') : ' : aucun ticket pour l\'instant');
      if (z.pill) {
        o += '<button class="lc-z lc-pill' + (inc ? ' inc' : '') + sel + '" data-z="' + z.id + '" style="' + boite(z.pill) + '" aria-label="' + lab + '">' +
          svg(ICON[z.ic], inc ? '#FF6B7A' : '#7FD8FF') + '<span><b>' + z.t + '</b><small>' + (inc ? 'Panne en cours' : 'Service opérationnel') + '</small></span>' + (n ? '<em>' + n + '</em>' : '') + '</button>';
        return;
      }
      o += '<button class="lc-z' + sel + '" data-z="' + z.id + '" aria-label="' + lab + '" style="--k:' + z.k + '">' +
        '<span class="lc-ic" style="left:' + pc(z.c[0] - z.c[2], IW) + ';top:' + pc(z.c[1] - z.c[2], IH) + ';width:' + pc(2 * z.c[2], IW) + ';height:' + pc(2 * z.c[2], IH) + '">' + svg(ICON[z.ic], z.k) + '</span>' +
        '<span class="lc-t" style="' + boite(z.b) + '">' + z.t + (n ? '<em>' + n + '</em>' : '') + '</span>' +
        '<span class="lc-p" style="' + boite(z.p) + '">' + z.l.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</span></button>';
    });
    o += '</div>';
    el.innerHTML = o;
    if (!el._lab) {
      el._lab = 1;
      el.addEventListener('click', function (e) { var b = e.target.closest('.lc-z'); if (b && el._opt.onClic) el._opt.onClic(b.dataset.z); });
    }
    el._opt = opt;
  }

  window.LABO_CARTE = { dessiner: dessiner, zones: ZONES };
})();
