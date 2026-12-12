/* ==========================================================================
   TSSR.lab — onglet « Outils & aide-mémoire »
   Calculateur IPv4, découpage VLSM, convertisseur de bases, droits chmod,
   tableaux de référence (ports, CIDR, codes HTTP). Tout est calculé ici,
   sans serveur. Adresse directe : outils.html#vlsm, #ports… Chargé APRÈS site.js.
   ========================================================================== */
{
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = (n) => Number(n).toLocaleString('fr-FR');
  const r = (label, val, hl) => `<div class="o-r${hl ? ' hl' : ''}"><span>${label}</span><b>${val}</b></div>`;

  /* ======================================================================
     Onglets
     ====================================================================== */
  const SECTIONS = Array.from(document.querySelectorAll('.o-card'));
  const groupes = [];
  SECTIONS.forEach((s) => { let g = groupes.find((x) => x.n === s.dataset.g); if (!g) groupes.push(g = { n: s.dataset.g, s: [] }); g.s.push(s); });
  $('tabs').innerHTML = groupes.map((g) => `<div class="o-tg"><span>${esc(g.n)}</span>${g.s.map((s) => `<a href="#${s.id}" data-id="${s.id}">${esc(s.dataset.t)}</a>`).join('')}</div>`).join('');
  const montrer = () => {
    const h = location.hash.slice(1);
    const cible = SECTIONS.find((s) => s.id === h) || SECTIONS[0];
    SECTIONS.forEach((s) => { s.hidden = s !== cible; });
    $('tabs').querySelectorAll('a').forEach((a) => a.setAttribute('aria-current', String(a.dataset.id === cible.id)));
    document.title = 'TSSR.lab — ' + cible.dataset.t;
  };
  $('tabs').addEventListener('click', (e) => {
    const a = e.target.closest('a[data-id]'); if (!a) return;
    e.preventDefault(); history.replaceState(null, '', '#' + a.dataset.id); montrer();
  });
  addEventListener('hashchange', montrer);

  /* ======================================================================
     IPv4 : outils communs
     ====================================================================== */
  const ipNum = (s) => {
    const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(s).trim());
    if (!m) return null;
    const o = m.slice(1).map(Number);
    if (o.some((x) => x > 255)) return null;
    return ((o[0] << 24) >>> 0) + (o[1] << 16) + (o[2] << 8) + o[3];
  };
  const ipTxt = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  const masque = (p) => (p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0);
  const prefixeDe = (m) => { const inv = (~m) >>> 0; if ((inv & (inv + 1)) !== 0) return -1; let p = 0; for (let i = 31; i >= 0; i--) if ((m >>> i) & 1) p++; return p; };
  /* « 192.168.1.10/24 », « 192.168.1.10 255.255.255.0 », « 192.168.1.10/255.255.255.0 » */
  const lire = (s) => {
    const t = String(s).trim().split(/[\s/]+/).filter(Boolean);
    if (!t.length) return { err: 'Saisis une adresse, par exemple 192.168.1.10/24.' };
    const ip = ipNum(t[0]);
    if (ip == null) return { err: `« ${t[0]} » n'est pas une adresse IPv4 valide : quatre nombres de 0 à 255 séparés par des points.` };
    if (t.length < 2) return { err: 'Ajoute le préfixe (/24) ou le masque (255.255.255.0) après l\'adresse.' };
    let p;
    if (/^\d{1,2}$/.test(t[1])) { p = +t[1]; if (p > 32) return { err: 'Le préfixe va de /0 à /32.' }; }
    else { const m = ipNum(t[1]); if (m == null) return { err: `« ${t[1]} » n'est ni un préfixe ni un masque.` }; p = prefixeDe(m); if (p < 0) return { err: `Le masque ${t[1]} n'est pas valide : ses bits à 1 doivent être contigus, à gauche.` }; }
    return { ip, p };
  };
  const bloc = (ip, p) => {
    const m = masque(p), net = (ip & m) >>> 0, bc = (net | (~m >>> 0)) >>> 0, taille = 2 ** (32 - p);
    const hotes = p <= 30 ? taille - 2 : p === 31 ? 2 : 1;
    const prem = p <= 30 ? net + 1 : net, der = p <= 30 ? bc - 1 : bc;
    return { m, net, bc, taille, hotes, prem, der };
  };
  const classe = (ip) => { const a = ip >>> 24; return a < 128 ? 'A' : a < 192 ? 'B' : a < 224 ? 'C' : a < 240 ? 'D (multicast)' : 'E (réservée)'; };
  const dans = (ip, net, p) => ((ip & masque(p)) >>> 0) === ipNum(net);
  const nature = (ip) => {
    if (dans(ip, '10.0.0.0', 8) || dans(ip, '172.16.0.0', 12) || dans(ip, '192.168.0.0', 16)) return 'Privée (RFC 1918)';
    if (dans(ip, '127.0.0.0', 8)) return 'Boucle locale (loopback)';
    if (dans(ip, '169.254.0.0', 16)) return 'APIPA (lien local, pas de DHCP)';
    if (dans(ip, '100.64.0.0', 10)) return 'Partagée (CGNAT des opérateurs)';
    if (dans(ip, '224.0.0.0', 4)) return 'Multicast';
    if (dans(ip, '240.0.0.0', 4)) return 'Réservée';
    if (dans(ip, '0.0.0.0', 8)) return 'Réseau « ce réseau » (0.0.0.0/8)';
    return 'Publique';
  };
  const bin = (n, p) => {
    const b = n.toString(2).padStart(32, '0');
    let h = '';
    for (let i = 0; i < 32; i++) { if (i && i % 8 === 0) h += '.'; h += `<span class="${i < p ? 'n' : 'h'}">${b[i]}</span>`; }
    return h;
  };

  /* ---------- Calculateur ---------- */
  const calcIp = () => {
    const L = lire($('ip-in').value);
    $('ip-in').setAttribute('aria-invalid', String(!!L.err));
    if (L.err) { $('ip-out').innerHTML = `<p class="o-err">${esc(L.err)}</p>`; return; }
    const { ip, p } = L, B = bloc(ip, p);
    const role = p >= 31 ? 'Hôte' : ip === B.net ? 'Adresse du réseau (pas attribuable)' : ip === B.bc ? 'Adresse de diffusion (pas attribuable)' : 'Adresse d\'hôte';
    $('ip-out').innerHTML = `<div class="o-res">
        ${r('Adresse réseau', `${ipTxt(B.net)}/${p}`, true)}
        ${r('Masque', ipTxt(B.m))}
        ${r('Masque générique (wildcard)', ipTxt((~B.m) >>> 0))}
        ${r('Diffusion (broadcast)', p >= 31 ? '— (aucune)' : ipTxt(B.bc), true)}
        ${r('Première adresse utilisable', ipTxt(B.prem))}
        ${r('Dernière adresse utilisable', ipTxt(B.der))}
        ${r('Hôtes utilisables', nf(B.hotes), true)}
        ${r('Adresses dans le bloc', nf(B.taille))}
        ${r('Adresse saisie', role)}
        ${r('Classe (historique)', classe(ip))}
        ${r('Type', nature(ip))}
        ${r('Bits réseau / hôte', `${p} / ${32 - p}`)}
      </div>
      <div class="o-bin" aria-label="Représentation binaire">
        <div><span>Adresse</span><span>${bin(ip, p)}</span></div>
        <div><span>Masque</span><span>${bin(B.m, p)}</span></div>
        <div><span>Réseau</span><span>${bin(B.net, p)}</span></div>
        <div><span>Diffusion</span><span>${bin(B.bc, p)}</span></div>
      </div>
      <p class="o-leg"><span><i style="background:#4FA8FF"></i>partie réseau (${p} bits)</span><span><i style="background:#F08A35"></i>partie hôte (${32 - p} bits)</span></p>`;
  };
  $('ip-in').addEventListener('input', calcIp);
  $('ip-aide').addEventListener('click', (e) => { const b = e.target.closest('[data-ex]'); if (b) { $('ip-in').value = b.dataset.ex; calcIp(); } });

  /* ======================================================================
     VLSM
     ====================================================================== */
  const BESOINS = [['Production', 100], ['Bureaux', 50], ['Wi-Fi invités', 25], ['Serveurs', 10], ['Liaison routeurs', 2]];
  const ligne = (nom = '', h = '') => `<div class="o-need"><input type="text" value="${esc(nom)}" placeholder="Nom du service" aria-label="Nom du service"><input type="number" min="1" value="${esc(h)}" placeholder="Hôtes" aria-label="Nombre d'hôtes"><button type="button" aria-label="Retirer ce besoin" title="Retirer">×</button></div>`;
  $('vl-needs').innerHTML = BESOINS.map(([n, h]) => ligne(n, h)).join('');
  const calcVlsm = () => {
    const L = lire($('vl-base').value);
    $('vl-base').setAttribute('aria-invalid', String(!!L.err));
    if (L.err) { $('vl-out').innerHTML = `<p class="o-err">${esc(L.err)}</p>`; return; }
    const base = bloc(L.ip, L.p);
    const besoins = Array.from($('vl-needs').querySelectorAll('.o-need')).map((d, i) => {
      const [n, h] = d.querySelectorAll('input');
      return { nom: n.value.trim() || `Réseau ${i + 1}`, h: Math.floor(+h.value) };
    }).filter((b) => b.h > 0);
    if (!besoins.length) { $('vl-out').innerHTML = '<p class="o-err">Indique au moins un besoin avec un nombre d\'hôtes.</p>'; return; }
    besoins.forEach((b) => { let k = 2; while (2 ** k - 2 < b.h) k++; b.taille = 2 ** k; b.p = 32 - k; });
    const tri = besoins.slice().sort((a, b) => b.taille - a.taille);
    let cur = base.net, manque = null;
    for (const b of tri) {
      if (b.p < L.p || cur + b.taille - 1 > base.bc) { manque = b; break; }
      b.net = cur; cur += b.taille;
    }
    const lignes = tri.filter((b) => b.net != null).map((b) => {
      const B = bloc(b.net, b.p);
      return `<tr><td>${esc(b.nom)}</td><td class="mono">${nf(b.h)}</td><td class="mono">${ipTxt(B.net)}/${b.p}</td><td class="mono">${ipTxt(B.m)}</td><td class="mono">${ipTxt(B.prem)} – ${ipTxt(B.der)}</td><td class="mono">${ipTxt(B.bc)}</td><td class="mono">${nf(B.hotes)}</td></tr>`;
    }).join('');
    const utilise = cur - base.net;
    $('vl-out').innerHTML = `${base.net !== L.ip ? `<p class="o-aide">Le réseau de départ est ramené à son adresse réseau : <code>${ipTxt(base.net)}/${L.p}</code>.</p>` : ''}
      ${manque ? `<p class="o-err">Pas assez de place pour « ${esc(manque.nom)} » (${nf(manque.h)} hôtes, bloc /${manque.p}) dans ${ipTxt(base.net)}/${L.p}. Choisis un réseau de départ plus grand ou réduis les besoins.</p>` : ''}
      <div class="o-tw"><table class="o-t"><thead><tr><th>Service</th><th>Hôtes demandés</th><th>Sous-réseau</th><th>Masque</th><th>Plage utilisable</th><th>Diffusion</th><th>Hôtes dispo</th></tr></thead><tbody>${lignes}</tbody></table></div>
      <p class="o-sum"><span>Adresses utilisées : <b>${nf(utilise)}</b> sur ${nf(base.taille)}</span><span>Restant : <b>${nf(base.taille - utilise)}</b>${!manque && cur <= base.bc ? ` à partir de <b>${ipTxt(cur)}</b>` : ''}</span><span>Ordre d'attribution : du plus grand besoin au plus petit</span></p>`;
  };
  $('vl-base').addEventListener('input', calcVlsm);
  $('vl-needs').addEventListener('input', calcVlsm);
  $('vl-needs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { b.parentElement.remove(); calcVlsm(); } });
  $('vl-add').addEventListener('click', () => { $('vl-needs').insertAdjacentHTML('beforeend', ligne()); $('vl-needs').lastElementChild.querySelector('input').focus(); calcVlsm(); });

  /* ======================================================================
     Convertisseur de bases (BigInt : pas de limite pratique)
     ====================================================================== */
  const BASES = { 10: /^\d+$/, 2: /^[01]+$/, 16: /^[0-9a-f]+$/i, 8: /^[0-7]+$/ };
  const PREF = { 2: '0b', 16: '0x', 8: '0o', 10: '' };
  const versBig = (s, b) => (b === 10 ? BigInt(s) : BigInt(PREF[b] + s));
  const groupe = (s, n) => s.padStart(Math.ceil(s.length / n) * n, '0').replace(new RegExp(`(.{${n}})(?!$)`, 'g'), '$1 ');
  const conv = (src) => {
    const b = +src.id.split('-')[1];
    let v = src.value.trim().replace(/[\s_]/g, '');
    if (b !== 10) v = v.replace(new RegExp('^' + PREF[b], 'i'), '');
    if (!v) { [10, 2, 16, 8].forEach((k) => { if (k !== b) $('cv-' + k).value = ''; }); $('cv-out').innerHTML = ''; return; }
    if (!BASES[b].test(v) || v.length > 80) { src.setAttribute('aria-invalid', 'true'); $('cv-out').innerHTML = `<p class="o-err">Caractère non valide en base ${b}.</p>`; return; }
    src.setAttribute('aria-invalid', 'false');
    const n = versBig(v, b);
    [10, 2, 16, 8].forEach((k) => { const el = $('cv-' + k); if (k !== b) { el.value = k === 16 ? n.toString(16).toUpperCase() : n.toString(k); el.setAttribute('aria-invalid', 'false'); } });
    const bits = n === 0n ? 1 : n.toString(2).length;
    $('cv-out').innerHTML = `<div class="o-res">
      ${r('Binaire par octets', groupe(n.toString(2), 8))}
      ${r('Binaire par quartets', groupe(n.toString(2), 4))}
      ${r('Bits nécessaires', `${bits} bit${bits > 1 ? 's' : ''} (${Math.ceil(bits / 8)} octet${Math.ceil(bits / 8) > 1 ? 's' : ''})`)}
      ${n < 256n ? r('Sur un octet', n.toString(2).padStart(8, '0')) : ''}
    </div>`;
  };
  [10, 2, 16, 8].forEach((k) => $('cv-' + k).addEventListener('input', (e) => conv(e.target)));

  /* ======================================================================
     chmod
     ====================================================================== */
  const QUI = [['u', 'Propriétaire'], ['g', 'Groupe'], ['o', 'Autres']];
  const DR = [['r', 'Lecture', 4], ['w', 'Écriture', 2], ['x', 'Exécution', 1]];
  const SP = [['s', 'SUID', 4, 'exécution avec les droits du propriétaire'], ['g', 'SGID', 2, 'groupe hérité / droits du groupe'], ['t', 'Sticky bit', 1, 'seul le propriétaire supprime ses fichiers']];
  $('ch-grid').innerHTML = QUI.map(([q, n]) => `<fieldset class="o-who" style="margin:0"><b>${n}<small id="ch-${q}">0</small></b>${DR.map(([d, l]) => `<label><input type="checkbox" data-q="${q}" data-d="${d}">${l} (${d})</label>`).join('')}</fieldset>`).join('')
    + `<fieldset class="o-who" style="margin:0"><b>Droits spéciaux<small id="ch-sp">0</small></b>${SP.map(([d, l, , t]) => `<label title="${t}"><input type="checkbox" data-sp="${d}">${l}</label>`).join('')}</fieldset>`;
  const coche = (sel) => $('ch-grid').querySelector(sel).checked;
  const calcChmod = (depuisOctal) => {
    if (depuisOctal) {
      const v = $('ch-oct').value.trim();
      const ok = /^[0-7]{3,4}$/.test(v);
      $('ch-oct').setAttribute('aria-invalid', String(!ok && v !== ''));
      if (!ok) return;
      const d = v.padStart(4, '0').split('').map(Number);
      SP.forEach(([s, , val]) => { $('ch-grid').querySelector(`[data-sp="${s}"]`).checked = !!(d[0] & val); });
      QUI.forEach(([q], i) => DR.forEach(([x, , val]) => { $('ch-grid').querySelector(`[data-q="${q}"][data-d="${x}"]`).checked = !!(d[i + 1] & val); }));
    }
    const chiffres = QUI.map(([q]) => DR.reduce((s, [x, , val]) => s + (coche(`[data-q="${q}"][data-d="${x}"]`) ? val : 0), 0));
    const sp = SP.reduce((s, [x, , val]) => s + (coche(`[data-sp="${x}"]`) ? val : 0), 0);
    QUI.forEach(([q], i) => { $('ch-' + q).textContent = chiffres[i]; });
    $('ch-sp').textContent = sp;
    const oct = (sp ? String(sp) : '') + chiffres.join('');
    if (!depuisOctal) { $('ch-oct').value = oct; $('ch-oct').setAttribute('aria-invalid', 'false'); }
    /* Notation symbolique, avec s/S et t/T pour les droits spéciaux */
    const sym = QUI.map(([q], i) => {
      let t = DR.map(([x]) => (coche(`[data-q="${q}"][data-d="${x}"]`) ? x : '-')).join('');
      const special = (q === 'u' && sp & 4) || (q === 'g' && sp & 2) || (q === 'o' && sp & 1);
      if (special) { const c = q === 'o' ? 't' : 's'; t = t.slice(0, 2) + (t[2] === 'x' ? c : c.toUpperCase()); }
      return t;
    }).join('');
    const egal = QUI.map(([q]) => `${q}=${DR.filter(([x]) => coche(`[data-q="${q}"][data-d="${x}"]`)).map(([x]) => x).join('')}${(q === 'u' && sp & 4) || (q === 'g' && sp & 2) ? 's' : q === 'o' && sp & 1 ? 't' : ''}`).join(',');
    const lect = QUI.map(([q, n]) => `${n} : ${DR.filter(([x]) => coche(`[data-q="${q}"][data-d="${x}"]`)).map(([, l]) => l.toLowerCase()).join(', ') || 'aucun droit'}`).join(' · ');
    $('ch-out').innerHTML = `<div class="o-res">
      ${r('Commande (octal)', `chmod ${oct} fichier`, true)}
      ${r('Commande (symbolique)', `chmod ${egal} fichier`)}
      ${r('Affichage ls -l', '-' + sym, true)}
      ${r('Valeur octale', oct)}
    </div>
    <p class="o-aide">${esc(lect)}.${sp ? ' Droits spéciaux : ' + SP.filter(([x]) => coche(`[data-sp="${x}"]`)).map(([, l, , t]) => `${l} (${t})`).join(', ') + '. Une majuscule (S, T) dans ls -l signale le droit spécial sans le droit d\'exécution.' : ''} Pour un dossier, x autorise à y entrer et r à en lister le contenu.</p>`;
  };
  $('ch-grid').addEventListener('change', () => calcChmod(false));
  $('ch-oct').addEventListener('input', () => calcChmod(true));

  /* ======================================================================
     Aide-mémoire
     ====================================================================== */
  const PORTS = [
    ['Transfert et accès distant'],
    ['20-21', 'TCP', 'FTP', 'Transfert de fichiers (21 : commandes, 20 : données en mode actif)'],
    ['22', 'TCP', 'SSH / SFTP / SCP', 'Administration à distance chiffrée, transfert de fichiers sécurisé'],
    ['23', 'TCP', 'Telnet', 'Accès distant en clair : à remplacer par SSH'],
    ['69', 'UDP', 'TFTP', 'Transfert simple (démarrage PXE, sauvegarde de configurations)'],
    ['3389', 'TCP/UDP', 'RDP', 'Bureau à distance Windows'],
    ['5985 / 5986', 'TCP', 'WinRM', 'Administration PowerShell à distance (HTTP / HTTPS)'],
    ['Services d\'infrastructure'],
    ['53', 'UDP/TCP', 'DNS', 'Résolution de noms (TCP pour les transferts de zone et les grosses réponses)'],
    ['67 / 68', 'UDP', 'DHCP', 'Attribution d\'adresses (67 : serveur, 68 : client)'],
    ['123', 'UDP', 'NTP', 'Synchronisation de l\'heure'],
    ['161 / 162', 'UDP', 'SNMP', 'Supervision (162 : alertes, les « traps »)'],
    ['514', 'UDP', 'Syslog', 'Centralisation des journaux'],
    ['Annuaire et Windows'],
    ['88', 'TCP/UDP', 'Kerberos', 'Authentification dans un domaine Active Directory'],
    ['135', 'TCP', 'RPC', 'Localisateur de services Windows (RPC Endpoint Mapper)'],
    ['137-139', 'UDP/TCP', 'NetBIOS', 'Noms et partages Windows historiques'],
    ['389', 'TCP/UDP', 'LDAP', 'Interrogation de l\'annuaire'],
    ['636', 'TCP', 'LDAPS', 'LDAP chiffré par TLS'],
    ['445', 'TCP', 'SMB', 'Partages de fichiers et d\'imprimantes Windows'],
    ['3268', 'TCP', 'Catalogue global', 'Recherche dans toute la forêt Active Directory'],
    ['Web et messagerie'],
    ['80', 'TCP', 'HTTP', 'Web non chiffré'],
    ['443', 'TCP', 'HTTPS', 'Web chiffré par TLS'],
    ['8080', 'TCP', 'HTTP alternatif', 'Proxy, serveurs d\'applications, interfaces d\'administration'],
    ['25', 'TCP', 'SMTP', 'Envoi de courrier entre serveurs'],
    ['587', 'TCP', 'SMTP (soumission)', 'Envoi de courrier par les clients, avec authentification'],
    ['465', 'TCP', 'SMTPS', 'Soumission de courrier chiffrée'],
    ['110 / 995', 'TCP', 'POP3 / POP3S', 'Relève du courrier (995 : chiffré)'],
    ['143 / 993', 'TCP', 'IMAP / IMAPS', 'Consultation du courrier sur le serveur (993 : chiffré)'],
    ['Bases de données, impression, VPN'],
    ['1433', 'TCP', 'SQL Server', 'Base de données Microsoft'],
    ['3306', 'TCP', 'MySQL / MariaDB', 'Base de données'],
    ['5432', 'TCP', 'PostgreSQL', 'Base de données'],
    ['631', 'TCP', 'IPP', 'Impression réseau (CUPS)'],
    ['9100', 'TCP', 'Impression RAW', 'Impression directe vers une imprimante réseau'],
    ['500 / 4500', 'UDP', 'IPsec (IKE)', 'Négociation des tunnels VPN IPsec (4500 : traversée de NAT)'],
    ['1194', 'UDP', 'OpenVPN', 'VPN OpenVPN (port par défaut)'],
    ['51820', 'UDP', 'WireGuard', 'VPN WireGuard (port par défaut)'],
    ['1812 / 1813', 'UDP', 'RADIUS', 'Authentification réseau (802.1X, Wi-Fi entreprise) et comptabilité']
  ];
  const plie = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const drawPorts = () => {
    const q = plie($('pt-find').value.trim());
    let sep = null; const out = [];
    PORTS.forEach((p) => {
      if (p.length === 1) { sep = p[0]; return; }
      if (q && !plie(p.join(' ')).includes(q)) return;
      if (sep) { out.push(`<tr class="sep"><td colspan="4">${esc(sep)}</td></tr>`); sep = null; }
      out.push(`<tr><td>${esc(p[0])}</td><td class="mono">${esc(p[1])}</td><td><b>${esc(p[2])}</b></td><td>${esc(p[3])}</td></tr>`);
    });
    $('pt-t').tBodies[0].innerHTML = out.join('') || '<tr><td colspan="4" style="font-family:inherit;color:var(--mu)">Aucun port ne correspond.</td></tr>';
  };
  $('pt-find').addEventListener('input', drawPorts);

  const ci = [];
  for (let p = 8; p <= 32; p++) {
    const m = masque(p), n = 2 ** (32 - p), h = p <= 30 ? n - 2 : p === 31 ? 2 : 1;
    ci.push(`<tr><td>/${p}</td><td class="mono">${ipTxt(m)}</td><td class="mono">${ipTxt((~m) >>> 0)}</td><td class="mono">${nf(n)}</td><td class="mono">${nf(h)}</td></tr>`);
  }
  $('ci-t').tBodies[0].innerHTML = ci.join('');

  const HTTP = [
    ['200', 'OK', 'La requête a réussi.', 2], ['201', 'Created', 'Ressource créée (souvent après un envoi de formulaire ou un appel d\'API).', 2], ['204', 'No Content', 'Réussi, mais rien à renvoyer.', 2],
    ['301', 'Moved Permanently', 'Redirection définitive : les moteurs de recherche retiennent la nouvelle adresse.', 3], ['302', 'Found', 'Redirection temporaire.', 3], ['304', 'Not Modified', 'Le navigateur peut utiliser sa copie en cache.', 3],
    ['400', 'Bad Request', 'Requête mal formée.', 4], ['401', 'Unauthorized', 'Authentification requise ou identifiants refusés.', 4], ['403', 'Forbidden', 'Authentifié ou non, l\'accès est interdit (droits, filtrage IP).', 4], ['404', 'Not Found', 'La ressource n\'existe pas à cette adresse.', 4], ['405', 'Method Not Allowed', 'Méthode (GET, POST…) refusée pour cette ressource.', 4], ['408', 'Request Timeout', 'Le client a mis trop de temps à envoyer sa requête.', 4], ['429', 'Too Many Requests', 'Trop de requêtes : limitation de débit.', 4],
    ['500', 'Internal Server Error', 'Erreur côté serveur : voir les journaux de l\'application.', 5], ['502', 'Bad Gateway', 'Le proxy ou la passerelle a reçu une réponse invalide du serveur derrière lui.', 5], ['503', 'Service Unavailable', 'Service surchargé ou en maintenance.', 5], ['504', 'Gateway Timeout', 'Le serveur derrière le proxy n\'a pas répondu à temps.', 5]
  ];
  const FAM = { 2: '2xx · Succès', 3: '3xx · Redirections', 4: '4xx · Erreurs du client', 5: '5xx · Erreurs du serveur' };
  let fam = 0;
  $('ht-t').tBodies[0].innerHTML = HTTP.map(([c, n, t, f]) => (f !== fam ? (fam = f, `<tr class="sep"><td colspan="3">${FAM[f]}</td></tr>`) : '') + `<tr><td class="c${f}">${c}</td><td><b>${n}</b></td><td>${t}</td></tr>`).join('');

  /* ---------- Téléchargements (fichiers construits par outils/construire-outils.ps1) ---------- */
  const DL = { html: ['telechargements/tssr-outils.html', 'TSSR.lab - Outils hors ligne.html'], pdf: ['telechargements/tssr-aide-memoire.pdf', 'TSSR.lab - Aide-memoire ports CIDR HTTP.pdf'] };
  document.querySelector('.o-dl')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dl]'); if (!b || !DL[b.dataset.dl]) return;
    const [url, nom] = DL[b.dataset.dl];
    if (!window.TSSR_pdf) { location.href = url; return; }
    b.disabled = true; window.TSSR_pdf(url, nom).then(() => { b.disabled = false; });
  });

  /* ---------- Démarrage ---------- */
  montrer(); calcIp(); calcVlsm(); conv($('cv-10')); calcChmod(true); drawPorts();
}
