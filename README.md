# Site Kera Editions (maquette autonome)

Ce dépôt est un site complet et indépendant, recréé dans l'esprit de kera-editions.com. Il est publié tel quel, depuis la racine du dépôt (Vercel : aucune commande de build, dossier racine).

Les premières versions des outils (atelier 2D, colonnes 3D, premier créateur de murs) sont rangées dans `archives/premieres-versions/`, avec leur propre README.
Seule la partie **Créer son projet** est vraiment interactive.

## Les pages

| Fichier | Page |
|---|---|
| `index.html` | **Accueil** : bandeau défilant, devise, présentation, encart « Créez votre moucharabieh ». |
| `maison-kera.html` | **Maison Kéra** : savoir-faire, engagements, vision, valeurs. |
| `edition.html` | **Edition** : étapes, matières, finitions. |
| `atelier-motifs.html` | **Atelier de motifs** : on y dessine un motif, ou on part de la banque de formes ; on y arrive depuis le claustra (« Dessiner mon propre motif »). |
| `creer-son-projet.html` | **Créer son projet** (le lien du menu, de l'accueil, d'Edition et de Contact) : on part directement d'un claustra, on le place dans sa pièce, puis on l'habille de motifs. |
| `contact.html` | **Contact** : formulaire ; la pièce dessinée y est jointe automatiquement. |

Fichiers partagés :
- `kera.css` : couleurs, typographie, en-tête et pied de page.
- `site.js` : il écrit l'en-tête et le pied de page une seule fois pour toutes les pages, et gère le menu mobile, la newsletter et le bandeau.
- `kera.js` : familles de formes et rendu « argile ».
- `moteur.js` : le calcul des motifs.

## Créer son projet

1. **Construire sa forme** (en haut de page) :
   - **À gauche, la pièce en 3D, en grand.** Elle est posée devant un mur, et la lumière la traverse : son ombre portée se dessine sur le mur.
     - La vue se balance doucement toute seule. Le bouton **Rotation** arrête ou relance ce mouvement.
     - On peut aussi la tourner à la souris ou au doigt, et zoomer.
     - Le curseur **Lumière** déplace le soleil, et donc l'ombre.
     - Il y a un bouton **Plein écran**, et l'onglet **Plan** donne la vue de face.
   - **À droite, les réglages** :
     - **Forme** et **L'essentiel**, avec **Varier** et **Nouvelle pièce**, qui gardent une pièce fabricable.
     - **Dimensions**.
     - **Tous les réglages** et **Fabrication**, repliés.
   - Sous la 3D, un verdict : « Prête à fabriquer », ou « À revoir… ».
   - **Présenter mon projet →** ouvre la page Contact avec la pièce jointe et le message pré-rempli.
   - **Faire un claustra avec ce motif →** ouvre « Claustras dans l'espace » avec un claustra de 240 × 220 cm qui porte ce motif d'un seul tenant.
   - Il y a aussi les liens Fichier 3D (STL), Plan SVG et Copier le lien.
2. **Banque de formes** (en dessous) : les cinq familles, avec quatre exemples chacune.
   - Un clic sur un exemple ou sur « Construire cette forme » charge la forme dans l'atelier et remonte en haut de page, en vue 3D.

La pièce est enregistrée dans l'adresse (`#p=…`) : le lien suffit pour la rouvrir.

## Claustras dans l'espace

On part toujours d'un objet plein, qu'on modèle et qu'on place, puis qu'on remplit de motifs. Deux onglets, entre lesquels on va et vient librement :

1. **Forme et place** (les objets s'y affichent pleins ; leurs motifs sont gardés et réapparaissent à l'onglet Motifs)
   - **Quel objet ?** : claustra, paravent ondulé, garde-corps, tête de lit, fenêtre, hublot, alcôve, arche, colonne, colonne vrillée, banc, totem.
   - **Silhouette** : on peut la changer, ou la dessiner en tirant les points.
   - **Dimensions et teinte**, en centimètres.
   - **Forme et angles** : arrondir les angles, courber, onduler, vriller.
   - **Placement uniquement à la souris** : on glisse l'objet dans la vue. Il s'aimante contre un mur ; si on l'enfonce dans un mur, il s'y encastre et **perce le mur** à sa silhouette. Les boutons ↺ ↻ dans la vue (ou les touches R et Maj+R) le tournent de 15°. La fenêtre et le hublot se posent directement dans le mur du fond.
   - **Votre pièce** (replié).
