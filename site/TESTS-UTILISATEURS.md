# Tests utilisateurs simulés : « Claustras dans l'espace »

Ces tests ont été joués par Claude dans le navigateur, sur ordinateur (1440 px) et sur téléphone (375 px). Ce sont des parcours simulés à partir de profils types : ils ne remplacent pas des tests avec de vrais clients, mais ils ont révélé les frictions les plus évidentes.

## Les profils

| Profil | Ce qu'il veut faire |
|---|---|
| **Claire**, particulière, peu à l'aise avec les logiciels | Un claustra pour séparer son entrée du salon. Elle veut « quelque chose de joli », sans réglages. |
| **Hugo**, architecte d'intérieur | Deux claustras aux dimensions exactes : un soubassement plein et une frise ajourée. Il doit montrer le projet à son client et le transmettre à Kera. |
| **Samia**, gérante de restaurant, sur son téléphone | Un paravent en arche avec un motif végétal. Elle veut dessiner son propre motif. |

## Ce qui bloquait ou manquait de sens

| # | Constat | Gravité | Correction |
|---|---|---|---|
| 1 | **« Présenter ce projet » n'envoyait qu'un motif à Kera** : Kera recevait « pièce Étoiles 150 × 150 mm », sans le claustra, ses dimensions ni ses zones. | Bloquant | Contact reçoit maintenant **tout le projet** : une image de la vue, un résumé de chaque claustra (dimensions, silhouette, teinte, motifs) et le lien qui rouvre le projet. Le message est déjà rempli. |
| 2 | **L'outil était introuvable** : « Créer son projet » ne parle que de pièces carrées. Rien n'y annonce qu'on peut dessiner un claustra. | Bloquant | Lien « Vous imaginez un claustra ? Dessinez-le à l'échelle de votre pièce → » en tête de « Créer son projet ». Le bouton de l'atelier devient « Faire un claustra avec ce motif → ». |
| 3 | **Deux couches de formes** : le motif était répété en carreaux encadrés, avec une grille de cadres par-dessus le dessin. | Fort | Le motif couvre maintenant toutes ses zones **d'un seul tenant, d'un coin à l'autre**, sans le cadre de la pièce d'atelier. Deux zones voisines du même motif forment un seul dessin continu. Le réglage « Agrandir le motif » remplace la taille de module. |
| 4 | **Le vocabulaire « mur »** : le client vient pour un claustra, et « mur » se confondait avec les murs de la pièce. | Fort | « Claustra » partout. « Mur » ne désigne plus que les murs de la pièce (« contre le mur du fond »). |
| 5 | **Une démo trompeuse** : la page s'ouvrait avec deux objets que le client n'avait pas créés (« Claustra », « Paravent »). Claire : « Je dois les supprimer ? » | Moyen | La page s'ouvre sur un seul « Mon claustra », prêt à être modifié. |
| 6 | **Des mètres avec décimales** (2.4, 0.08) : le client pense en centimètres, et « longueur » ne parle pas pour un claustra. | Moyen | Tout est en centimètres : Largeur 240 cm, Hauteur 220 cm, Épaisseur 8 cm, et de même pour la place dans la pièce et la pièce elle-même. |
| 7 | **Le découpage était abstrait** : des coupes à ajouter à la main avant de voir le moindre exemple. | Moyen | L'étape commence par **« Choisissez une composition »** : 8 vignettes dessinées (soubassement plein, frise, colonnes, cadre, damier…) avec une légende. L'ajustement à la main vient ensuite. |
| 8 | **À l'étape Motifs, l'atelier passait avant la banque** : le gros bouton noir « Dessiner mon propre motif » intimidait Claire, qui voulait juste choisir. | Moyen | La banque vient d'abord. « Dessiner ce motif dans l'atelier » est proposé en second, avec un bouton moins appuyé. Les pinceaux portent le nom du motif (« 1. Étoiles ») au lieu de « Motif 1 ». |
| 9 | **Sur téléphone, la 3D était écrasée** : la barre d'outils prenait 3 lignes (143 px) et ne laissait qu'environ 300 px à la vue. | Moyen | La barre tient sur une ligne (46 px) : icônes seules, et les vues secondaires sont masquées. Le statut défile sur une ligne, et la 3D a gagné de la hauteur. |
| 10 | **Partager était caché** : « Copier le lien » se trouvait dans un bloc replié de l'étape 4. Hugo devait montrer le projet à son client. | Moyen | Boutons **Partager** (copie le lien) et **Image** (télécharge la vue en PNG) dans la barre d'outils. |
| 11 | **« Retirer » sans filet** : un clic supprimait le claustra, et rien n'indiquait qu'on pouvait annuler. | Moyen | Un message « « X » retiré · Annuler » s'affiche pendant 5 secondes. |
| 12 | **Pas de cotes sur le dessin** : Hugo ne voyait pas les dimensions en dessinant. | Faible | Cotes (largeur et hauteur en cm) sur la vue de face, à toutes les étapes. |
| 13 | **Le nom ne semblait pas modifiable** : un titre en gras sans indice. | Faible | Soulignement pointillé, info-bulle « Cliquez pour renommer », texte d'aide quand le champ est vide. |
| 14 | **Un faux bouton « Libre » grisé** parmi les silhouettes. | Faible | Retiré. Un texte d'aide explique qu'on peut dessiner sa forme en tirant les points. |
| 15 | **Le jargon technique au premier plan** (Fichiers, Échelle des STL, Finesse) à l'étape « Installer ». | Faible | Regroupé dans « Fichiers 3D (maquette) », replié. « Votre pièce » est ouvert par défaut. |
| 16 | **Dans l'atelier, on ne savait pas à quoi servirait le dessin** : la pièce carrée de l'atelier ne disait pas qu'elle allait couvrir un claustra de 240 × 220 cm. | Faible | Le bandeau de l'atelier le précise : « Il couvrira ses zones d'un seul tenant (claustra de 240 × 220 cm) ». |

