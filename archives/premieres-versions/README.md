# Kera Editions : créer son projet de moucharabieh

> Archive : ce sont les premières versions des outils. Le site actuel est à la racine du dépôt ; les mentions `site/…` ci-dessous désignent désormais les fichiers de la racine.

Deux pages du site, dans le style de Kera Editions :

- `projet.html`, **« Créer son projet »** : la vitrine. On y parcourt les formes.
- `index.html`, **l'atelier** : on y règle une pièce, puis on télécharge le fichier ou on
  demande un devis.

Fichiers partagés : `moteur.js` (le calcul des motifs), `kera.js` (familles de formes, tirages,
rendu en argile) et `kera.css` (couleurs, typographie, en-tête du site). Gardez tous ces
fichiers ensemble.

## Page « Créer son projet » (`projet.html`)
En-tête et menu du site (avec l'onglet « Créer son projet »), bandeau de pièces en céramique,
puis :

- **Banque de formes** : les cinq familles (Étoiles géométriques, Organique, Vagues, Végétal,
  Mosaïque). Un clic filtre la mosaïque sur une famille.
- **Mosaïque des possibilités** : des pièces tirées au hasard dans chaque famille, rendues en
  argile imprimée (couches striées, ombre portée). « Afficher d'autres possibilités » en ajoute.
- **Éditeur en planche** (au clic sur une pièce) : fond clair, petits textes en machine à écrire
  dans les coins. La pièce choisie est en grand, au milieu d'une bande de variantes proches.
  - Cliquer une variante la choisit et en propose de nouvelles.
  - Les pièces d'avant restent à gauche pour revenir en arrière. Les flèches ← → marchent
    aussi, et Échap ferme l'éditeur.
  - En bas : les réglages de la famille, en curseurs fins.
  - En haut : Varier, Aléatoire et « Affiner dans l'atelier → ».
- Les liens Accueil, Maison Kéra, Edition, Contact et Panier sont à brancher sur le vrai site.

## L'atelier (`index.html`)
À gauche, la pièce : **Face**, en argile, ou **Relief 3D**, qu'on tourne à la souris. Dessous,
un verdict en une phrase, par exemple « Prête à fabriquer », ou bien « À revoir… » avec les
endroits concernés marqués en orange. À droite, de haut en bas :

| Bloc | Contenu |
|---|---|
| **Forme** | Les cinq familles. Les dimensions et la fabrication sont gardées quand on change. |
| **L'essentiel** | 3 ou 4 réglages par famille, avec des noms simples. **Varier** propose une variante proche et **Nouvelle pièce** un autre tirage. Les deux font plusieurs essais et gardent une pièce sans défaut. |
| **Dimensions** | Côté et épaisseur de la pièce, épaisseur de matière. |
| **Tous les réglages** (replié) | Tous les autres réglages de la famille, la rotation et les déformations. |
| **Fabrication** (replié) | Le détail des contrôles, puis la largeur du cadre, les minimums imprimables, et les options pour retirer les parties détachées ou boucher les petits trous. |
| **Téléchargement** | Fichier 3D (STL binaire en mm, posé sur Z = 0), plan SVG à l'échelle (utilisable aussi en découpe laser), « Copier le lien », et « Demander un devis », qui copie le lien de la pièce. |

**Accessibilité** :
- Toutes les commandes s'utilisent au clavier, avec un focus visible.
- Chaque curseur a une étiquette et sa valeur.
- Les boutons de choix indiquent s'ils sont sélectionnés.
- Le verdict et les messages sont lus par les lecteurs d'écran.
- La page se réorganise en une seule colonne sur petit écran.

Le volume 3D n'est calculé que pour la vue Relief et le téléchargement : les réglages restent
fluides. La pièce est enregistrée dans l'adresse de la page (`#p=…`) : le lien suffit pour la
retrouver ou la partager.

## Ouvrir les pages

- **Le plus simple** : double-cliquez sur `projet.html` ou `index.html` (Chrome, Edge ou
  Firefox). Une connexion Internet est nécessaire : three.js, clipper-lib et les polices
  viennent d'un CDN.
- Si votre navigateur bloque la page en `file://`, lancez un petit serveur local dans le
  dossier, puis ouvrez http://localhost:8000/projet.html :

  ```
  python -m http.server 8000
  ```

## Les paramètres

### Motif : méthode de Hankin
On part d'un pavage régulier. Du milieu de chaque arête partent deux rayons inclinés de
l'angle θ. Chaque rayon s'arrête au point où il rencontre celui de l'arête voisine. Les étoiles
et les rosaces naissent de ces rencontres.

- **Pavage de base** : 4.4.4.4 (carrés), 4.8.8 (octogones et carrés, étoiles à 8 branches),
  6.6.6 (hexagones), 3⁶ (triangles), 3.12.12 (dodécagones et triangles, rosaces à 12 branches).
- **Cellules sur la largeur** : densité du motif.
- **Angle de contact θ** : c'est le paramètre le plus expressif. Les petits angles donnent des
  traits courts près des sommets ; les grands angles donnent des étoiles pointues.
  4.8.8 à 67,5° donne l'étoile à 8 branches classique.
- **Décalage sur l'arête** : écarte les deux rayons (positif = traits doubles parallèles,
  négatif = traits qui se croisent en X).