2. **Motifs**
   - On **clique une zone** du dessin, puis on choisit son remplissage : plein, un motif déjà utilisé sur le claustra, ou un motif de la banque (5 familles, 8 propositions renouvelables).
   - « Couper la zone verticalement / horizontalement » crée de nouvelles zones. Les ronds déplacent les coupes, × les retire.
   - Les zones voisines qui portent le même motif forment un seul dessin continu. Entre deux remplissages différents, un cadre plein les sépare.
   - **Taille du motif (20 à 300 %)** :
     - à 100 %, il couvre sa zone d'un seul tenant ;
     - au-dessus, on resserre sur son centre ;
     - en dessous, il se **répète pour combler la zone**, une copie sur deux en miroir. Un trait qui touche le bord retrouve son reflet, et le dessin reste continu, sans cadre. La matière est soudée d'un demi-millimètre aux raccords pour que le volume reste d'un seul tenant.
   - « Retoucher ce motif » ou « Dessiner mon propre motif dans l'atelier » : l'atelier s'ouvre, et « Utiliser ce motif pour mon claustra » ramène le dessin **dans la zone choisie**.
   - **Ce que fait la zone** (avant le motif) : chaque zone a une fonction, une matière et un motif.
     - **Ombrage** (par défaut) : filtrer, abriter, structurer.
     - **Fraîcheur** : l'eau migre par capillarité et rafraîchit l'air en s'évaporant. La zone passe d'office en terre cuite, seule matière assez poreuse (les autres sont grisées) ; en 3D elle a l'aspect de la terre mouillée, et un picto goutte marque la zone sur la vue de face.
     - **Lumière** : des LED intégrées. L'épaisseur monte à 6 cm au moins, et la vue passe **de nuit** : une zone en porcelaine s'illumine dans la masse (les autres matières seulement sur leurs flancs), et une source placée côté pièce projette le motif en ombres sur les murs.
     - **Matière de la zone** : une matière par zone (la teinte de l'onglet Forme reste celle par défaut). Deux zones de fonction ou de matière différentes sont séparées par un cadre plein : ce sont deux modules.
     - La barre d'état donne la surface de chaque fonction et ce qu'il faut prévoir (arrivée d'eau, alimentation électrique) ; le résumé envoyé à Kera le reprend.
     - **Les quatre matières** (`MATIERES`, en haut du script) : grès, terre cuite, porcelaine, faïence émaillée, avec pour chacune sa couleur, sa porosité, son aspect (mat ou brillant), sa translucidité et un conseil affiché sous les puces. Les choix suivent les ordres de grandeur usuels d'absorption d'eau : terre cuite 8 à 15 %, faïence 10 à 20 % sous émail, grès moins de 3 %, porcelaine moins de 0,5 %.
     - **Valeur provisoire** : `EP_LUM`, l'épaisseur minimale pour loger les LED (6 cm), à confirmer par Kera.
   - Les finitions (largeur du cadre) et les fichiers STL sont repliés. « Présenter ce projet à Kera » est en bas.
     - **Pièces pour le four** : le four de Kera reçoit des pièces de 90 cm de diamètre et 1 m de haut au plus (`FOUR`, cotes crues, retrait compris). « Pièces pour le four (aperçu) » découpe le claustra choisi et montre les pièces écartées, à côté du four à l'échelle, avec leurs encombrements, avant de tout télécharger en un zip (une STL par pièce, les clés ou goujons, et une notice `assemblage.txt`).
       - Pièces plates : la face est découpée en grille avant l'extrusion (chaque morceau reste étanche). La grille retenue est celle qui tient avec le moins de pièces, et les coupes se calent sur les limites de zones. Le long de chaque coupe, une bande pleine de 8 cm porte l'emboîtement (`JONC`, jeu de 1,5 mm par côté). Côte à côte : des mortaises en double queue d'aronde, verrouillées par une clé papillon glissée par l'avant, même sur une forme courbe ou ondulée. D'une rangée à l'autre, comme un Lego : des plots ronds (Ø 2,4 cm, h 2,5 cm) sur le dessus de la pièce du bas entrent dans des trous sous la pièce du haut ; ils font partie des pièces, sans rien à ajouter. Sur une pièce de moins de 3,3 cm d'épaisseur, trop fine pour un plot, les clés papillon servent aussi entre rangées.
       - Colonnes, totems et volumes pleins épais : tranches horizontales, percées au centre pour un goujon de 2 cm.
     - **Retrait de la céramique** : par défaut, le STL est agrandi pour compenser le retrait au séchage et à la cuisson (`RETRAIT`, part de la cote crue) : terre cuite 7,5 % → +8,1 %, faïence 8 % → +8,7 %, grès 11 % → +12,4 %, porcelaine 13 % → +14,9 %. Chaque pièce grandit autour de sa base, sans bouger dans la pièce, et le fichier porte le suffixe `_avec-retrait`. Le coefficient se choisit tout seul selon la matière : l'utilisateur coche seulement « Compenser le retrait de la céramique », ou la décoche pour une maquette dans une autre matière. Pour le four, un claustra qui mêle plusieurs matières, ou plusieurs fonctions (une zone Lumière ou Fraîcheur à côté d'une zone Ombrage), est toujours coupé à la limite entre elles : chaque matière est imprimée et cuite à part, avec son propre coefficient, et le nom de chaque fichier porte sa matière. **Valeurs provisoires**, à caler avec les terres de Kera.

**Les murs de la pièce se percent** : un objet enfoncé dans un mur y découpe sa silhouette exacte s'il est parallèle au mur et non déformé, sinon son contour enveloppant. **Les ajours sont un vrai volume** : la face du claustra est découpée puis extrudée sur toute l'épaisseur, donc les ajours ont des flancs, et les déformations (courbure, ondulation, vrille) s'appliquent au volume. Pendant qu'on tire un curseur, un aperçu rapide s'affiche, et le volume exact le remplace dès qu'on s'arrête (moins d'une seconde, un peu plus pour les formes courbées). Les STL contiennent donc les ajours. Sur les objets arrondis (colonne, totem), les motifs suivent la forme ronde mais restent un rendu visuel.

