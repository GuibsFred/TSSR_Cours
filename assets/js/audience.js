/* ==========================================================================
   TSSR.lab — compteurs de visites et de téléchargements
   --------------------------------------------------------------------------
   Base de données de l'artifact (capacités db + user). Chaque visiteur a un
   document anonyme à son identifiant opaque (aucun nom n'est enregistré) :
     visites/<id>  { n: nombre de visites, t: dernière visite }
     telech/<id>   { n: nombre de versions PDF ouvertes, t }
   Visiteurs uniques = nombre de documents de « visites ».
   Une visite = une session de navigation (sessionStorage).
   Hors artifact (site ouvert depuis le disque), rien n'est compté.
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

  if (!W.claude || typeof W.claude.use !== 'function') return;

  var dbP = W.claude.use('db'), userP = W.claude.use('user');
  var ctx = Promise.all([dbP, userP]).then(function (r) {
    var db = r[0], user = r[1];
    if (!db || !user) return null;
    return Promise.resolve(user.id()).then(function (id) { return id ? { db: db, id: id } : null; });
  }).catch(function () { return null; });

  /* Ajoute 1 au document de ce visiteur dans la collection donnée */
  var queue = Promise.resolve();
  function bump(col) {
    queue = queue.then(function () {
      return ctx.then(function (c) {
        if (!c) return;
        var ref = c.db.doc(col + '/' + c.id);
        return ref.get().then(function (s) {
          if (!s.exists && s.metadata && s.metadata.fromCache) return; /* pas de réponse fiable : on ne réécrit pas */
          var n = s.exists ? (Number(s.data().n) || 0) : 0;
          return ref.set({ n: n + 1, t: Date.now() });
        });
      }).catch(function () {});
    });
    return queue;
  }

  /* Lit les totaux (affichés dans le pied de page de l'accueil) */
  function read() {
    return ctx.then(function (c) {
      if (!c) return;
      var sum = function (snap) { return snap.docs.reduce(function (a, d) { return a + (Number(d.data().n) || 0); }, 0); };
      var timer;
      var limit = new Promise(function (res) { timer = setTimeout(res, 10000); });
      return Promise.race([
        Promise.all([c.db.collection('visites').get(), c.db.collection('telech').get()]).then(function (r) {
          clearTimeout(timer);
          stats = { visites: sum(r[0]), visiteurs: r[0].docs.length, telechargements: sum(r[1]) };
          listeners.forEach(function (cb) { try { cb(stats); } catch (e) {} });
          if (typeof W.TSSR_footer === 'function') W.TSSR_footer(stats);
        }),
        limit
      ]);
    }).catch(function () {});
  }

  W.TSSR_telechargement = function () { bump('telech'); };

  var nouvelle = true;
  try { nouvelle = !sessionStorage.getItem('tssr-visite'); sessionStorage.setItem('tssr-visite', '1'); } catch (e) {}
  (nouvelle ? bump('visites') : Promise.resolve()).then(function () {
    if (document.getElementById('foot')) read();
  });
})();