## Après le premier retour : un parcours encore plus simple

Sur demande, le parcours en 4 étapes a été ramené à **2 onglets libres** : « Forme et place », puis « Motifs ».
- On part d'un **objet plein** choisi parmi des vignettes.
- Les motifs se posent **zone par zone, d'un clic** sur le dessin.

Ont été retirés :
- les compositions toutes faites ;
- les « pinceaux » ;
- l'étape « Découpage », remplacée par « couper la zone » ;
- l'étape « Installer », fondue dans « Forme et place » ;
- les déformations détaillées, réduites à 4 réglages : arrondir, courber, onduler, vriller.

Les ajours sont aussi devenus un vrai volume : les flancs sont remplis entre les deux faces.

## Ce qui fonctionnait déjà bien

- Les 4 étapes numérotées et le bouton « Suivant », qui guident sans contraindre.
- L'aller-retour avec l'atelier, qui ramène au bon claustra et à la bonne étape avec le nouveau dessin.
- Le cadrage automatique de la 3D sur le claustra en cours.
- Annuler et Rétablir (Ctrl+Z / Ctrl+Y).

## À surveiller, ou à faire avec de vrais clients

- **Une indication de prix ou de délai** : c'est la première question qu'un client posera. L'outil ne dit rien du coût.
- **Les liens très longs** : un projet complexe donne un lien de plusieurs kilo-octets. Certaines messageries coupent les très longs liens dans un e-mail. Un vrai envoi (formulaire avec serveur) réglerait ce problème.
- **Les formes sculptées** (hélice, colonne vrillée) et la rubrique « Courber, onduler, vriller » restent des outils d'expert. Elles sont repliées, mais à tester avec de vrais clients.
- **Le temps de calcul des formes courbées** : le volume exact d'un claustra courbé, ondulé ou vrillé prend environ 1 s. Un aperçu rapide s'affiche en attendant ; à surveiller sur les ordinateurs modestes.