**Barre d'outils** : vues « Le claustra », « L'espace » et « Plan », Jour / Nuit (☾), Annuler et Rétablir, Partager (copie le lien), Image (PNG de la vue), Présenter.

**Présenter** : la page Contact reçoit tout le projet, avec une image de la vue, un résumé de chaque claustra et le lien qui le rouvre.

Le compte rendu des tests utilisateurs simulés est dans `TESTS-UTILISATEURS.md`. L'ancienne page `archives/premieres-versions/espace.html` renvoie vers cette page.

## À brancher avant la mise en ligne

- **Textes** : ils reprennent la structure et le propos du site actuel, mais sont réécrits. Remplacez-les par vos textes définitifs.
- **Images** : le bandeau et les visuels des pages sont des pièces dessinées par le générateur. Vous pouvez les remplacer par vos photos.
- **Contact** : il n'y a pas de serveur. « Présenter mon projet » ouvre la messagerie de la personne, avec la demande prête à envoyer à contact@kera-editions.com.
- **Newsletter** : elle se contente d'afficher un remerciement.
- **Panier et conditions générales** : les liens sont vides.

## Ouvrir

Double-cliquez sur `index.html`. Il faut une connexion Internet, car les polices, three.js et clipper-lib viennent d'un CDN.
Si le navigateur bloque la 3D en `file://`, lancez `python -m http.server 8000` dans le dossier, puis ouvrez
http://localhost:8000.
