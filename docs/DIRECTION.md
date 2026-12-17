# Direction artistique

## Signature

- Le nom en entier, **Karfalla Diaby**, accompagné d’un seul signe : le monogramme KD. Le K est une équerre bleue, le D un rapporteur blanc ; ensemble ils forment un quart de rapporteur entaillé.
- Studio : **KD Design**, Conakry.
- Le logo se décline partout de la même façon : petit dans l’en-tête et l’onglet, en très grand dans le pied de page.

## Ton

Rigoureux et chaleureux à la fois : la précision du dessin technique, avec du rythme et de la culture. Phrases courtes, au présent, sans jargon. Pas de superlatifs.

## Peu de mots

Le visiteur vit le site, il ne le lit pas. Ce qui se comprend en regardant ou en bougeant n’est pas écrit : pas de légendes, pas de consignes, pas de panneaux de chiffres. Restent le nom, l’accroche, une phrase sur le métier, le nom du projet en face, des catégories en un mot, et la question du contact. Le détail d’un projet est dans sa fiche, pour qui l’ouvre : les images d’abord, le texte ensuite.

## Nuit d’atelier

Décembre 2026 : le site passe du papier à la nuit, sur le modèle des sites immersifs d’Active Theory (voir `RAPPORT.md`). La table à dessin, la nuit : le tracé devient lumière. La signature, le ton et les couleurs ne changent pas ; ils changent de rôle. La typographie et le son ont été refaits ensuite, sur le modèle d’Unseen Studio (voir `RAPPORT.md`, partie 12).

## Couleurs

| Rôle | Valeur |
| --- | --- |
| Nuit (le fond, la feuille) | `#0b0b0c` |
| Papier (le texte, le D en lumière) | `#efede8` |
| Papier secondaire (texte courant) | `#c4c1ba` |
| Bleu KD (la lumière, le K, les liens) | `#5271ff` |
| Sienne (le papier millimétré, la chaleur) | `rgb(200, 106, 60)` |
| Encre (texte sur fond papier) | `#131313` |

Les contrastes sur la nuit dépassent 4,5:1, le bleu compris (4,8:1).

## Typographie : l’équerre et le feeling

Trois voix, chacune avec un seul rôle. Toutes sont libres pour un usage commercial (licence SIL OFL) et servies depuis le site lui-même (152 Ko en tout).

| Voix | Police | Rôle | Réglages |
| --- | --- | --- | --- |
| L’équerre | **Mona Sans** (variable, graisse et largeur) | Toute la structure : titres, texte, navigation | Titres en Light 300, largeur 110 à 112, interlettrage −0,04 à −0,045 em ; texte en Regular 400, largeur normale |
| Le feeling | **Imbue** (Didot étroit, taille optique 100) | Seulement les mots qui portent l’émotion, en bleu KD : « feeling. », « du premier trait jusqu’au dernier écran. », « Parlons-en. » | Light 300, droit (jamais d’italique), 1,1 à 1,16 fois la taille autour |
| La mesure | **Fragment Mono** | Les repères : métier, numéros, catégories, navigation | Regular 400, capitales, interlettrage 0,06 à 0,08 em, 11 à 11,5 px |

Règles :
- **La hiérarchie vient de la taille, pas de la graisse.** Pas de gras dans les titres ; Mona Sans Light en grand, Regular en petit.
- **Une seule touche de Didot par écran.** Elle ne sert jamais à décorer : elle dit le « feeling », face à l’équerre.
- **Pas d’italique, pas de faux gras** (`font-synthesis: none`). L’italique calligraphique ferait « manuscrit » ; l’accent Didot reste droit.
- Au défilement rapide, les lignes du titre d’accueil s’élargissent ou se resserrent un peu avec la vitesse (largeur 96 à 124 autour de 110) ; à l’arrivée, elles partent de la largeur 75.
- Sur téléphone, le titre d’accueil reste en largeur normale et chaque ligne tient sur une ligne.

Pourquoi ces polices : la référence (Unseen Studio) associe une grotesque neutre (Neue Montreal) à un Didot (Saol Display). Les deux sont payantes. Mona Sans en largeur un peu étendue donne la même élégance architecturale ; Imbue, un Didot étroit et droit, est rare sur le web et ne fait ni « manuscrit » ni « site généré » (contrairement au duo Inter + Instrument Serif en italique).

