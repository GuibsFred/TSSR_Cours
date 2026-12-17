/* ==========================================================================
   TSSR.lab — données du site
   --------------------------------------------------------------------------
   Toutes les valeurs affichées sur l'accueil viennent d'ici. Les compteurs
   modules, chapitres, QCM et tutoriels sont recalculés en bas du fichier
   à partir des listes ; commandes vient de outils\extraire-commandes.ps1.
   ========================================================================== */
window.TSSR = {
  exemple: false,

  /* Compteurs : accès rapides + tableau de bord */
  compteurs: {
    modules: 0,
    chapitres: 0,
    fiches: 0,
    qcm: 0,
    commandes:805,
    tutoriels: 0
  },

  /* Les 17 cours. bloc : regroupement par mise en situation professionnelle.
     msp : true pour les mises en situation. chapitres : les cours du module (t : intitulé ; src : état de la source dans le ZIP
     complet | partiel | pdf | vide ; href : page du cours, '' tant qu'elle n'existe pas). */
  blocs: [
    { n: 1, titre: 'Système client',  sous: 'Postes de travail Windows et Linux, jusqu\'à la première mise en situation' },
    { n: 2, titre: 'Services réseau', sous: 'Infrastructures, services Microsoft et Linux, gestion de parc' },
    { n: 3, titre: 'Automatisation, virtualisation et sécurité', sous: 'Scripting, serveurs virtuels, cloud, sauvegarde et sécurité' }
  ],
  cours: [
    { n: 1,  bloc: 1, titre: 'Bases des réseaux',                                      theme: 'reseau',   href: 'module.html?n=1',
      chapitres: [
        { t: 'Le modèle OSI', src: 'partiel', href: 'cours-chapitre.html?m=1&c=1' },
        { t: 'Les unités informatiques', src: 'partiel', href: 'cours-chapitre.html?m=1&c=2' },
        { t: 'L\'adressage IPv4', src: 'partiel', href: 'cours-chapitre.html?m=1&c=3' },
        { t: 'La communication', src: 'partiel', href: 'cours-chapitre.html?m=1&c=4' },
        { t: 'Les premières commandes', src: 'partiel', href: 'cours-chapitre.html?m=1&c=5' },
        { t: 'L\'adressage IPv6', src: 'partiel', href: 'cours-chapitre.html?m=1&c=6' }
      ] },
    { n: 2,  bloc: 1, titre: 'Système client Microsoft',                               theme: 'windows',  href: 'module.html?n=2',
      chapitres: [
        { t: 'Les systèmes d\'exploitation et Microsoft Windows 10', src: 'complet', href: 'cours-chapitre.html?m=2&c=1' },
        { t: 'Installation de Windows 10', src: 'complet', href: 'cours-chapitre.html?m=2&c=2' },
        { t: 'VMware Workstation (module additionnel)', src: 'complet', href: 'cours-chapitre.html?m=2&c=3' },
        { t: 'Interagir avec Windows 10', src: 'complet', href: 'cours-chapitre.html?m=2&c=4' },
        { t: 'La gestion du stockage', src: 'complet', href: 'cours-chapitre.html?m=2&c=5' },
        { t: 'Les utilisateurs et les groupes', src: 'complet', href: 'cours-chapitre.html?m=2&c=6' },
        { t: 'La sécurité NTFS et les ACL', src: 'complet', href: 'cours-chapitre.html?m=2&c=7' },
        { t: 'La gestion du réseau et du pare-feu', src: 'complet', href: 'cours-chapitre.html?m=2&c=8' },
        { t: 'Le partage de ressources', src: 'complet', href: 'cours-chapitre.html?m=2&c=9' },
        { t: 'Les pilotes et les imprimantes', src: 'complet', href: 'cours-chapitre.html?m=2&c=10' },
        { t: 'Maintenance du système', src: 'complet', href: 'cours-chapitre.html?m=2&c=11' },
        { t: 'Plus loin avec PowerShell', src: 'complet', href: 'cours-chapitre.html?m=2&c=12' },
        { t: 'Introduction à la capture et au déploiement d\'images', src: 'complet', href: 'cours-chapitre.html?m=2&c=13' },
        { t: 'Les stratégies de groupe local', src: 'complet', href: 'cours-chapitre.html?m=2&c=14' }
      ] },
    { n: 3,  bloc: 1, titre: 'Utilisateur d\'une distribution GNU-Linux',               theme: 'linux',    href: 'module.html?n=3',
      chapitres: [
        { t: 'Introduction à Unix/Linux', src: 'complet', href: 'cours-chapitre.html?m=3&c=1' },
        { t: 'VMware Workstation (module additionnel)', src: 'complet', href: 'cours-chapitre.html?m=3&c=2' },
        { t: 'Découverte du système d\'exploitation Linux', src: 'partiel', href: 'cours-chapitre.html?m=3&c=3' },
        { t: 'Découverte du shell et premières commandes', src: 'complet', href: 'cours-chapitre.html?m=3&c=4' },
        { t: 'Fichiers et dossiers sous Linux', src: 'complet', href: 'cours-chapitre.html?m=3&c=5' },
        { t: 'Utiliser des fichiers sous Linux', src: 'complet', href: 'cours-chapitre.html?m=3&c=6' },
        { t: 'Spécificités du shell Bash', src: 'complet', href: 'cours-chapitre.html?m=3&c=7' },
        { t: 'Editer du texte sous Linux', src: 'partiel', href: 'cours-chapitre.html?m=3&c=8' },
        { t: 'Mécanismes avancés de Linux et Bash', src: 'complet', href: 'cours-chapitre.html?m=3&c=9' }
      ] },
    { n: 4,  bloc: 1, titre: 'Administration d\'une distribution GNU-Linux',            theme: 'linux',    href: 'module.html?n=4',
      chapitres: [
        { t: 'Présentation de Debian GNU/Linux', src: 'complet', href: 'cours-chapitre.html?m=4&c=1' },
        { t: 'Installation d\'une distribution Debian', src: 'complet', href: 'cours-chapitre.html?m=4&c=2' },
        { t: 'Démarrage d\'une distribution Debian', src: 'complet', href: 'cours-chapitre.html?m=4&c=3' },
        { t: 'Debian en mode maintenance', src: 'complet', href: 'cours-chapitre.html?m=4&c=4' },
        { t: 'Gestion du réseau', src: 'complet', href: 'cours-chapitre.html?m=4&c=5' },
        { t: 'Gestion des paquets logiciels', src: 'complet', href: 'cours-chapitre.html?m=4&c=6' },
        { t: 'Gestion des espaces de stockage', src: 'complet', href: 'cours-chapitre.html?m=4&c=7' },
        { t: 'Gestion avancée des espaces de stockage - LVM', src: 'complet', href: 'cours-chapitre.html?m=4&c=8' },
        { t: 'Gestion des espaces de stockage – File System', src: 'complet', href: 'cours-chapitre.html?m=4&c=9' },
        { t: 'Gestion des utilisateurs et des groupes', src: 'complet', href: 'cours-chapitre.html?m=4&c=10' },
        { t: 'Droits sur les fichiers et répertoires', src: 'complet', href: 'cours-chapitre.html?m=4&c=11' },
        { t: 'Maintenance d\'un système en production', src: 'complet', href: 'cours-chapitre.html?m=4&c=12' }
      ] },
    { n: 5,  bloc: 1, titre: 'Mise en situation professionnelle : système client',     theme: 'msp',      href: 'module.html?n=5',
      chapitres: [
        { t: 'Mise en situation professionnelle', src: 'vide', href: '' }
      ], msp: true },
    { n: 6,  bloc: 2, titre: 'Sensibilisation ITIL et gestion de parc',                theme: 'itil',     href: 'module.html?n=6',
      chapitres: [
        { t: 'Présentation de GLPI', src: 'complet', href: 'cours-chapitre.html?m=6&c=1' },
        { t: 'Découverte et paramétrage de GLPI', src: 'complet', href: 'cours-chapitre.html?m=6&c=2' },
        { t: 'Gestion des utilisateurs et des groupes', src: 'complet', href: 'cours-chapitre.html?m=6&c=3' },
        { t: 'ITIL 4 : introduction, terminologie et système de valeur', src: 'complet', href: 'cours-chapitre.html?m=6&c=4' },
        { t: 'Découverte de la gestion de parc', src: 'complet', href: 'cours-chapitre.html?m=6&c=5' },
        { t: 'Gestion de parc avancée et inventaire', src: 'complet', href: 'cours-chapitre.html?m=6&c=6' },
        { t: 'ITIL 4 : quatre dimensions, principes directeurs et gestion des actifs', src: 'complet', href: 'cours-chapitre.html?m=6&c=7' },
        { t: 'Découverte de l\'assistance', src: 'complet', href: 'cours-chapitre.html?m=6&c=8' },
        { t: 'Paramétrage avancé de l\'assistance', src: 'complet', href: 'cours-chapitre.html?m=6&c=9' },
        { t: 'ITIL 4 : centre de services, niveaux de service, incidents, problèmes et changements', src: 'complet', href: 'cours-chapitre.html?m=6&c=10' },
        { t: 'Création de formulaires avec Formcreator', src: 'complet', href: 'cours-chapitre.html?m=6&c=11' },
        { t: 'Création d\'entités et plugins complémentaires', src: 'complet', href: 'cours-chapitre.html?m=6&c=12' }
      ] },
    { n: 7,  bloc: 2, titre: 'Les infrastructures réseau',                             theme: 'reseau',   href: 'module.html?n=7',
      chapitres: [
        { t: 'La configuration initiale des périphériques', src: 'complet', href: 'cours-chapitre.html?m=7&c=1' },
        { t: 'La commutation Ethernet', src: 'complet', href: 'cours-chapitre.html?m=7&c=2' },
        { t: 'Le routage', src: 'pdf', href: 'cours-chapitre.html?m=7&c=3' },
        { t: 'Les réseaux sans fil', src: 'complet', href: 'cours-chapitre.html?m=7&c=4' },
        { t: 'Les listes de contrôle d\'accès', src: 'complet', href: 'cours-chapitre.html?m=7&c=5' },
        { t: 'La traduction d\'adresses réseau', src: 'complet', href: 'cours-chapitre.html?m=7&c=6' },
        { t: 'La sauvegarde et la maintenance', src: 'complet', href: 'cours-chapitre.html?m=7&c=7' }
      ] },
    { n: 8,  bloc: 2, titre: 'Les services réseau en environnement Microsoft',         theme: 'windows',  href: 'module.html?n=8',
      chapitres: [
        { t: 'Administration Windows', src: 'complet', href: 'cours-chapitre.html?m=8&c=1' },
        { t: 'Active Directory', src: 'partiel', href: 'cours-chapitre.html?m=8&c=2' },
        { t: 'Les stratégies de groupe', src: 'complet', href: 'cours-chapitre.html?m=8&c=3' },
        { t: 'Le routage', src: 'partiel', href: 'cours-chapitre.html?m=8&c=4' },
        { t: 'Le service DHCP', src: 'complet', href: 'cours-chapitre.html?m=8&c=5' },
        { t: 'Le service DNS', src: 'complet', href: 'cours-chapitre.html?m=8&c=6' }
      ] },
    { n: 9,  bloc: 2, titre: 'Les services réseau en environnement Linux',             theme: 'linux',    href: 'module.html?n=9',
      chapitres: [
        { t: 'Introduction', src: 'complet', href: 'cours-chapitre.html?m=9&c=1' },
        { t: 'Adressage réseau', src: 'complet', href: 'cours-chapitre.html?m=9&c=2' },
        { t: 'Routage et traduction d\'adresses', src: 'complet', href: 'cours-chapitre.html?m=9&c=3' },
        { t: 'Administration à distance', src: 'complet', href: 'cours-chapitre.html?m=9&c=4' },
        { t: 'DNS résolveur', src: 'complet', href: 'cours-chapitre.html?m=9&c=5' },
        { t: 'DHCP', src: 'complet', href: 'cours-chapitre.html?m=9&c=6' },
        { t: 'DNS autoritaire sur zone', src: 'complet', href: 'cours-chapitre.html?m=9&c=7' }
      ] },
    { n: 10, bloc: 2, titre: 'Mise en situation professionnelle : service réseau',      theme: 'msp',      href: 'module.html?n=10',
      chapitres: [
        { t: 'Mise en situation professionnelle sur les services réseau', src: 'vide', href: '' }
      ], msp: true },
    { n: 11, bloc: 3, titre: 'Initiation au scripting Bash',                           theme: 'script',   href: 'module.html?n=11',
      chapitres: [
        { t: 'Analyse', src: 'complet', href: 'cours-chapitre.html?m=11&c=1' },
        { t: 'Ecriture des scripts', src: 'complet', href: 'cours-chapitre.html?m=11&c=2' },
        { t: 'Premières commandes utiles aux scripts', src: 'partiel', href: 'cours-chapitre.html?m=11&c=3' },
        { t: 'Les variables dans les scripts', src: 'complet', href: 'cours-chapitre.html?m=11&c=4' },
        { t: 'Les caractères spéciaux du Shell', src: 'partiel', href: 'cours-chapitre.html?m=11&c=5' },
        { t: 'Exécution conditionnelle', src: 'complet', href: 'cours-chapitre.html?m=11&c=6' },
        { t: 'Les structures de boucle', src: 'partiel', href: 'cours-chapitre.html?m=11&c=7' },
        { t: 'Les fonctions', src: 'partiel', href: 'cours-chapitre.html?m=11&c=8' }
      ] },
    { n: 12, bloc: 3, titre: 'Initiation à PowerShell',                                theme: 'script',   href: 'module.html?n=12',
      chapitres: [
        { t: 'Présentation du langage PowerShell', src: 'partiel', href: 'cours-chapitre.html?m=12&c=1' },
        { t: 'PowerShell / langage-objet', src: 'complet', href: 'cours-chapitre.html?m=12&c=2' },
        { t: 'Manipulation des objets', src: 'complet', href: 'cours-chapitre.html?m=12&c=3' },
        { t: 'Les structures et variables', src: 'partiel', href: 'cours-chapitre.html?m=12&c=4' },
        { t: 'Réalisation d\'un script', src: 'partiel', href: 'cours-chapitre.html?m=12&c=5' },
        { t: 'Pour aller plus loin', src: 'partiel', href: 'cours-chapitre.html?m=12&c=6' }
      ] },
    { n: 13, bloc: 3, titre: 'Virtualisation de serveurs',                             theme: 'virtu',    href: 'module.html?n=13',
      chapitres: [
        { t: 'Présentation', src: 'partiel', href: 'cours-chapitre.html?m=13&c=1' },
        { t: 'Les applications de virtualisation', src: 'partiel', href: 'cours-chapitre.html?m=13&c=2' },
        { t: 'La virtualisation de serveurs', src: 'complet', href: 'cours-chapitre.html?m=13&c=3' },
        { t: 'Découverte d\'Hyper-V', src: 'partiel', href: 'cours-chapitre.html?m=13&c=4' },
        { t: 'Les composants de l\'infrastructure vSphere', src: 'partiel', href: 'cours-chapitre.html?m=13&c=5' },
        { t: 'La gestion du réseau', src: 'partiel', href: 'cours-chapitre.html?m=13&c=6' },
        { t: 'La gestion du stockage', src: 'partiel', href: 'cours-chapitre.html?m=13&c=7' },
        { t: 'La gestion du datacenter', src: 'partiel', href: 'cours-chapitre.html?m=13&c=8' }
      ] },
    { n: 14, bloc: 3, titre: 'Messagerie Cloud',                                       theme: 'cloud',    href: 'module.html?n=14',
      chapitres: [
        { t: 'Les composantes du Cloud et de Microsoft 365', src: 'partiel', href: 'cours-chapitre.html?m=14&c=1' },
        { t: 'Administration de Microsoft 365', src: 'partiel', href: 'cours-chapitre.html?m=14&c=2' },
        { t: 'Sécurité et conformité', src: 'partiel', href: 'cours-chapitre.html?m=14&c=3' },
        { t: 'Services complémentaires', src: 'partiel', href: 'cours-chapitre.html?m=14&c=4' }
      ] },
    { n: 15, bloc: 3, titre: 'Sauvegarde et restauration',                             theme: 'sauve',    href: 'module.html?n=15',
      chapitres: [
        { t: 'Concepts, enjeux et définitions', src: 'partiel', href: 'cours-chapitre.html?m=15&c=1' },
        { t: 'Types de sauvegarde', src: 'partiel', href: 'cours-chapitre.html?m=15&c=2' },
        { t: 'Gestion du stockage', src: 'complet', href: 'cours-chapitre.html?m=15&c=3' },
        { t: 'La redondance de données - RAID', src: 'complet', href: 'cours-chapitre.html?m=15&c=4' }
      ] },
    { n: 16, bloc: 3, titre: 'Réseau et sécurité',                                     theme: 'secu',     href: 'module.html?n=16',
      chapitres: [
        { t: 'Rappels de notions sur le réseau', src: 'complet', href: 'cours-chapitre.html?m=16&c=1' },
        { t: 'Le pare-feu', src: 'complet', href: 'cours-chapitre.html?m=16&c=2' },
        { t: 'Le NAT', src: 'complet', href: 'cours-chapitre.html?m=16&c=3' },
        { t: 'Exposer des services vers l\'extérieur', src: 'partiel', href: 'cours-chapitre.html?m=16&c=4' },
        { t: 'Sécuriser la navigation Internet', src: 'partiel', href: 'cours-chapitre.html?m=16&c=5' },
        { t: 'La gestion des certificats', src: 'complet', href: 'cours-chapitre.html?m=16&c=6' },
        { t: 'Connecter les collaborateurs pour le télétravail', src: 'partiel', href: 'cours-chapitre.html?m=16&c=7' },
        { t: 'Connecter les collaborateurs entre sites', src: 'partiel', href: 'cours-chapitre.html?m=16&c=8' }
      ] },
    { n: 17, bloc: 3, titre: 'Services transverses Microsoft (RDS/WDS)',               theme: 'windows',  href: 'module.html?n=17',
      chapitres: [
        { t: 'Mise en place de l\'infrastructure', src: 'complet', href: 'cours-chapitre.html?m=17&c=1' },
        { t: 'Remote Desktop Services (RDS) - Bureaux distants', src: 'complet', href: 'cours-chapitre.html?m=17&c=2' },
        { t: 'Remote Desktop Services (RDS) - Publication d\'applications', src: 'complet', href: 'cours-chapitre.html?m=17&c=3' },
        { t: 'Déploiement d\'un système d\'exploitation', src: 'complet', href: 'cours-chapitre.html?m=17&c=4' },
        { t: 'Windows Deployment Services (WDS)', src: 'complet', href: 'cours-chapitre.html?m=17&c=5' },
        { t: 'Microsoft Deployment Toolkit (MDT)', src: 'complet', href: 'cours-chapitre.html?m=17&c=6' }
      ] },
    { n: 18, bloc: 1, titre: 'Microsoft 365 – Outils collaboratifs',                   theme: 'm365',     href: 'module.html?n=18',
      chapitres: [
        { t: 'Découverte de Microsoft 365', src: 'complet', href: 'cours-chapitre.html?m=18&c=1' },
        { t: 'Notions de base sur Word', src: 'complet', href: 'cours-chapitre.html?m=18&c=2' },
        { t: 'Notions de base sur Excel', src: 'complet', href: 'cours-chapitre.html?m=18&c=3' },
        { t: 'Exploiter Outlook et savoir le dépanner', src: 'complet', href: 'cours-chapitre.html?m=18&c=4' },
        { t: 'Exploiter Teams, SharePoint et OneDrive dans un contexte collaboratif', src: 'complet', href: 'cours-chapitre.html?m=18&c=5' }
      ] }
  ],

  /* Contenus hors programme : mis de côté, masqués sur le site.
     Passer afficher à true pour les faire réapparaître sous les modules. */
  horsProgramme: { afficher: false, cours: [

    { titre: 'Développement web côté client avec HTML / CSS', chapitres: [
        { t: 'Introduction', src: 'partiel', href: '' },
        { t: 'HTML, sémantique et structure', src: 'partiel', href: '' },
        { t: 'Le contenu multimédia', src: 'complet', href: '' },
        { t: 'Les bases du CSS', src: 'partiel', href: '' },
        { t: 'La navigation', src: 'partiel', href: '' },
        { t: 'Les unités de mesure', src: 'partiel', href: '' },
        { t: 'Le positionnement des éléments', src: 'partiel', href: '' },
        { t: 'La responsivité', src: 'partiel', href: '' },
        { t: 'Les formulaires', src: 'partiel', href: '' },
        { t: 'Framework CSS', src: 'partiel', href: '' },
        { t: 'Préprocesseurs SASS', src: 'partiel', href: '' }
    ] },
    { titre: 'Initiation à la programmation avec Java', chapitres: [
        { t: 'Les langages de programmation', src: 'partiel', href: '' },
        { t: 'La plateforme Java', src: 'partiel', href: '' },
        { t: 'Environnement de développement', src: 'partiel', href: '' },
        { t: 'Les fondamentaux du langage Java', src: 'partiel', href: '' },
        { t: 'Les méthodes et les paramètres', src: 'partiel', href: '' },
        { t: 'Les outils de débogage', src: 'partiel', href: '' },
        { t: 'Les variables complexes', src: 'partiel', href: '' }
    ] },
    { titre: 'Mes Outils', chapitres: [
        { t: 'Mes Outils', src: 'complet', href: '' }
    ] }
  ] },

  /* Ma formation : l'ordre réel dans lequel les cours sont donnés.
     ordre   : numéros des cours dans l'ordre du planning (vide = pas encore renseigné)
     faits   : numéros des cours terminés
     enCours : numéro du cours en cours (null si aucun)
     dates   : { numéro: 'texte libre' }, ex. { 7: 'du 6 au 17 janv.' } */
  formation: {
    ordre: [18, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 9, 17],  /* planning des sessions ; 9 et 17 sans date */
    faits: [],
    enCours: null,
    dates: {},
    /* Verrouillage en lecture : un module s'ouvre le premier jour de sa session (AAAA-MM-JJ).
       Un module absent de cette liste reste verrouillé. Le mode admin (admin.html) ouvre tout. */
    ouvertures: {
      18: '2026-10-12', 1: '2026-10-19', 2: '2026-10-26', 3: '2026-11-09', 4: '2026-11-16',
      5: '2026-11-30', 6: '2026-12-07', 7: '2026-12-21', 8: '2027-01-11', 10: '2027-01-25',
      11: '2027-02-01', 12: '2027-02-08', 13: '2027-02-22', 14: '2027-03-01', 15: '2027-03-08',
      16: '2027-03-15'
    }
  },

  /* Mode admin : empreinte SHA-256 du mot de passe (le mot de passe lui-même n'est jamais stocké). */
  admin: { empreinte: 'f7fb9f9240f95143ee3794d5b0a18f9b9865eb69018e67bd91912a9a5ceb1f65' },

  /* Encart « Ma progression » du menu et 7e compteur */
  progression: { pourcent: 0, dernier: 'Chapitre en cours' },

  /* Tableau de bord : libellé, clé du compteur, couleur, remplissage de la barre (%) */
  tableau: [
    ['Modules',   'modules',   '#E0782F', 0],
    ['Cours',     'chapitres', '#E0782F', 0],
    ['Fiches',    'fiches',    '#5FB356', 0],
    ['QCM',       'qcm',       '#7B55E0', 0],
    ['Commandes', 'commandes', '#1FA89A', 100],
    ['Tutoriels', 'tutoriels', '#C38A12', 0]
  ],

  /* Le Journal TSSR, accueil : un article par catégorie (le premier de journalArticles est repris ci-dessous) */
  journal: [
    { cat: 'Cybersécurité',  color: '#D2533F', bg: 'linear-gradient(135deg,#E0705C,#7E2519)', icon: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', titre: '', source: '', date: '', url: 'journal.html' },
    { cat: 'Linux',          color: '#B08A12', bg: 'linear-gradient(135deg,#F0C64E,#8A6410)', icon: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM7 9l3 3-3 3M13 15h4', titre: '', source: '', date: '', url: 'journal.html' },
    { cat: 'Windows',        color: '#3F7FB5', bg: 'linear-gradient(135deg,#6EA3CF,#264F73)', icon: 'M3 5l8-1v8H3zM13 4l8-1v9h-8zM3 13h8v8l-8-1zM13 13h8v8l-8-1z', titre: '', source: '', date: '', url: 'journal.html' },
    { cat: 'Virtualisation', color: '#7B55E0', bg: 'linear-gradient(135deg,#A88BE6,#4A2F90)', icon: 'M4 4h16v7H4zM4 13h16v7H4zM7 7.5h.01M7 16.5h.01', titre: '', source: '', date: '', url: 'journal.html' }
  ],

  /* Le Journal TSSR : veille sur des sites informatiques reconnus.
     Chaque matin, la tâche GitHub (outils/journal-rss.ps1) régénère assets/data/journal.js
     (window.TSSR_JOURNAL), chargé avant ce fichier. La liste ci-dessous ne sert que si ce fichier manque. */
  journalMaj: (window.TSSR_JOURNAL || {}).maj || '11 décembre 2026',
  journalArticles: (window.TSSR_JOURNAL || {}).articles || [
    { cat: 'Cybersécurité', titre: 'Vulnérabilité critique dans Microsoft .NET, activement exploitée', source: 'CERT-FR', date: '9 déc. 2026', url: 'https://cert.cyber.gouv.fr/alerte/CERTFR-2026-ALE-020',
      resume: 'Alerte de l’ANSSI sur la CVE-2026-142748 : exécution de code à distance sans authentification sur les serveurs IIS / ASP.NET (CVSS 9,8). Correctif du 8 décembre à appliquer sans délai, puis redémarrage.' },
    { cat: 'Cybersécurité', titre: 'Microsoft .NET : l’Anssi alerte sur une faille critique déjà exploitée', source: 'Le Monde Informatique', date: 'déc. 2026', url: 'https://www.lemondeinformatique.fr/cybersecurite-conformite/microsoft-net-l-anssi-alerte-sur-une-faille-critique-deja-exploitee',
      resume: 'Le point de vue de la presse spécialisée sur la même faille : serveurs concernés, exploitation observée et priorités de mise à jour pour les équipes d’exploitation.' },
    { cat: 'Linux', titre: 'Multiples vulnérabilités dans le noyau Linux de Debian LTS', source: 'CERT-FR', date: '4 déc. 2026', url: 'https://www.cert.cyber.gouv.fr/avis/CERTFR-2026-AVI-1679',
      resume: 'Avis de sécurité sur le noyau de Debian 12 (désormais en support long terme) : élévation de privilèges, fuite de données ou déni de service. À corriger avec apt full-upgrade puis redémarrage.' },
    { cat: 'Linux', titre: 'Linux corrige une faille de pare-feu vieille de 20 ans', source: 'ZATAZ', date: 'déc. 2026', url: 'https://www.zataz.com/linux-corrige-une-faille-de-pare-feu-vieille-de-20-ans/',
      resume: 'Une faille de Netfilter permettait de contourner des règles de filtrage IPv6. Debian 13 a reçu le noyau corrigé : l’occasion de vérifier ses mises à jour et ses règles nftables.' },
    { cat: 'Windows', titre: 'Patch Tuesday de décembre 2026 : les mises à jour de Microsoft', source: 'Petri', date: '8 déc. 2026', url: 'https://petri.com/microsoft-december-2026-patch-tuesday-updates/',
      resume: 'Le dernier Patch Tuesday de l’année : KB5135566 pour Windows 11, failles exploitées dans Exchange Server, extension du déploiement des nouveaux certificats Secure Boot. Article en anglais.' },
    { cat: 'Windows', titre: 'Windows 11 : KB5135566 et KB5135564 disponibles', source: 'Windows Report', date: '8 déc. 2026', url: 'https://windowsreport.com/windows-11-kb5135566-and-kb5135564-december-2026-patch-tuesday-updates-are-now-available-to-download/',
      resume: 'Les numéros de build par version de Windows 11 et les correctifs non liés à la sécurité (impression, démarrage avec VBS). Utile pour vérifier un parc avec winver ou Get-ComputerInfo. Article en anglais.' },
    { cat: 'Virtualisation', titre: 'Broadcom restreint l’accès à la base de connaissances VMware', source: 'ESX Virtualization', date: 'déc. 2026', url: 'https://vladan.fr/broadcoms-latest-moves-on-vmware-knowledge-base-access-and-the-rimini-street-lawsuit-continue-a-pattern-of-tightening-control-that-has-frustrated-many-since-the-november-2023-acquisition',
      resume: 'De nombreux articles techniques VMware exigent désormais une connexion au portail de support. Le contexte, et ce que cela change pour les administrateurs. Article en anglais.' },
    { cat: 'Virtualisation', titre: 'Broadcom mise sur VMware pour ramener l’IA dans les datacenters', source: 'Channel Dive', date: 'déc. 2026', url: 'https://www.channeldive.com/news/broadcom-leans-on-vmware-to-pull-ai-workloads-on-premises/877017/',
      resume: 'Après ses résultats trimestriels, Broadcom présente le cloud privé VMware comme une réponse aux charges d’IA sur site. À lire avec en tête la migration de nombreux clients vers Proxmox VE. Article en anglais.' }
  ],
  /* Sources de veille recommandées, par catégorie */
  veille: [
    { cat: 'Cybersécurité', nom: 'CERT-FR', desc: 'Alertes et avis de sécurité de l’ANSSI', url: 'https://cert.cyber.gouv.fr/' },
    { cat: 'Cybersécurité', nom: 'cyber.gouv.fr', desc: 'Guides et recommandations de l’ANSSI', url: 'https://cyber.gouv.fr/' },
    { cat: 'Cybersécurité', nom: 'Catalogue KEV de la CISA', desc: 'Failles exploitées, à corriger en priorité (anglais)', url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog' },
    { cat: 'Linux', nom: 'Debian Security', desc: 'Bulletins DSA et état des correctifs', url: 'https://www.debian.org/security/' },
    { cat: 'Linux', nom: 'LinuxFr.org', desc: 'Actualité du libre, en français', url: 'https://linuxfr.org/' },
    { cat: 'Windows', nom: 'Windows release health', desc: 'Mises à jour et problèmes connus, par Microsoft', url: 'https://learn.microsoft.com/fr-fr/windows/release-health/' },
    { cat: 'Windows', nom: 'IT-Connect', desc: 'Tutoriels et actualité systèmes et réseaux, en français', url: 'https://www.it-connect.fr/' },
    { cat: 'Virtualisation', nom: 'Blog VMware', desc: 'Annonces de l’éditeur (anglais)', url: 'https://blogs.vmware.com/' },
    { cat: 'Virtualisation', nom: 'Proxmox', desc: 'Site de l’éditeur de Proxmox VE', url: 'https://www.proxmox.com/' },
    { cat: 'Généraliste', nom: 'LeMagIT', desc: 'Actualité de l’IT d’entreprise', url: 'https://www.lemagit.fr/' },
    { cat: 'Généraliste', nom: 'Le Monde Informatique', desc: 'Presse IT professionnelle', url: 'https://www.lemondeinformatique.fr/' }
  ],
  /* Commandes essentielles : nom, environnement, description, commande, option, argument */
  commandes: [
    ['ip',         'Linux',      'Adresses des interfaces',    'ip',         '-br',       'address'],
    ['ipconfig',   'CMD',        'Configuration IP détaillée', 'ipconfig',   '/all',      ''],
    ['Get-ADUser', 'PowerShell', 'Interroger un compte AD',    'Get-ADUser', '-Identity', 'jdupont'],
    ['chmod',      'Bash',       'Modifier les permissions',   'chmod',      '-R',        '750 /srv/partage'],
    ['ss',         'Linux',      'Ports en écoute',            'ss',         '-tulpn',    '']
  ],

  /* Derniers contenus. type : Cours | Tutoriel | Fiche ; maj : true si mis à jour ;
     aVenir : true tant que le contenu n'est pas publié */
  recents: [
    { type: 'Tutoriel', titre: 'Migrer /home vers une nouvelle partition sous Debian 13', niveau: 'Avancé', date: 'déc. 2026', href: 'tutoriel.html?t=debian-migration-home' },
    { type: 'Tutoriel', titre: 'Débloquer une VM verrouillée dans VMware Workstation', niveau: 'Intermédiaire', date: 'déc. 2026', href: 'tutoriel.html?t=vmware-verrous-lck' },
    { type: 'Tutoriel', titre: 'Créer une partition DATA avec DiskPart', niveau: 'Intermédiaire', date: 'déc. 2026', href: 'tutoriel.html?t=windows-diskpart' },
    { type: 'Cours',    titre: 'Exploiter Teams, SharePoint et OneDrive dans un contexte collaboratif', niveau: 'Module 18', date: 'déc. 2026', href: 'cours-chapitre.html?m=18&c=5' },
    { type: 'Cours',    titre: 'Microsoft Deployment Toolkit (MDT)', niveau: 'Module 17', date: 'déc. 2026', href: 'cours-chapitre.html?m=17&c=6' },
    { type: 'Fiche',    titre: 'Fiches de révision et glossaire', niveau: 'Synthèses des cours', date: 'déc. 2026', href: 'fiches.html' }
  ],

  /* Tutoriels techniques : une page cours/t-<id>.html chacun (modèle des cours) */
  tutoriels: [
    { id: 'linux-fdisk',            cat: 'Linux',          niveau: 'Intermédiaire', duree: '20 min', titre: 'Partitionner et formater un disque avec fdisk', desc: 'Découper un disque de 40 Gio en trois partitions, puis les formater en ext4 et XFS avec une étiquette chacune.', maj: 'déc. 2026', pdf: '0,9 Mo' },
    { id: 'debian-migration-home',  cat: 'Linux',          niveau: 'Avancé',        duree: '30 min', titre: 'Migrer /home vers une nouvelle partition', desc: 'Copier les profils en mode maintenance, libérer l’ancien /home, monter la nouvelle partition et la rendre permanente dans /etc/fstab.', maj: 'déc. 2026', pdf: '1,1 Mo' },
    { id: 'windows-diskpart',       cat: 'Windows',        niveau: 'Intermédiaire', duree: '15 min', titre: 'Créer une partition DATA avec DiskPart', desc: 'Une partition NTFS de 15 Go sur un disque secondaire, lettre D: et nom DATA, en ligne de commande.', maj: 'déc. 2026', pdf: '0,9 Mo' },
    { id: 'windows-net-user-horaires', cat: 'Windows',     niveau: 'Débutant',      duree: '5 min',  titre: 'Restreindre les horaires de connexion avec net user', desc: 'Limiter un compte local à des plages horaires avec net user /times, vérifier et lever la restriction.', maj: 'déc. 2026', pdf: '0,7 Mo' },
    { id: 'windows-gpo-fond-ecran', cat: 'Windows',        niveau: 'Intermédiaire', duree: '15 min', titre: 'Imposer un fond d’écran aux non-administrateurs', desc: 'Une stratégie de groupe locale ciblée, construite dans la MMC, qui épargne les administrateurs.', maj: 'déc. 2026', pdf: '0,7 Mo' },
    { id: 'vmware-verrous-lck',     cat: 'Virtualisation', niveau: 'Intermédiaire', duree: '10 min', titre: 'Débloquer une VM verrouillée dans VMware Workstation', desc: 'Identifier et isoler les verrous .lck résiduels après un arrêt brutal, sans toucher aux données.', maj: 'déc. 2026', pdf: '0,7 Mo' }
  ],

  /* Pied de page. base : chiffres hérités de l'ancien site (143 visites), ajoutés aux
     compteurs en ligne quand ils sont actifs, affichés seuls sinon. */
  audience: { visites: null, visiteurs: null, telechargements: null, base: { visites: 143 } }
};

/* Compteurs réels, recalculés depuis les listes ci-dessus */
(function (D) {
  var C = D.compteurs, mods = D.cours || [], cours = 0, faits = 0;
  mods.forEach(function (m) { var n = (m.chapitres || []).filter(function (c) { return c.href; }).length; cours += n; if (n) faits++; });
  C.modules = mods.length;
  C.chapitres = cours;
  C.tutoriels = (D.tutoriels || []).length;
  C.qcm = cours;                             /* un quiz par cours */
  C.fiches = cours;                          /* une fiche par cours (synthèse), voir outils/extraire-fiches.ps1 */
  var pct = function (a, b) { return b ? Math.round(a / b * 100) : 0; };
  var bar = { modules: pct(faits, mods.length), chapitres: 100, fiches: 100, qcm: 100, tutoriels: 100 };
  (D.tableau || []).forEach(function (r) { if (r[1] in bar) r[3] = bar[r[1]]; });
  var F = D.formation || {}; D.progression.pourcent = pct((F.faits || []).length, mods.length);
  /* Accueil : le premier article de chaque catégorie */
  (D.journal || []).forEach(function (j) {
    var a = (D.journalArticles || []).filter(function (x) { return x.cat === j.cat; })[0];
    if (a) { j.titre = a.titre; j.source = a.source; j.date = a.date; j.url = 'journal.html#' + encodeURIComponent(j.cat); }
  });
})(window.TSSR);

/* Verrouillage des modules non commencés (affichage uniquement : le site est statique).
   TSSR_VERROU.ferme(n) : vrai si le module n n'est pas encore ouvert et que le mode admin est inactif. */
window.TSSR_VERROU = (function (D) {
  var O = (D.formation || {}).ouvertures || {}, E = (D.admin || {}).empreinte || '';
  var admin = function () { try { return !!E && localStorage.getItem('tssr-admin') === E; } catch (e) { return false; } };
  var jour = function () { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var ferme = function (n) { if (admin()) return false; var d = O[n]; return !d || jour() < d; };
  var libelle = function (n) {
    var d = O[n]; if (!d) return 'Verrouillé · date à venir';
    var p = d.split('-'); return 'Ouvre le ' + p[2] + '/' + p[1] + '/' + p[0];
  };
  return {
    ferme: ferme, libelle: libelle, admin: admin,
    activer: function (mdp) {
      if (!E || !(window.crypto && crypto.subtle)) return Promise.resolve(false);
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(mdp)).then(function (b) {
        var h = Array.prototype.map.call(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, '0'); }).join('');
        if (h !== E) return false;
        try { localStorage.setItem('tssr-admin', E); } catch (e) { return false; }
        return true;
      });
    },
    desactiver: function () { try { localStorage.removeItem('tssr-admin'); } catch (e) {} }
  };
})(window.TSSR);