- **Rotation** : tourne le motif dans le carré.

### Motif organique (type de motif « Organique »)
Des brins libres traversent le carré d'un bord à l'autre, comme des courants ou des nervures.
Les brins voisins se croisent et se mêlent. Certains se dédoublent en faisceaux qui s'écartent
puis se rejoignent. Leur épaisseur varie le long de leur course. Chaque brin touche les deux
montants du cadre : jamais d'îlot flottant.

- **Nombre de brins** et **Amplitude** (en fraction de l'espacement : au-delà de 0,5 environ,
  les brins se croisent).
- **Ondulations sur la largeur** : nombre d'ondulations d'un bord à l'autre.
- **Décalage entre brins** : 0 = brins parallèles ; plus haut, ils se croisent en tresse.
- **Désordre** : fréquences et phases propres à chaque brin, plus une seconde harmonique.
- **Brins dédoublés** : proportion de brins accompagnés d'un jumeau qui forme des fuseaux.
- **Variation d'épaisseur** : le brin s'épaissit et s'amincit le long de sa course
  (minimum = largeur des brins).
- **Congés aux croisements** et **Graine**.

### Vagues (type de motif « Vagues »)
De vraies vagues, régulières comme une houle. Chaque ligne a le profil d'une vague de mer
(une trochoïde), avec un creux arrondi et une crête plus ou moins pointue, qui peut se
pencher comme une vague qui déferle. Les lignes sont toutes identiques, ou décalées
régulièrement d'une ligne à l'autre. Chaque ligne touche les deux montants du cadre.