## Le monde

Un seul monde derrière toute la page, en points de lumière (80 000 sur ordinateur, 24 000 sur téléphone). Chaque section lui dit quel état montrer :

| Section | État | Ce qu’on voit |
| --- | --- | --- |
| Accueil | 0 | Le monogramme : le K en points bleus, le D en points blancs, l’épure de construction qui s’allume (arc, graduations, diagonale à 45°, cotes). |
| À propos | 1 | Les points se dispersent en un tourbillon de poussière de graphite. |
| Travaux | 2 | La colonne graduée (voir plus bas). |
| Interfaces, Bientôt | 3 | Un rapporteur géant, gradué degré par degré, qui tourne un peu au défilement. |
| Contact | 4 | Le monogramme se reforme avec son épure. |

Entre deux états, chaque point voyage avec un léger décalage et tourbillonne en route.

## La colonne graduée (Travaux)

Inspirée de la colonne vertébrale autour de laquelle Active Theory range ses projets, avec un instrument de la table à dessin à la place des vertèbres.

- **La colonne** : dix rapporteurs circulaires (360°, gradués tous les 5°, un trait long tous les 30°) empilés comme des vertèbres sur un axe de lumière bleue, comme l’aiguille d’un compas. Une double hélice bleue et papier coule à travers eux. Des poussières montent autour. Elle repose sur le papier millimétré.
- **Les cartes** : une carte par projet, en paysage (16:9), suspendue à son rapporteur par deux haubans de lumière, à 36° de la précédente. Dix projets, un tour complet. Les cartes sont serrées autour de l’axe et se chevauchent un peu, comme dans la référence.
- **Le parcours** : le défilement fait descendre la caméra le long de la colonne en tournant autour. Elle s’arrête sur chaque projet, puis passe vite au suivant. La carte en face se tourne vers le visiteur ; les autres restent face à l’extérieur, plus petites et plus sombres.
- **Le rapporteur en face se mesure** : ses graduations s’allument en bleu une à une à l’arrivée de chaque projet.
- **Le classement** : cinq mots en haut à gauche (Tout, Identités, Interfaces, Campagnes, Logos). Les projets hors catégorie s’éteignent et la colonne file au premier qui correspond.
- **Le rail** à droite : une graduation par projet, la plus longue en bleu pour celui en face. Son nom n’apparaît qu’au survol, et son rapporteur s’allume.
- **En bas à gauche**, seulement le numéro et le nom du projet en face. Cliquer le nom ou la carte ouvre la fiche.
- **La couleur** : le fond prend doucement la couleur de l’identité du projet en face.
- Sans WebGL, la couverture du projet en face s’affiche au centre.

## Les cartes : des plaques d’acrylique

Le monogramme est fait d’instruments en acrylique ; les projets sont présentés sur la même matière. Chaque carte (et chaque image de la section Interfaces) est une plaque d’acrylique :

- **Coins arrondis** (5 % de la hauteur sur la colonne, 14 px dans la page).
- **Un biseau** qui prend la lumière du côté haut gauche, comme la fenêtre de l’atelier, et s’assombrit de l’autre côté. Sous le biseau, l’image grossit un peu, comme à travers une épaisseur.
- **Un reflet** doux qui glisse sur la plaque quand la colonne tourne (ou suit le pointeur dans la page).
- **Une irisation discrète** sur le bord, du bleu KD au sienne.
- **Une épaisseur** : le dos de la plaque, teinté de la couleur du projet, se voit quand une carte est de profil.

### Format des visuels de cartes

| | |
| --- | --- |
| Format | 16:9, paysage |
| Taille | 1600 × 900 px (une diapositive de brand book) |
| Fichier | WebP ou JPG, 200 Ko au plus |
| Marges | Rien d’important à moins de 60 px des bords (coins arrondis et biseau) |
| Fond | Plein, sans transparence ; un fond très blanc éblouit dans la nuit, la couleur de l’identité tient mieux |
| Texte | Inutile : le nom du projet est affiché par le site |

