# TSSR.lab

**Un site de révision complet, gratuit et sans publicité pour le titre professionnel _Technicien supérieur systèmes et réseaux_ (TSSR).**

🔗 **Accéder au site : https://guibsfred.github.io/TSSR_Cours/**

---

## Pourquoi ce projet ?

Je prépare le titre professionnel TSSR. En révisant, j'ai vite eu le même problème que beaucoup d'apprenants : des notes éparpillées, des supports de formats différents, des commandes notées un peu partout, et aucun endroit unique pour **réviser efficacement**, se **tester** et **retrouver une information en quelques secondes**.

J'ai donc construit l'outil que j'aurais aimé avoir : un site qui rassemble tout le programme du titre, rédigé de façon claire et homogène, avec de quoi s'entraîner. Je le partage librement pour qu'il serve à d'autres apprenants, à des techniciens en poste qui veulent revoir une notion, ou à toute personne curieuse du métier.

C'est aussi un projet personnel qui me permet de mettre en pratique ce que j'apprends : organisation de contenus techniques, développement web, automatisation avec PowerShell, intégration continue avec GitHub Actions.

## Ce que contient le site

| Rubrique | Contenu |
|---|---|
| 📘 **Cours** | Plus de 110 cours répartis en 18 modules et 3 blocs de compétences : réseaux, Windows et Linux, Active Directory, services réseau, ITIL et GLPI, scripting Bash et PowerShell, virtualisation, cloud et Microsoft 365, sauvegarde, sécurité. Chaque cours a son sommaire, ses schémas, ses encadrés « à retenir » et un quiz final. |
| 🛠️ **Tutoriels techniques** | Des procédures pas à pas, téléchargeables en PDF. |
| ✅ **QCM interactifs** | Plus de 1 200 questions : par cours, par module ou en examen blanc, avec le suivi de vos erreurs. |
| 📝 **Fiches de révision** | L'essentiel de chaque cours sur une fiche imprimable. |
| 📖 **Dictionnaire** | Plus de 400 termes du métier, par ordre alphabétique ou par domaine (réseau, Windows, Linux, ITIL, GLPI, sécurité…), reliés aux cours qui les expliquent. |
| ⌨️ **Commandes** | Une base de commandes Bash, PowerShell, cmd et Cisco IOS, avec leurs options et des exemples. |
| 🧮 **Outils & aide-mémoire** | Calculateur IPv4 et VLSM, convertisseurs, tableaux de référence (ports, CIDR, droits Linux, codes HTTP). |
| 📰 **Le Journal TSSR** | Une veille technique mise à jour automatiquement chaque jour. |

Et aussi :

- **votre progression** : cours terminés, scores aux quiz, reprise de la lecture là où vous l'aviez laissée (enregistrée uniquement dans votre navigateur) ;
- **mode hors connexion** : le site s'installe comme une application et se consulte sans Internet ;
- **thème clair ou sombre**, et un affichage adapté à l'ordinateur, à la tablette et au téléphone.

## Comment c'est construit

- **HTML, CSS et JavaScript**, sans framework ni dépendance : le site est léger, rapide et facile à maintenir.
- **Aucun compte, aucune publicité, aucun cookie de suivi.** Le compteur de visites est anonyme : il ne transmet que des totaux.
- **Des scripts PowerShell 7** (dossier `outils/`) génèrent automatiquement les QCM, les fiches et le dictionnaire à partir des cours, et vérifient la qualité du site.
- **GitHub Actions** contrôle chaque mise à jour (liens cassés, cohérence des quiz) et alimente le Journal chaque jour.
- **GitHub Pages** héberge le site.

```
├── index.html          accueil (une page .html par rubrique)
├── cours/              un fichier par cours
├── tutoriels/          les tutoriels en PDF
├── telechargements/    aide-mémoire et outils hors ligne
├── assets/             styles, scripts et données (assets/data)
├── outils/             scripts de génération et de contrôle (PowerShell 7)
└── .github/workflows/  contrôle qualité et mise à jour du Journal
```

## Le site évolue

Le contenu est relu et enrichi régulièrement. Les prochaines étapes : la refonte complète du module ITIL et GLPI (déjà commencée), une page dédiée à la préparation de l'examen, et des exercices pratiques sur un vrai terminal Linux directement dans le navigateur.

## Une erreur, une idée ?

Une coquille, une notion mal expliquée, une commande qui a changé ? Les retours sont les bienvenus : ouvrez une **issue** sur ce dépôt.

## À savoir

- Il s'agit d'un **projet personnel et indépendant**. Il n'est affilié à aucun organisme de formation ni au ministère du Travail, et ne remplace pas une formation certifiante.
- Les contenus sont rédigés pour la révision, à partir du référentiel du titre professionnel TSSR. Ils peuvent contenir des erreurs : en cas de doute, la documentation officielle des éditeurs fait foi.
- Les noms de produits cités (Microsoft, Windows, Cisco, ITIL®, GLPI…) appartiennent à leurs propriétaires respectifs. ITIL® est une marque déposée de PeopleCert.

---

*Bonnes révisions, et bon courage pour le titre ! 🎓*
