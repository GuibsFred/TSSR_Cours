/* Service worker de TSSR.lab : généré par outils/construire-hors-ligne.ps1. Ne pas modifier à la main. */
const VERSION = 'tssr-4bdefa555d8b';
const COEUR = [
  './',
  'assets/css/accueil.css',
  'assets/css/commandes.css',
  'assets/css/cours.css',
  'assets/css/dico.css',
  'assets/css/fiches.css',
  'assets/css/labo.css',
  'assets/css/module.css',
  'assets/css/outils.css',
  'assets/css/qcm.css',
  'assets/css/site.css',
  'assets/data/cmd-bash.js',
  'assets/data/cmd-bash2.js',
  'assets/data/cmd-bash3.js',
  'assets/data/cmd-cmd.js',
  'assets/data/cmd-eq.js',
  'assets/data/cmd-ios.js',
  'assets/data/cmd-lot4.js',
  'assets/data/cmd-ps.js',
  'assets/data/cmd-ps2.js',
  'assets/data/cmd-ps3.js',
  'assets/data/commandes-index.js',
  'assets/data/dico-index.js',
  'assets/data/dico-termes.js',
  'assets/data/donnees.js',
  'assets/data/fiches.js',
  'assets/data/journal.js',
  'assets/data/qcm.js',
  'assets/img/bureau.webp',
  'assets/img/carte-monde.webp',
  'assets/img/icone-180.png',
  'assets/img/icone-192.png',
  'assets/img/icone-512.png',
  'assets/img/icone.svg',
  'assets/img/logo/embleme.png',
  'assets/img/logo/logo-tssr.png',
  'assets/js/accueil.js',
  'assets/js/audience.js',
  'assets/js/commandes.js',
  'assets/js/cours.js',
  'assets/js/dico.js',
  'assets/js/fiches.js',
  'assets/js/labo-carte.js',
  'assets/js/labo.js',
  'assets/js/module.js',
  'assets/js/outils.js',
  'assets/js/qcm.js',
  'assets/js/site.js',
  'assets/js/visuel.js',
  'commandes.html',
  'cours-chapitre.html',
  'cours.html',
  'cours/kit.css',
  'cours/kit.js',
  'dictionnaire.html',
  'fiches.html',
  'homelab.html',
  'index.html',
  'journal.html',
  'manifest.webmanifest',
  'module.html',
  'outils.html',
  'qcm.html',
  'telechargements/tssr-outils.html',
  'tutoriel.html',
  'tutoriels.html'
];
const COURS = [
  'cours/m01-c01.html',
  'cours/m01-c02.html',
  'cours/m01-c03.html',
  'cours/m01-c04.html',
  'cours/m01-c05.html',
  'cours/m01-c06.html',
  'cours/m02-c01.html',
  'cours/m02-c02.html',
  'cours/m02-c03.html',
  'cours/m02-c04.html',
  'cours/m02-c05.html',
  'cours/m02-c06.html',
  'cours/m02-c07.html',
  'cours/m02-c08.html',
  'cours/m02-c09.html',
  'cours/m02-c10.html',
  'cours/m02-c11.html',
  'cours/m02-c12.html',
  'cours/m02-c13.html',
  'cours/m02-c14.html',
  'cours/m03-c01.html',
  'cours/m03-c02.html',
  'cours/m03-c03.html',
  'cours/m03-c04.html',
  'cours/m03-c05.html',
  'cours/m03-c06.html',
  'cours/m03-c07.html',
  'cours/m03-c08.html',
  'cours/m03-c09.html',
  'cours/m04-c01.html',
  'cours/m04-c02.html',
  'cours/m04-c03.html',
  'cours/m04-c04.html',
  'cours/m04-c05.html',
  'cours/m04-c06.html',
  'cours/m04-c07.html',
  'cours/m04-c08.html',
  'cours/m04-c09.html',
  'cours/m04-c10.html',
  'cours/m04-c11.html',
  'cours/m04-c12.html',
  'cours/m06-c01.html',
  'cours/m06-c02.html',
  'cours/m06-c03.html',
  'cours/m06-c04.html',
  'cours/m06-c05.html',
  'cours/m06-c06.html',
  'cours/m06-c07.html',
  'cours/m06-c08.html',
  'cours/m06-c09.html',
  'cours/m06-c10.html',
  'cours/m06-c11.html',
  'cours/m06-c12.html',
  'cours/m07-c01.html',
  'cours/m07-c02.html',
  'cours/m07-c03.html',
  'cours/m07-c04.html',
  'cours/m07-c05.html',
  'cours/m07-c06.html',
  'cours/m07-c07.html',
  'cours/m08-c01.html',
  'cours/m08-c02.html',
  'cours/m08-c03.html',
  'cours/m08-c04.html',
  'cours/m08-c05.html',
  'cours/m08-c06.html',
  'cours/m09-c01.html',
  'cours/m09-c02.html',
  'cours/m09-c03.html',
  'cours/m09-c04.html',
  'cours/m09-c05.html',
  'cours/m09-c06.html',
  'cours/m09-c07.html',
  'cours/m11-c01.html',
  'cours/m11-c02.html',
  'cours/m11-c03.html',
  'cours/m11-c04.html',
  'cours/m11-c05.html',
  'cours/m11-c06.html',
  'cours/m11-c07.html',
  'cours/m11-c08.html',
  'cours/m12-c01.html',
  'cours/m12-c02.html',
  'cours/m12-c03.html',
  'cours/m12-c04.html',
  'cours/m12-c05.html',
  'cours/m12-c06.html',
  'cours/m13-c01.html',
  'cours/m13-c02.html',
  'cours/m13-c03.html',
  'cours/m13-c04.html',
  'cours/m13-c05.html',
  'cours/m13-c06.html',
  'cours/m13-c07.html',
  'cours/m13-c08.html',
  'cours/m14-c01.html',
  'cours/m14-c02.html',
  'cours/m14-c03.html',
  'cours/m14-c04.html',
  'cours/m15-c01.html',
  'cours/m15-c02.html',
  'cours/m15-c03.html',
  'cours/m15-c04.html',
  'cours/m16-c01.html',
  'cours/m16-c02.html',
  'cours/m16-c03.html',
  'cours/m16-c04.html',
  'cours/m16-c05.html',
  'cours/m16-c06.html',
  'cours/m16-c07.html',
  'cours/m16-c08.html',
  'cours/m17-c01.html',
  'cours/m17-c02.html',
  'cours/m17-c03.html',
  'cours/m17-c04.html',
  'cours/m17-c05.html',
  'cours/m17-c06.html',
  'cours/m18-c01.html',
  'cours/m18-c02.html',
  'cours/m18-c03.html',
  'cours/m18-c04.html',
  'cours/m18-c05.html',
  'cours/t-debian-migration-home.html',
  'cours/t-linux-fdisk.html',
  'cours/t-vmware-verrous-lck.html',
  'cours/t-windows-diskpart.html',
  'cours/t-windows-gpo-fond-ecran.html',
  'cours/t-windows-net-user-horaires.html'
];

const remplir = (cache, liste) => Promise.all(liste.map((u) => cache.add(new Request(u, { cache: 'reload' })).catch(() => {})));

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => remplir(c, COEUR)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((k) => Promise.all(k.filter((n) => n.startsWith('tssr-') && n !== VERSION).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
  /* Les cours ensuite, sans bloquer */
  caches.open(VERSION).then((c) => remplir(c, COURS));
});

/* Pages : réseau d'abord (contenu frais), cache si hors connexion.
   Le reste : cache d'abord, mis à jour en arrière-plan. */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const local = url.origin === self.location.origin;
  const polices = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!local && !polices) return;

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const r = await fetch(req);
        if (r.ok) cache.put(req, r.clone());
        return r;
      } catch (err) {
        return (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true })) || (await cache.match('index.html')) || Response.error();
      }
    })());
    return;
  }

  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const enCache = await cache.match(req);
    const reseau = fetch(req).then((r) => { if (r.ok || r.type === 'opaque') cache.put(req, r.clone()); return r; }).catch(() => null);
    if (enCache) { e.waitUntil(reseau); return enCache; }
    return (await reseau) || Response.error();
  })());
});