Dans `projects.ts`, le champ `card` reçoit ce visuel. Sans lui, la carte montre la couverture : recadrée en 16:9 quand elle en est proche (Veru, Andy, ZaLaMa, Souffle Vital, Diamila Market), entière sur la couleur du projet sinon (BEM Conakry, Dinimba Donnuts, AHMANA, 58Prod, Empire Events).

## Les particules

- **Les points qui dessinent** (le monogramme, les rapporteurs, l’hélice, l’axe) restent fins et réguliers : c’est le tracé.
- **Les points libres** (la poussière, les poussières autour de la colonne et du monogramme) vont du grain à la perle : la plupart petits, un sur cinq moyen, un sur vingt gros.
- **Les plus gros sont des perles de verre** : éclairées du haut à gauche comme tout l’atelier, avec un reflet net et un bord lumineux, aux trois couleurs de la maison (sienne, papier, bleu KD).
- Une perle qui frôle l’objectif s’efface avant de devenir floue, et aucun point ne dépasse 26 px à l’écran (20 sur téléphone) : c’était ce qui coûtait le plus à la carte graphique.
- Derrière la phrase d’« À propos », une ombre douce laisse passer la poussière sans qu’elle traverse le texte.

## La caméra

- **Des trajectoires courbes** : d’un état à l’autre, la caméra ne va pas en ligne droite, son chemin se courbe au milieu du mouvement, comme un plan à la grue (plongée vers la gauche dans la poussière, tour vers le haut de la colonne, recul vers le rapporteur, retour par la droite vers le monogramme).
- **Des ressorts amortis** : la caméra et son point de visée suivent l’histoire sur des ressorts. Elle accélère et freine sans à-coup, au même rythme quelle que soit la machine.
- **Le roulis** : elle s’incline dans les virages, comme un drone.
- **La focale** s’ouvre un peu quand on fait défiler vite, et se referme au repos.
- **La souris** fait tourner légèrement la caméra autour de ce qu’elle regarde ; au repos, elle respire.
- Sur la colonne, elle descend en tournant autour de l’axe et marque un temps sur chaque projet.
- Avec `prefers-reduced-motion`, la caméra va droit, sans ressort, sans roulis ni focale variable.

## Deux instruments, deux gestes

- **Le balayage du rapporteur** : une aiguille tourne d’un quart de tour depuis l’angle bas gauche. Il révèle les cartes et les images de projets (en WebGL sur ordinateur, en CSS ailleurs) et efface l’intro.
- **La diagonale de l’équerre** : l’hypoténuse traverse l’écran depuis l’angle bas gauche. Elle ouvre les fiches projet.

## Interaction

- La souris peint une traînée sur la carte graphique, qui pousse et allume les points. Un champ léger les écarte autour du pointeur. Ils reviennent toujours à leur place. Rien ne l’explique : on le découvre en bougeant.
- Un clic envoie une onde à travers les points (avec une note de verre si le son est activé). Sur téléphone, toucher fait de même.
- Sur les images de projets (ordinateur) : léger zoom, ondulation et séparation des couleurs autour du pointeur ; les images se courbent un peu avec la vitesse du défilement.
- Une règle graduée au bord droit montre où l’on est dans la page ; dans Travaux, le rail des projets prend sa place.
- Un trait lumineux en bas de l’accueil invite à descendre, sans mot.
- Les sons sont coupés par défaut.

## Le son : la nuit d’atelier

Tout est synthétisé dans le navigateur (Web Audio) : 0 Ko à télécharger. La référence charge un fichier de 950 Ko, soit environ 14 s sur une connexion à 0,55 Mbit/s.

**L’entrée.** À la première visite de la session, le dessin du monogramme demande comment entrer : « Entrer » (avec le son) ou « Sans le son ». Un défilement ou une touche fait entrer sans rien changer : personne n’est bloqué. Le choix est retenu sur l’appareil ; le bouton « Son » de l’en-tête le change à tout moment. Ce bouton est un oscilloscope : une ligne plate quand le son est coupé, la trace de ce qu’on entend quand il est actif.

**Quatre couches, mixées comme un film :**

