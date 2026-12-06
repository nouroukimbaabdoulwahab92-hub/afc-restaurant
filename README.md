# AFC Restaurant, site vitrine

Site vitrine d'AFC Restaurant (Amel's Fried Chicken), Niamey, en face du Centre aéré.
La spécialité, le poulet pané, est mise en avant. Le site présente aussi les autres plats et la carte complète avec les prix en F CFA.

## Contenu

- `index.html` : la page unique du site
- `css/style.css` : le style (thème rouge dominant en fin de fichier)
- `js/main.js` : ouvert ou fermé selon l'heure de Niamey, menu mobile, carte en images
- `images/` : photos au format WebP

Le site est statique : il suffit d'ouvrir `index.html` ou de déposer ces fichiers chez n'importe quel hébergeur.

## Modifier le site

- **Prix et plats :** dans `index.html`, sections « Nos plats » et « La carte complète ».
- **Horaires :** actuellement du lundi au samedi de 10h à 3h et le dimanche de 10h à 1h. Pour les changer : dans `index.html` (description, données structurées, accueil, menu mobile, section « Nous trouver », pied de page) et en haut de `js/main.js` (`HORAIRES`, un réglage par jour).
- **Après chaque modification du style ou du script,** augmenter le numéro `?v=` des liens vers `css/style.css` et `js/main.js` dans `index.html`, pour que les visiteurs voient la nouvelle version.

## À confirmer avec le restaurant

- Le lien Sahel Delivery
- Les droits sur certaines photos, qui viennent d'avis Google
