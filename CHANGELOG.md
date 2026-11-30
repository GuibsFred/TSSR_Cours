# Historique des versions

## V206.0 — maintenance

- Réactivation du script météo déjà présent en V205.
- Remplacement de l'affichage local « Visites » par un compteur partagé « Visiteurs » (navigateurs distincts) via deux nouvelles fonctions Supabase. Activation SQL requise ; aucun historique local n'est converti en faux visiteurs. Aucun compteur existant n'est effacé.
- Archivage séparé de la vieille copie du site sous `data/`, de fichiers identiques sous `fiches/assets/` et d'anciennes notes de mise à jour.
- Conservation des ressources différentes, des styles et scripts actifs, du contenu, des jeux, des workflows et des réglages.
- Mise à jour du README et ajout de `.gitignore`.

La migration ne modifie pas les tables existantes. Le compteur ne constitue pas une mesure certifiée des personnes physiques et ne comporte pas de protection anti-bot avancée.