| Couche | Ce qu’on entend | Niveau mesuré |
| --- | --- | --- |
| La nappe | Un accord lent en ré qui respire (cinq voix, filtre qui dérive). Chaque état du monde a son accord : ré maj9 à l’accueil, si m11 dans la poussière, sol maj9 plus grave dans la colonne (« une autre pièce »), mi m9 ouvert sur le rapporteur, ré maj9 résolu au contact. De temps en temps, une note de verre tirée de l’accord. | Crête −13 dB, moyenne −21 dB |
| Le vent | Ce que fait le mouvement. Du bruit brun (la couleur du vrai vent) passé dans des résonances qui bougent, avec des rafales lentes et un léger sifflement. Il monte vite avec la vitesse du défilement et retombe lentement, comme de l’air qu’on a poussé ; il souffle du côté où l’on va. Il est 2,5 fois plus présent autour de la colonne, où les cartes tournent. | Colonne : moyenne −35 dB en défilement lent, −31 dB moyen, −28 dB rapide (crêtes de rafale à −14 dB) ; à l’accueil, −34 dB même rapide |
| Le toucher | Le pointeur qui traverse les particules : un souffle qui suit sa vitesse et sa position, et des grains de verre quand il va vite. | Crête −25 dB |
| Les instruments | Voir ci-dessous. | −21 à −34 dB |

**Les gestes et leurs sons :**

| Geste | Son |
| --- | --- |
| Survoler un lien ou un bouton | Une graduation qui passe et la note du lien. Les quatre liens du menu jouent un arpège de ré (ré, fa♯, la, ré) ; les catégories et le rail des projets ont aussi leurs notes. Sans note propre, la note suit la place à l’écran (grave à gauche, aigu à droite). Quand on quitte le lien, la même graduation, plus douce. |
| Cliquer | Une tape sur l’acrylique, puis la note du lien et sa quinte : une confirmation. |
| Défiler dans la colonne | Le vent, un cliquet de cadran tous les quarts de projet (plus aigu quand ça tourne vite). Chaque carte qui passe devant la caméra fait un souffle qui traverse la stéréo dans le sens de la rotation, avec l’effet Doppler (le son monte quand elle arrive, descend quand elle part), puis la colonne joue la note du projet : de l’aigu en haut au grave en bas. |
| Choisir une catégorie | Le cadran cliquette sur quatre crans, puis une note. |
| Toucher le dessin (clic dans le vide) | Une tape grave, une note qui résonne et un souffle, en même temps que l’onde dans les points. |
| Ouvrir, fermer une fiche | Une feuille qui glisse sur un ré grave et un souffle ; la nappe et le vent s’assourdissent tant que la fiche est ouverte. |
| Menu sur téléphone | Le même glissement, plus léger. |
| Activer, couper le son | Trois notes qui montent (et un souffle), trois notes qui descendent. |

Règles :
- Tout est accordé sur la même gamme (ré majeur pentatonique) : rien ne détonne.
- Chaque son est placé dans l’espace stéréo là où il se produit à l’écran.
- Pas de sons de survol ni de souffle du pointeur sur écran tactile ; le vent du défilement, lui, marche partout. Silence quand l’onglet est caché.
- Un limiteur protège les oreilles ; les sons répétés sont espacés (40 ms au moins pour le survol, 26 ms pour le cadran).
- Pour donner une note à un nouvel élément : `data-note="0"` à `"9"` (position dans la gamme). Pour couper son clic : `data-click="off"` ; pour le couper entièrement : `data-sound="off"`.

## Performance

- Le texte est lisible avant la 3D : HTML, CSS et polices d’abord, le monde WebGL se charge ensuite.
- L’intro dure 2,6 s au plus (1,4 s quand on revient), même si la 3D n’est pas prête.
- Rien n’est téléchargé pour la 3D : tout est calculé à partir des tracés du logo.
- Le halo ne tourne que sur ordinateur, dans des tampons 8 bits (les tampons 16 bits divisaient la fluidité par quatre sur une puce Intel intégrée).
- Si la machine peine, le site réduit seul la résolution puis le nombre de points. Il attend la fin de l’arrivée, ignore les images figées par la compilation des shaders, et ne baisse qu’après deux mesures lentes de suite.
- Le rendu s’arrête quand une fiche projet couvre la page.
- Respect de `prefers-reduced-motion` : pas d’intro, pas de mouvement des points, pas d’effets au défilement.
