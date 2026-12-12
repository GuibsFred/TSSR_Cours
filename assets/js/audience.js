/* ==========================================================================
   TSSR.lab — compteurs de visites et de téléchargements
   --------------------------------------------------------------------------
   Compteur public anonyme (Abacus) : visites (une par session), visiteurs
   (un par navigateur), téléchargements PDF. Aucune donnée personnelle.
   Seul le site en ligne (github.io) compte ; en local, rien n'est envoyé.
   ========================================================================== */
(function () {
  var W = window;
  var stats = { visites: null, visiteurs: null, telechargements: null };
  var listeners = [];
  W.TSSR_audience = function (cb) { listeners.push(cb); if (stats.visites != null) cb(stats); };
  W.TSSR_telechargement = function () {};

  /* Télécharger un fichier du site (PDF des tutoriels).
     En ligne : capacité « downloads » de l'artifact ; en local : lien classique. */
  var dlP = (W.claude && typeof W.claude.use === 'function') ? W.claude.use('downloads') : Promise.resolve(null);
  W.TSSR_pdf = function (url, filename) {
    var direct = function () {
      var a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
      W.TSSR_telechargement();
      return Promise.resolve('saved');
    };
    return dlP.then(function (dl) {
      if (!dl) return direct();
      return fetch(url).then(function (r) { if (!r.ok) throw new Error('introuvable'); return r.blob(); })
        .then(function (blob) { return dl.save({ filename: filename, data: blob }); })
        .then(function (res) { W.TSSR_telechargement(); return res.status; })
        .catch(function (e) { return (e && e.code) || 'erreur'; });
    }).catch(direct);
  };

  /* Compteur public anonyme (service Abacus, sans compte ni cookie) : seuls des totaux
     sont envoyés, jamais d'identifiant. On ne compte que sur le site en ligne. */
  var API = 'https://abacus.jasoncameron.dev/', NS = 'tssrlab-pages-2026';
  var enLigne = /\.github\.io$/.test(location.hostname);
  if (!enLigne) return;
  var appel = function (verbe, cle) {
    return fetch(API + verbe + '/' + NS + '/' + cle, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : { value: 0 }; })
      .then(function (j) { return Number(j && j.value) || 0; })
      .catch(function () { return null; });
  };

  W.TSSR_telechargement = function () { appel('hit', 'telech'); };

  var nouvelle = true, nouveau = true;
  try { nouvelle = !sessionStorage.getItem('tssr-visite'); sessionStorage.setItem('tssr-visite', '1'); } catch (e) {}
  try { nouveau = !localStorage.getItem('tssr-visiteur'); localStorage.setItem('tssr-visiteur', '1'); } catch (e) {}

  Promise.all([
    appel(nouvelle ? 'hit' : 'get', 'visites'),
    appel(nouveau ? 'hit' : 'get', 'visiteurs'),
    document.getElementById('foot') ? appel('get', 'telech') : Promise.resolve(null)
  ]).then(function (r) {
    if (r[0] == null) return;
    stats = { visites: r[0], visiteurs: r[1], telechargements: r[2] };
    listeners.forEach(function (cb) { try { cb(stats); } catch (e) {} });
    if (typeof W.TSSR_footer === 'function') W.TSSR_footer(stats);
  });
})();
