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

Décembre 2026 : le site passe du papier à la nuit, sur le modèle des sites immersifs d’Active Theory (voir `RAPPORT.md`). La table à dessin, la nuit : le tracé devient lumière. La signature, le ton, les couleurs et les typographies ne changent pas ; ils changent de rôle.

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

## Typographie

- **Anybody** (axe de largeur variable) pour les titres : serrée pour l’affirmation, large et en italique bleue pour le « feeling ». À l’arrivée, les lignes du titre s’élargissent depuis la largeur 50 ; au défilement rapide, elles respirent avec la vitesse.
- **Geist** pour le texte courant.
- **Geist Mono** pour les rares repères : la ligne du métier, les catégories, les numéros de projets.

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
- Un clic envoie une onde à travers les points (avec un petit claquement si le son est activé). Sur téléphone, toucher fait de même.
- Sur les images de projets (ordinateur) : léger zoom, ondulation et séparation des couleurs autour du pointeur ; les images se courbent un peu avec la vitesse du défilement.
- Une règle graduée au bord droit montre où l’on est dans la page ; dans Travaux, le rail des projets prend sa place.
- Un trait lumineux en bas de l’accueil invite à descendre, sans mot.
- Les sons sont coupés par défaut.

## Performance

- Le texte est lisible avant la 3D : HTML, CSS et polices d’abord, le monde WebGL se charge ensuite.
- L’intro dure 2,6 s au plus (1,4 s quand on revient), même si la 3D n’est pas prête.
- Rien n’est téléchargé pour la 3D : tout est calculé à partir des tracés du logo.
- Le halo ne tourne que sur ordinateur, dans des tampons 8 bits (les tampons 16 bits divisaient la fluidité par quatre sur une puce Intel intégrée).
- Si la machine peine, le site réduit seul la résolution puis le nombre de points. Il attend la fin de l’arrivée, ignore les images figées par la compilation des shaders, et ne baisse qu’après deux mesures lentes de suite.
- Le rendu s’arrête quand une fiche projet couvre la page.
- Respect de `prefers-reduced-motion` : pas d’intro, pas de mouvement des points, pas d’effets au défilement.
