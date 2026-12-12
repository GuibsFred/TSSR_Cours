/* ==========================================================================
   TSSR.lab — Labo pratique : tickets + vrai Linux (v86) + correction automatique
   - Le Linux (Alpine 32 bits) tourne dans le navigateur du visiteur : chacun a
     sa propre machine, rien ne part sur un serveur.
   - ttyS0 : le terminal de l'élève (xterm.js) ; ttyS1 : l'agent de correction.
   - La correction teste l'ÉTAT final du système : toutes les méthodes valent.
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var K = 'tssr-labo', st = {};
  try { st = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { st = {}; }
  st.ok = st.ok || {}; st.ind = st.ind || {};
  var save = function () { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} };

  /* ---------------- Tickets ---------------- */
  var NIV = { 1: ['Niveau 1', '#40E0D0'], 2: ['Niveau 2', '#4FA8FF'], 3: ['Niveau 3', '#FF9A3C'] };
  var M = [
    { id: 'compte', z: 'principal', n: 1, pts: 100, t: 'Créer le compte d\'un nouvel arrivant',
      de: 'Service RH', d: 'Bonjour, un nouvel agent arrive lundi au service facturation. Peux-tu lui créer son compte sur <code>srv-lab01</code> ? Identifiant <code>user01</code>, avec son dossier personnel et le shell bash. Ajoute-le aussi au groupe <code>facturation</code> (il n\'existe pas encore). Merci !',
      prep: 'userdel -r user01 2>/dev/null; groupdel facturation 2>/dev/null; true',
      o: [['Le groupe <code>facturation</code> existe', 'getent group facturation'],
          ['Le compte <code>user01</code> existe', 'id user01'],
          ['Son dossier <code>/home/user01</code> existe et lui appartient', '[ -d /home/user01 ] && [ "$(stat -c %U /home/user01)" = user01 ]'],
          ['Son shell est <code>/bin/bash</code>', '[ "$(getent passwd user01 | cut -d: -f7)" = /bin/bash ]'],
          ['Il est membre du groupe <code>facturation</code>', 'id -nG user01 | tr " " "\\n" | grep -qx facturation']],
      ind: ['Les commandes de gestion des comptes demandent les droits root : préfixe-les avec <code>sudo</code>.',
            'Crée d\'abord le groupe avec <code>groupadd</code>. <code>useradd</code> a des options pour créer le dossier personnel (<code>-m</code>), choisir le shell (<code>-s</code>) et un groupe secondaire (<code>-G</code>).',
            'Une solution : <code>sudo groupadd facturation</code> puis <code>sudo useradd -m -s /bin/bash -G facturation user01</code>. Vérifie avec <code>id user01</code>.'] },

    { id: 'partage', z: 'principal', n: 1, pts: 150, t: 'Dossier partagé du service facturation',
      de: 'Responsable facturation', d: 'Il nous faut un dossier partagé <code>/srv/facturation</code>. Seuls les membres du groupe <code>facturation</code> doivent pouvoir y lire et écrire, les autres n\'y ont aucun accès. Et les fichiers créés dedans doivent rester au groupe <code>facturation</code>, peu importe qui les crée.',
      prep: 'getent group facturation >/dev/null || groupadd facturation; id user01 >/dev/null 2>&1 || useradd -m -s /bin/bash -G facturation user01; rm -rf /srv/facturation',
      o: [['Le dossier <code>/srv/facturation</code> existe', '[ -d /srv/facturation ]'],
          ['Son groupe propriétaire est <code>facturation</code>', '[ "$(stat -c %G /srv/facturation)" = facturation ]'],
          ['Propriétaire et groupe : tous les droits, les autres : aucun', 'case $(stat -c %a /srv/facturation) in *770) true;; *) false;; esac'],
          ['Les nouveaux fichiers héritent du groupe (bit SGID)', '[ -g /srv/facturation ]'],
          ['<code>user01</code> peut réellement y écrire', 'su user01 -s /bin/sh -c "touch /srv/facturation/.t && rm /srv/facturation/.t"']],
      ind: ['Trois réglages : le groupe du dossier (<code>chgrp</code> ou <code>chown :groupe</code>), les droits (<code>chmod</code>), et le bit qui fait hériter le groupe.',
            'Le bit SGID sur un dossier se pose avec <code>chmod g+s</code>, ou en octal avec un <code>2</code> devant : <code>2770</code>.',
            'Une solution : <code>sudo mkdir /srv/facturation</code>, <code>sudo chgrp facturation /srv/facturation</code>, <code>sudo chmod 2770 /srv/facturation</code>. Contrôle avec <code>ls -ld /srv/facturation</code>.'] },

    { id: 'journaux', z: 'datacenter', n: 2, pts: 200, t: 'Qui attaque le serveur SSH ?',
      de: 'RSSI', d: 'Des alertes cette nuit sur les connexions SSH. Un extrait du journal est dans <code>/var/log/auth-extrait.log</code>. Trouve l\'adresse IP qui a fait le plus de tentatives échouées et combien elle en a fait. Écris l\'IP et le nombre dans <code>/home/tssr/rapport.txt</code>.',
      prep: 'mkdir -p /root/.labo; n=$((30 + $(od -An -N1 -tu1 /dev/urandom) % 25)); o=$((10 + $(od -An -N1 -tu1 /dev/urandom) % 200)); ip=203.0.113.$o; echo "$ip $n" > /root/.labo/journaux; rm -f /home/tssr/rapport.txt; ' +
        'awk -v ip="$ip" -v n="$n" \'BEGIN{srand();k=0;for(i=0;i<n;i++)a[k++]="Failed password for invalid user admin from " ip;for(i=0;i<14;i++)a[k++]="Failed password for root from 198.51.100.7";for(i=0;i<6;i++)a[k++]="Failed password for invalid user test from 192.0.2.88";for(i=0;i<5;i++)a[k++]="Accepted password for user01 from 10.0.20.15";for(i=k-1;i>0;i--){j=int(rand()*(i+1));t=a[i];a[i]=a[j];a[j]=t};for(i=0;i<k;i++){s=7200+i*41;printf "Dec 11 %02d:%02d:%02d srv-lab01 sshd[%d]: %s port %d ssh2\\n",int(s/3600),int(s%3600/60),s%60,2100+i,a[i],40000+int(rand()*20000)}}\' > /var/log/auth-extrait.log; chmod 644 /var/log/auth-extrait.log',
      o: [['Le fichier <code>/home/tssr/rapport.txt</code> existe', '[ -s /home/tssr/rapport.txt ]'],
          ['Il contient la bonne adresse IP', 'read ip n < /root/.labo/journaux; grep -qF "$ip" /home/tssr/rapport.txt'],
          ['Il contient le bon nombre de tentatives', 'read ip n < /root/.labo/journaux; grep -qw "$n" /home/tssr/rapport.txt']],
      ind: ['Commence par isoler les échecs : <code>grep "Failed password" /var/log/auth-extrait.log</code>.',
            'L\'IP est le mot juste avant <code>port</code>. <code>awk \'{print $(NF-3)}\'</code> ou <code>grep -oE "([0-9]+\\.){3}[0-9]+"</code> l\'extrait. Ensuite : <code>sort | uniq -c | sort -rn</code>.',
            'Une solution : <code>grep "Failed" /var/log/auth-extrait.log | awk \'{print $(NF-3)}\' | sort | uniq -c | sort -rn | head -1 > ~/rapport.txt</code>'] },

    { id: 'disque', z: 'urgences', n: 2, pts: 200, incident: true, t: 'Incident : disque plein sur le serveur des urgences',
      de: 'Cadre de santé des urgences', d: 'Urgent ! Le logiciel de suivi des patients des urgences n\'écrit plus ses journaux, « espace disque insuffisant ». Quelque chose remplit <code>/var/log/urgences</code>. Libère la place, mais ne touche pas au journal d\'aujourd\'hui et garde l\'historique des jours précédents.',
      prep: 'd=/var/log/urgences; umount $d 2>/dev/null; rm -rf $d; mkdir -p $d /root/.labo; mount -t tmpfs -o size=40M,mode=755 urgences $d; mkdir $d/.tmp; now=$(date +%s); for k in 1 2 3 4 5 6; do head -c $((30000 + k*9000)) /dev/urandom | base64 > $d/urgences-$(date -d @$((now - k*86400)) +%Y%m%d).log; done; t=$d/urgences-$(date +%Y%m%d).log; i=0; while [ $i -lt 40 ]; do echo "$(date +%T) suivi-patients passage $i OK" >> $t; i=$((i+1)); done; md5sum $t | cut -d" " -f1 > /root/.labo/disque; dd if=/dev/zero of=$d/.tmp/trace-debug.dump bs=64k 2>/dev/null; true',
      o: [['Le fichier qui remplit le disque est supprimé ou vidé', 'f=$(find /var/log/urgences -size +5M 2>/dev/null | head -1); [ -z "$f" ]'],
          ['Le journal d\'aujourd\'hui est intact', '[ "$(md5sum /var/log/urgences/urgences-$(date +%Y%m%d).log 2>/dev/null | cut -d" " -f1)" = "$(cat /root/.labo/disque)" ]'],
          ['L\'historique des 6 jours précédents est conservé', '[ $(ls /var/log/urgences | grep -c "^urgences-") -ge 7 ]'],
          ['Le disque a de nouveau plus de 20 Mo libres', '[ $(df -k /var/log/urgences | awk "NR==2{print \\$4}") -gt 20000 ]']],
      ind: ['Commence par mesurer : <code>df -h /var/log/urgences</code> montre le disque plein. Puis <code>du -ah /var/log/urgences | sort -h | tail</code> trouve le coupable.',
            'Un <code>ls</code> simple ne montre pas tout : les noms qui commencent par un point sont cachés. Essaie <code>ls -la</code> ou <code>find /var/log/urgences -size +5M</code>.',
            'Une solution : <code>sudo rm /var/log/urgences/.tmp/trace-debug.dump</code>. Si un programme le tenait ouvert, on le viderait plutôt : <code>sudo truncate -s 0 fichier</code>.'] },

    { id: 'sauvegarde', z: 'datacenter', n: 3, pts: 300, t: 'Sauvegarde automatique du partage',
      de: 'Direction', d: 'Après l\'incident d\'hier, je veux une sauvegarde automatique du partage <code>/srv/facturation</code>. Il faut un script <code>/usr/local/bin/sauvegarde-facturation.sh</code> qui crée une archive compressée dans <code>/sauvegardes</code>, avec la date du jour dans le nom, et qu\'il tourne chaque nuit à 2 h.',
      prep: 'getent group facturation >/dev/null || groupadd facturation; mkdir -p /srv/facturation; for f in facture-001 facture-002 bilan-2026; do echo "$f" > /srv/facturation/$f.txt; done; chgrp -R facturation /srv/facturation; rm -rf /sauvegardes /usr/local/bin/sauvegarde-facturation.sh; sed -i "/sauvegarde/d" /etc/crontabs/root 2>/dev/null; true',
      o: [['Le script existe et il est exécutable', '[ -x /usr/local/bin/sauvegarde-facturation.sh ]'],
          ['Lancé, il crée une archive datée du jour dans <code>/sauvegardes</code>', 'rm -rf /sauvegardes/* 2>/dev/null; /usr/local/bin/sauvegarde-facturation.sh >/dev/null 2>&1; ls /sauvegardes 2>/dev/null | grep -qE "$(date +%Y%m%d)|$(date +%Y-%m-%d)|$(date +%d%m%Y)|$(date +%d-%m-%Y)"'],
          ['L\'archive est compressée et contient les fichiers du partage', 'f=$(ls -t /sauvegardes/* 2>/dev/null | head -1); [ -n "$f" ] && case "$f" in *.gz|*.tgz|*.xz|*.bz2|*.zst) true;; *) false;; esac && tar -tf "$f" 2>/dev/null | grep -q facture-001'],
          ['Elle est programmée chaque nuit à 2 h dans la crontab de root', 'cat /etc/crontabs/root 2>/dev/null | grep -v "^#" | grep "sauvegarde-facturation" | grep -qE "^0+[[:space:]]+0?2[[:space:]]+\\*[[:space:]]+\\*[[:space:]]+\\*"']],
      ind: ['Le script commence par <code>#!/bin/bash</code>. La date du jour s\'obtient avec <code>$(date +%Y%m%d)</code>. Pense à <code>mkdir -p /sauvegardes</code> dedans.',
            '<code>tar -czf /sauvegardes/facturation-$(date +%Y%m%d).tar.gz /srv/facturation</code> crée l\'archive. Rends le script exécutable avec <code>chmod +x</code>.',
            'Pour la planification : <code>sudo crontab -e</code> puis la ligne <code>0 2 * * * /usr/local/bin/sauvegarde-facturation.sh</code> (minute, heure, jour, mois, jour de semaine).'] }
  ];
  var ZN = {}; (window.LABO_CARTE ? LABO_CARTE.zones : []).forEach(function (z) { ZN[z.id] = z; });

  /* ---------------- Score ---------------- */
  var MAX = M.reduce(function (a, m) { return a + m.pts; }, 0);
  function gain(m) { var i = st.ind[m.id] || 0; return Math.round(m.pts * Math.max(.4, 1 - i * .2)); }
  function total() { return M.reduce(function (a, m) { return a + (st.ok[m.id] || 0); }, 0); }
  function grade(p) { return p >= 800 ? 'Admin système' : p >= 450 ? 'Technicien confirmé' : p >= 150 ? 'Technicien' : 'Stagiaire'; }
  function kpi() {
    var p = total(), n = M.filter(function (m) { return st.ok[m.id]; }).length;
    $('#kpi').innerHTML = '<div class="kpi"><b>' + p + '</b><span>points sur ' + MAX + '</span></div><div class="kpi"><b>' + n + '/' + M.length + '</b><span>tickets résolus</span></div><div class="kpi"><b style="font-size:20px;line-height:1.7">' + grade(p) + '</b><span>ton grade</span></div>';
  }

  /* ---------------- Carte ---------------- */
  var zone = null, cur = M[0];
  function carte() {
    var c = {}; M.forEach(function (m) { if (!st.ok[m.id]) c[m.z] = (c[m.z] || 0) + 1; });
    var inc = M.filter(function (m) { return m.incident && !st.ok[m.id]; })[0];
    LABO_CARTE.dessiner($('#carte'), { compte: c, incident: inc && inc.z, sel: zone, onClic: function (z) { zone = zone === z ? null : z; carte(); liste(); var m = M.filter(function (x) { return x.z === z; })[0]; if (m && zone) ouvrir(m); $('#poste').scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  }

  /* ---------------- Liste et ticket ---------------- */
  function liste() {
    var zs = ['tous'].concat(Object.keys(ZN).filter(function (z) { return M.some(function (m) { return m.z === z; }); }));
    $('#filtre').innerHTML = zs.map(function (z) { return '<button data-z="' + z + '" aria-pressed="' + ((zone || 'tous') === z) + '">' + (z === 'tous' ? 'Tous' : ZN[z].t) + '</button>'; }).join('');
    $('#liste').innerHTML = M.filter(function (m) { return !zone || m.z === zone; }).map(function (m) {
      var nv = NIV[m.n], ok = st.ok[m.id];
      return '<button class="l-mi' + (ok ? ' ok' : '') + '" data-m="' + m.id + '" aria-current="' + (cur === m) + '" style="--k:' + nv[1] + '"><span class="nv">N' + m.n + '</span><span class="tx"><b>' + m.t + '</b><small>' + (m.incident ? '⚠ Incident · ' : '') + ZN[m.z].t + ' · ' + m.de + '</small></span><span class="pt">' + (ok ? '✓ ' + ok : m.pts) + ' pts</span></button>';
    }).join('');
  }
  $('#filtre').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; zone = b.dataset.z === 'tous' ? null : b.dataset.z; carte(); liste(); });
  $('#liste').addEventListener('click', function (e) { var b = e.target.closest('.l-mi'); if (b) ouvrir(M.filter(function (m) { return m.id === b.dataset.m; })[0]); });

  var res = {}, msg = '';
  function ticket() {
    var m = cur, nv = NIV[m.n], i = st.ind[m.id] || 0, ok = st.ok[m.id];
    var r = res[m.id] || [];
    $('#ticket').style.setProperty('--k', nv[1]);
    $('#ticket').innerHTML =
      '<div class="l-th"><div><small>' + nv[0].toUpperCase() + ' · ' + ZN[m.z].t.toUpperCase() + (m.incident ? ' · INCIDENT' : '') + '</small><h3>' + m.t + '</h3></div>' +
      '<div class="l-score"><span>' + (ok ? '✓ ' + ok : gain(m)) + ' / ' + m.pts + ' pts</span></div></div>' +
      '<div class="l-demande"><span class="de">DE : ' + m.de.toUpperCase() + '</span>' + m.d + '</div>' +
      '<ul class="l-obj">' + m.o.map(function (o, k) { return '<li class="' + (r[k] === 1 ? 'ok' : r[k] === 0 ? 'ko' : '') + '"><span>' + o[0] + '</span></li>'; }).join('') + '</ul>' +
      (i ? '<div class="l-ind">' + m.ind.slice(0, i).map(function (t, k) { return '<div><b>Indice ' + (k + 1) + ' :</b> ' + t + '</div>'; }).join('') + '</div>' : '') +
      (ok ? '<div class="l-bravo"><b>Ticket résolu ✓</b><p>' + ok + ' points gagnés. Tu peux recommencer : « Réinitialiser » remet la machine dans l\'état du ticket.</p></div>' : '') +
      '<div class="l-act"><button class="btn pri" id="b-verif"' + (pret && !prep ? '' : ' disabled') + '>Vérifier mon travail</button>' +
      (i < m.ind.length ? '<button class="btn" id="b-ind">Indice (−20 %)</button>' : '') +
      '<button class="btn" id="b-reset"' + (pret ? '' : ' disabled') + '>Réinitialiser</button><span class="l-msg ' + (msg.indexOf('✓') === 0 ? 'ok' : msg ? 'ko' : '') + '">' + (pret ? msg : 'Allume le serveur pour commencer.') + '</span></div>';
  }
  $('#ticket').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'b-ind') { st.ind[cur.id] = (st.ind[cur.id] || 0) + 1; save(); ticket(); }
    if (b.id === 'b-verif') verifier(cur, true);
    if (b.id === 'b-reset') { delete res[cur.id]; preparer(cur, true); }
  });
  function ouvrir(m) { cur = m; msg = ''; liste(); ticket(); if (pret) preparer(m); }

  /* ---------------- Machine virtuelle ---------------- */
  var emu = null, term = null, fit = null, pret = false, prep = false, prepares = {};
  var etat = function (t, c) { var e = $('#etat'); e.textContent = t; e.className = 'l-etat ' + (c || ''); };

  function demarrer() {
    $('#boot-go').hidden = true;
    $('#boot-t').textContent = 'Démarrage de srv-lab01…';
    $('#boot-p').textContent = 'Téléchargement du système et démarrage de Linux. Compte 20 à 60 secondes la première fois.';
    etat('démarrage', 'wait');
    term = new Terminal({ fontFamily: '"JetBrains Mono", monospace', fontSize: 14, cursorBlink: true, convertEol: false, scrollback: 3000,
      theme: { background: '#05070B', foreground: '#DDE8F2', cursor: '#40E0D0', selectionBackground: 'rgba(64,224,208,.3)', cyan: '#40E0D0', brightCyan: '#7AF0E0', yellow: '#FFB06B', brightYellow: '#FFD58A', green: '#39FF88', red: '#FF6B7A', blue: '#4FA8FF', magenta: '#CDB9FF' } });
    fit = new FitAddon.FitAddon(); term.loadAddon(fit); term.open($('#term')); fit.fit();
    emu = new V86({
      wasm_path: 'labo/v86/v86.wasm', memory_size: 256 * 1024 * 1024, vga_memory_size: 2 * 1024 * 1024,
      bios: { url: 'labo/v86/seabios.bin' }, vga_bios: { url: 'labo/v86/vgabios.bin' },
      filesystem: { basefs: 'labo/linux/fs.json', baseurl: 'labo/linux/flat/' },
      bzimage_initrd_from_filesystem: true,
      cmdline: 'rw quiet loglevel=3 console=ttyS0 tsc=reliable mitigations=off random.trust_cpu=on nowatchdog',
      uart1: true, autostart: true, disable_keyboard: true, disable_mouse: true, acpi: false
    });
    var tamp = [], prog = 5, vu = '', efface = false;
    var vider = function () { if (tamp.length) { term.write(new Uint8Array(tamp)); tamp = []; } };
    emu.add_listener('serial0-output-byte', function (b) {
      tamp.push(b); if (tamp.length === 1) setTimeout(vider, 8);
      if (!pret) {
        vu = (vu + String.fromCharCode(b)).slice(-200); prog = Math.min(92, prog + .08); $('#boot-bar').style.width = prog + '%';
        /* l'ouverture de session efface le journal de démarrage : l'élève arrive sur un écran propre */
        if (!efface && /automatic login/.test(vu)) { efface = true; tamp.push(27, 91, 50, 74, 27, 91, 72); }
        if (/tssr@srv-lab01/.test(vu)) pretTerm();
      }
    });
    emu.add_listener('download-progress', function (e) { if (e && e.total) { prog = Math.max(prog, Math.min(40, 5 + 35 * e.loaded / e.total)); $('#boot-bar').style.width = prog + '%'; } });
    emu.add_listener('serial1-output-byte', function (b) { agentOctet(b); });
    var enc = new TextEncoder();
    term.onData(function (d) { if (!prep) emu.serial_send_bytes(0, enc.encode(d)); });
    new ResizeObserver(function () { try { fit.fit(); taille(); } catch (e) {} }).observe($('#term'));
  }
  $('#boot-go').addEventListener('click', demarrer);

  var dejaPret = false;
  function pretTerm() {
    if (dejaPret) return; dejaPret = true;
    $('#boot-bar').style.width = '96%';
    agent('true').then(function () {
      pret = true; $('#boot-bar').style.width = '100%';
      setTimeout(function () { $('#boot').hidden = true; term.focus(); }, 300);
      etat('en ligne', 'on'); taille();
      preparer(cur);
    });
  }
  function taille() { if (pret && term) agent('stty -F /dev/ttyS0 rows ' + term.rows + ' cols ' + term.cols); }

  /* ---------------- Agent de correction (ttyS1) ---------------- */
  var file = [], encours = null, abuf = '';
  function agent(cmd) {
    return new Promise(function (ok) { file.push({ cmd: cmd, ok: ok }); pompe(); });
  }
  function b64(s) { var b = new TextEncoder().encode(s), t = ''; for (var i = 0; i < b.length; i++) t += String.fromCharCode(b[i]); return btoa(t); }
  function pompe() {
    if (encours || !file.length || !emu) return;
    encours = file.shift(); abuf = '';
    var ligne = 'echo ' + b64(encours.cmd) + ' | base64 -d | sh\n';
    emu.serial_send_bytes(1, new TextEncoder().encode(ligne));
    clearTimeout(encours.t);
    encours.t = setTimeout(function () { if (encours && !pret) { file.unshift(encours); encours = null; pompe(); } }, 1500);
  }
  function agentOctet(b) {
    if (!encours) return;
    abuf += String.fromCharCode(b);
    var m = abuf.match(/@@D@@\n([\s\S]*)\n@@F@@(\d+)\n/);
    if (m) { var e = encours; clearTimeout(e.t); encours = null; e.ok({ out: m[1], code: +m[2] }); pompe(); }
  }

  function preparer(m, force) {
    if (!pret || (prepares[m.id] && !force)) { ticket(); return; }
    prepares[m.id] = 1; msg = force ? 'Machine remise dans l\'état du ticket.' : '';
    prep = true; $('#prep').hidden = false; ticket();
    agent(m.prep).then(function () { prep = false; $('#prep').hidden = true; ticket(); term.focus(); });
  }
  function verifier(m, manuel) {
    if (!pret) return;
    var sc = m.o.map(function (o, k) { return 'if ( ' + o[1] + ' ) >/dev/null 2>&1; then echo R' + k + '=1; else echo R' + k + '=0; fi'; }).join('\n');
    agent(sc).then(function (r) {
      var t = m.o.map(function (o, k) { return new RegExp('R' + k + '=1').test(r.out) ? 1 : 0; });
      res[m.id] = t;
      var n = t.filter(Boolean).length;
      if (n === t.length) {
        if (!st.ok[m.id]) { st.ok[m.id] = gain(m); save(); kpi(); carte(); }
        msg = '✓ Tout est bon, ticket résolu !';
      } else msg = manuel ? n + ' objectif' + (n > 1 ? 's' : '') + ' sur ' + t.length + ' atteint' + (n > 1 ? 's' : '') + '. Continue !' : msg;
      if (m === cur) { ticket(); liste(); }
    });
  }
  /* correction en continu, discrète, toutes les 6 s */
  setInterval(function () { if (pret && !encours && !file.length && !document.hidden) verifier(cur, false); }, 6000);

  kpi(); carte(); liste(); ticket();
})();