- **Nombre de lignes de vagues** et **Vagues sur la largeur**.
- **Hauteur des vagues** (en fraction de l'espacement entre lignes).
- **Crêtes : rondes → pointues** : 0 = sinusoïde douce ; vers 1 = crête en pointe, comme
  une vague juste avant de se briser.
- **Déferlante** : penche les crêtes vers la droite (+) ou la gauche (−).
- **Décalage entre lignes** : 0 = toutes les vagues l'une au-dessus de l'autre ;
  0,5 = alternées (les lignes forment des yeux quand la hauteur est grande).
- **Houle croissante** : vagues plus hautes en haut (+) ou en bas (−) de la fenêtre.
- **Trains de vagues** : alternance de groupes de grandes et de petites vagues.

Astuce : la **Rotation** donne des vagues verticales (90°) ou en biais ; les coins sont
toujours couverts.

### Végétal (type de motif « Végétal »)
Des tiges poussent depuis la barre du bas, et certaines retombent depuis celle du haut. Elles
s'incurvent, se ramifient et portent des feuilles en amande, alternées, sur de petits
pétioles. Chaque feuille est accrochée à sa tige et chaque tige part du cadre : jamais d'îlot.
Chaque tige principale garde son couloir, pour que les tiges se répartissent sur la largeur.

- **Nombre de tiges**, **Part de tiges qui retombent du haut**, **Longueur des tiges**
  (une tige qui atteint l'autre barre s'y accroche aussi).
- **Courbure des tiges** et **Ramification** (branches, puis petites branches sur les branches).
- **Densité de feuilles**, **Longueur** (mm) et **Largeur** des feuilles, **Angle** des
  feuilles sur la tige.
- **Épaisseur des tiges à la base** (× largeur des brins) et **Effilement** : la tige s'affine
  vers son bout, sans jamais descendre sous la largeur des brins.
- **Congés aux attaches** : raccords arrondis entre tiges, branches et feuilles. Ils sont
  facultatifs : même à 0, le motif ne laisse pas de petits trous (voir plus bas).
- **Graine** : une autre plante.

### Mosaïque (type de motif « Mosaïque »)
La fenêtre est découpée en éclats (rectangles, bandes, trapèzes, triangles et quelques galets
arrondis), séparés par des joints de matière de largeur constante, égale à la **Largeur
des brins**. Les joints forment un seul réseau relié au cadre : il ne peut pas y avoir d'îlot.

- **Taille des éclats** (mm) et **Variété des tailles** (de régulier à très contrasté).
- **Allongement maxi** : au-delà, un éclat est recoupé en travers ; plus il est grand, plus
  il y a de longues bandes.
- **Part de coupes en biais** et **Part de triangles** (coupe d'un coin à l'autre). Les
  grandes coupes restent droites ; les biais et les triangles viennent dans les petits éclats.
- **Arrondi des coins** (mm) et **Part de galets** (éclats arrondis au maximum).
- **Graine** : un autre découpage.
- La rotation et les déformations (bruit, torsion, ondulation, loupe) s'appliquent aussi.

### Déformations (la « réinvention »)
Toutes valent 0 par défaut, ce qui les désactive. Elles déplacent les traits **avant**
l'épaississement : la largeur des brins reste donc constante et la pièce reste imprimable.

- **Torsion radiale** : rotation qui augmente avec la distance au centre (effet tourbillon).
- **Ondulation** : vague sinusoïdale (amplitude en mm, nombre de vagues sur la largeur).
- **Courbure des brins** : transforme chaque trait droit en arc. *En miroir* donne des pétales
  symétriques ; décoché, on obtient des moulinets.
- **Bruit** : déformation organique (amplitude, échelle, graine).
- **Zoom radial** : valeur positive = loupe au centre, valeur négative = centre pincé.

### Fabrication
- **Côté du carré**, **épaisseur Z**, **largeur du cadre** : dimensions de la pièce en mm.
- **Largeur des brins** : épaisseur des traits du motif.
- **Largeur mini imprimable** : en dessous, la matière est marquée en rouge.
- **Diamètre mini des trous** : les trous plus petits sont signalés, car ils se boucheraient à
  l'impression.
- **Supprimer les îlots flottants** : retire automatiquement les morceaux détachés.
- **Boucher les trous trop petits** : remplit ces trous de matière.

## Réglages conseillés pour une buse de 0,4 mm

| Paramètre | Valeur conseillée | Pourquoi |
|---|---|---|
| Largeur mini imprimable | 0,8 mm | 2 périmètres de 0,4 mm |
| Largeur des brins | **1,6 à 2,4 mm** | 4 à 6 périmètres : solide et propre |
| Diamètre mini des trous | 2 mm | en dessous, les trous se ferment souvent |
| Épaisseur Z | 3 à 5 mm | assez rigide pour un carré de 150 mm |
| Cadre | 6 à 10 mm | rigidité et fixation |
| Hauteur de couche (trancheur) | 0,2 mm | |
| Remplissage | 100 % | les brins sont trop fins pour un remplissage partiel |

Imprimez à plat, sans supports. Dans le trancheur, réglez le nombre de périmètres pour que les
brins soient pleins (largeur ÷ 0,45, arrondi au-dessus).
Pour un motif plus grand que le plateau, réduisez le côté ou imprimez plusieurs carrés.

## Deuxième fenêtre : Moucharabieh 3D, les colonnes (`tubes.html`)

On y accède par le lien en haut à gauche, ou en ouvrant directement `tubes.html`.
Dans le même cadre carré, **une seule rangée de colonnes monte de la barre du bas jusqu'à la
barre du haut** et remplit la fenêtre, comme les balustres tournés d'un moucharabieh en bois.
Mais ici, les colonnes ont des formes qu'aucun tour ne sait faire : torsion, changement de
section, torsades à plusieurs brins, serpentement.

La pièce est montrée **dans le sens d'impression** : la fenêtre est debout, la barre du bas est
sur le plateau, les colonnes montent en Z et la barre du haut fait pont au-dessus d'elles.
C'est l'orientation idéale : les colonnes s'impriment comme des tours, sans support.

| Groupe | Paramètres |
|---|---|
| **Rangée** | Nombre de colonnes, largeur (1 = les colonnes se touchent), colonnes plus larges au centre ou aux bords. |
| **Section** | Nombre de côtés **en bas** et **en haut** (0 = cercle) : la colonne se transforme en montant. Étoile (pointes ou pétales), rotation de départ. **Brins** : de 2 à 6 brins qui s'enroulent comme une corde, avec leur épaisseur. Colonnes creuses ou pleines, épaisseur de paroi. |
| **Le long de la hauteur** | Torsion (jusqu'à ±1080°), torsion alternée une colonne sur deux, dégradé de torsion de gauche à droite, renflements ou étranglements (de 0,5 à 10 sur la hauteur, à la façon des balustres), serpentement latéral. **Décalage de phase** : chaque colonne est un peu en avance sur sa voisine, ce qui fait courir des vagues à travers la rangée. |

**Vues** : perspective, **contre-jour** (vue de face avec un panneau lumineux derrière la
fenêtre : c'est l'effet moucharabieh), profil, et rotation automatique.

**Contrôles d'impression** :
- **Surplomb** : les parois qui penchent plus que l'angle maximum (45° par défaut) s'affichent
  **en rouge**. Les causes habituelles sont des renflements serrés et profonds ou un serpentement
  fort.
- **Pont sous la barre du haut** : la barre du haut est imprimée en pont entre les sommets des
  colonnes (et au-dessus du vide des colonnes creuses). On affiche la plus longue portée.
  25 mm passent bien sur la plupart des imprimantes.
- **Ouverture vue de face** : la part de la fenêtre qui laisse passer la lumière.
- **Parois** (colonnes creuses), **dépassement du cadre** sur les côtés, **étanchéité** vérifiée à
  l'export.

**Aléatoire** fait plusieurs essais et garde le modèle qui a le moins de surplombs, des ponts
raisonnables et une ouverture entre 15 et 80 %.

**À savoir pour l'impression** :
- Imprimez la fenêtre **debout**, telle qu'elle apparaît à l'écran. Pour un côté de 150 mm et une
  profondeur de 16 mm, une bordure (brim) de 5 à 8 mm aide la pièce à rester bien en place.
- Chaque colonne (ou chaque brin) est une coque fermée qui entre de 1 mm dans les barres, et les
  brins se chevauchent. PrusaSlicer, Bambu Studio, OrcaSlicer et Cura (option « Unir les volumes
  qui se chevauchent », active par défaut) fusionnent ces volumes automatiquement.
- Colonnes creuses : 2 périmètres suffisent pour des parois de 0,8 à 1,2 mm.
- La résolution « Haute » donne des fichiers lourds (25 à 50 Mo) : gardez « Moyenne » pour
  explorer.

## Troisième fenêtre : claustras dans l'espace (`site/creer-son-projet.html`)

Le créateur de claustras vit dans le site. `espace.html` renvoie vers lui, et les anciens liens s'ouvrent toujours. Le parcours est décrit dans `site/README.md`, et les tests utilisateurs simulés dans `site/TESTS-UTILISATEURS.md`.

Quelques notes de fonctionnement :
- Chaque claustra porte une **liste de motifs** (les paramètres complets de l'atelier, plus un agrandissement) et un **découpage en grille** : coupes `cx` et `cy` en fractions, et une valeur par zone (0 = plein, k = k-ième motif).
- **Motif d'un seul tenant** : le motif couvre la boîte englobante de toutes ses zones. C'est l'intérieur du cadre de la pièce d'atelier, agrandi pour couvrir la boîte, le surplus étant rogné. Puis il est découpé aux zones. Les cadres pleins sont ajoutés entre zones différentes et sur le pourtour.
- **Vrai volume** (`matiere()`, puis `construirePlein()`) :
  - La face est calculée avec Clipper : zones pleines ∪ motifs découpés aux zones ∪ cadres, le tout ∩ la silhouette. Les contours sont simplifiés à 1 mm.
  - La face est ensuite triangulée (earcut, réparation des jonctions en T) et extrudée sur l'épaisseur.
  - Pour une forme déformée, les contours sont densifiés et des points internes sont ajoutés, pour que le volume se courbe proprement. Une triangulation dont l'aire est incomplète est refaite sans ces points.
  - En cas d'échec, le rendu revient à la texture de transparence. Pendant qu'on tire un curseur, c'est aussi ce rendu rapide qui s'affiche, et le volume exact le remplace 450 ms après l'arrêt.
  - Vérifié sur 75 cas : 5 familles, 3 dessins, et les formes à plat, courbée, ondulée, vrillée et ogive courbée, tous étanches.
- L'adresse ne garde que les valeurs différentes des valeurs par défaut, pour rester courte.
- L'aller-retour avec l'atelier passe par l'adresse : `atelier-motifs.html?pour=mur&slot=claustra.motif.zone&taille=…&scene=…#p=…`, puis le retour `creer-son-projet.html?slot=…&p=…#e=…`.
- Présenter : `contact.html#c=` porte le résumé et le lien du projet. L'image de la vue passe par `sessionStorage` (`kera-apercu`).

## Notes techniques

- Pipeline : `genererMotif(params)` donne les polylignes ; `epaissir(polylignes, params)` les
  décale avec Clipper (bouts ronds), les combine avec le cadre et analyse le résultat ;
  `extruder(pièces, params)` triangule les faces (earcut via three.js) et ajoute les flancs.
- Les calculs se font en entiers (1 unité = 1 µm), donc les sommets coïncident exactement.
  Une passe répare les « jonctions en T » qu'earcut laisse parfois.
- Testé : 3 jeux de paramètres exportés, relus octet par octet, étanches, avec un volume égal à
  surface de matière × épaisseur, plus un balayage de 17 motifs aléatoires, tous étanches.
- Colonnes : chaque section est une courbe polaire r(a), lissée entre la forme du bas et celle du
  haut. La paroi intérieure est décalée le long de la normale, ce qui est exact pour les polygones.
  5 variantes testées (simple, torsade 3 brins pleine, morphing triangle → hexagone avec
  serpentement, étranglements en haute résolution, torsade 2 brins), toutes étanches, de 160 000
  à 625 000 triangles, calculées en 0,1 à 0,2 s.
- Motif organique : chaque brin est une somme de deux sinus, découpée en tronçons de largeur
  constante qui se recouvrent par leurs bouts arrondis. Une fermeture morphologique en une passe
  (brins élargis du rayon du congé, union, puis rétrécissement du même rayon) lisse les marches
  de largeur et arrondit les croisements. Les miettes de moins de 0,01 mm², artefacts des
  booléens, sont ignorées. Tous les tirages testés sont étanches et sans îlot.
- Vagues : chaque ligne est une trochoïde, x = (θ − r·sin θ)/k et y = A·cos θ, où r règle la
  pointe des crêtes. Puis un cisaillement x += d·y penche les crêtes (déferlante). Quand le
  motif est tourné, des lignes supplémentaires couvrent les coins. 21 tirages testés : tous
  étanches, aucun îlot ; 0,1 s en général, jusqu'à 4 s avec 20 lignes et 9 vagues ou plus.
- Végétal : croissance pas à pas (courbure lente + ondulation, repoussée par les montants,
  attirée vers son couloir pour les tiges principales), ramification sur deux niveaux. Les
  tiges sont des traits de largeur décroissante ; les feuilles sont des contours pleins,
  ajoutés tels quels avant la fermeture morphologique des congés.
- Végétal sans petits trous : pétiole et limbe forment un seul contour, dont le bord tourné
  vers la tige s'en écarte sans jamais revenir (pas de poche à l'aisselle). Chaque feuille est
  posée seulement si elle reste à « ⌀ trou mini » des autres feuilles et des autres tiges,
  et ne revient pas toucher sa propre tige. Une grille d'encombrement (disques le long de
  chaque tige et de chaque feuille) fait ce test. Sinon on essaie, dans l'ordre : un autre
  angle, l'autre côté de la tige, un glissement le long de la tige, une feuille plus petite ;
  et on abandonne la feuille si rien ne passe. Les rares trous restants (croisements de
  tiges) sont bouchés automatiquement. Avant : 64 petits trous sur 6 tirages avec un congé
  nul ; après : aucun trou signalé, à 150 et 400 mm, tous étanches, aucun îlot. Il y a un
  peu moins de feuilles qu'avant (environ 35 contre 49 à 150 mm). En 400 mm, le calcul
  prend 3 à 9 s.
- Mosaïque : découpe récursive de polygones convexes par des droites, perpendiculairement
  à leur longueur, en évitant les lamelles. Ici ce sont les ajours qui sont calculés : chaque
  éclat est rétréci d'un demi-joint (coins vifs), découpé à la fenêtre, puis arrondi (rétréci
  puis regonflé du rayon, limité au cercle inscrit). Un éclat qui ne peut pas contenir un trou
  de « ⌀ mini » reste plein. 36 tirages testés (rotations, déformations, extrêmes, 400 mm) :
  tous étanches, aucun îlot, aucun petit trou, aucune zone fine, moins de 0,9 s.
- Formes dans l'espace : le pavé est un contour en plan (superellipse rééchantillonnée à pas
  constant) répété sur la hauteur. Les faces du dessus et du dessous sont faites de barreaux qui
  traversent l'épaisseur, pour suivre toutes les déformations. Les cintrages font suivre au pavé
  une ligne moyenne en 3D, dont le milieu reste fixe. Contrôles : un pavé tordu garde son
  volume ; un pavé cintré à 90° garde exactement son volume ; un demi-cercle a bien la largeur
  2R attendue. Les 8 modèles sont étanches en résolution moyenne et haute.
- Temps de calcul (ajours 2D) : 0,1 à 0,8 s pour un motif courant, jusqu'à environ 2 s pour un
  motif très dense et très déformé. L'aperçu rapide reste instantané pendant le déplacement des
  curseurs.
