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
| Accueil | 0 | Le portrait de Karfalla (voir plus bas). Sans la photo, le monogramme : le K en points bleus, le D en points blancs. |
| À propos | 1 | Les points se dispersent en un tourbillon de poussière de graphite. |
| Travaux | 2 | La colonne graduée (voir plus bas). |
| Interfaces, Bientôt | 3 | Un rapporteur géant, gradué degré par degré, qui tourne un peu au défilement. |
| Contact | 4 | Le monogramme se reforme avec son épure de construction (arc, graduations, diagonale à 45°, cotes). |

Entre deux états, chaque point voyage avec un léger décalage et tourbillonne en route. Le site commence par la personne et finit par la signature.

## L’accueil : l’orbite graduée

Le site parle de Karfalla autant que de son travail. Comme dans la référence (une page d’accueil « Mindly » vue sur Pinterest), la personne est l’axe de la page et son travail gravite autour d’elle.

**La composition**
- **En haut, centré** : le titre sur deux lignes, deux voix (Mona Sans, puis le Didot d’« feeling. »), et la ligne du métier en dessous.
- **Au centre, en bas** : le portrait, noir et blanc éditorial, la tête juste sous le titre, le corps fondu dans le bas de l’écran (au-dessus du bas sur téléphone).
- **Autour de la tête, l’auréole** : un rapporteur de 360°, gradué tous les 2° (plus long tous les 10°, bleu tous les 30°), serré contre la tête (rayon : un peu moins d’une hauteur de tête) et incliné vers la caméra. Son avant passe sous la bouche, son arrière au-dessus de la tête ; il se dessine à l’arrivée et tourne lentement.
- **Les dix projets y gravitent en panneaux de verre dépoli**, comme les cartes de la référence : chaque panneau est une tranche du cylindre de l’auréole, creusé du côté de la tête, penché avec l’anneau. À travers le verre, le portrait flouté et plié par l’épaisseur du bord ; dans le verre, le projet, incrusté comme une photo, avec une ombre douce. La lumière : le bord éclairé du côté haut-gauche, un voile laiteux, un reflet qui glisse, une pointe de bleu KD dans l’épaisseur. Un tour par minute. Ils passent derrière la tête (cachés par elle : la photo écrit sa profondeur) et devant le visage, au niveau du menton. Plus clairs devant, plus sombres derrière ; ceux du fond se tournent vers la caméra pour rester lisibles.
- **Les satellites** : un sceau qui tourne (le monogramme au centre d’un petit rapporteur, « Designer graphique & UI/UX · Conakry · KD Design » en cercle), la pile des projets en bas à gauche (« 10 marques », comme les visages de la référence), le trait qui invite à descendre en bas à droite.
- **Sur téléphone**, l’auréole devient une ellipse plus étroite (en largeur seulement) pour tenir dans l’écran ; les plaques sont un peu plus petites, leurs liens un peu plus grands que les plaques, pour le doigt.

**Les gestes**
- **Survoler un panneau** arrête l’orbite : il se tourne face au pointeur, se redresse, s’éclaire et son image ondule ; les autres reculent ; le curseur dit son nom, sa note sonne (la même que dans la colonne).
- **Cliquer** ouvre le projet.
- **Défiler** fait tourner l’auréole plus vite, puis la photo se déchire (le bas d’abord, le visage en dernier, un liseré bleu KD sur le bord) : ses points s’envolent et deviennent la poussière d’« À propos », l’auréole s’ouvre et projette les plaques. En remontant, tout revient.
- **Le pointeur** fait s’effriter la photo là où il passe ; un clic l’ouvre en anneau.

**La photo**
- Un portrait généré par Gemini à partir des trois photos de Karfalla (noir et blanc, tête levée, yeux fermés, t-shirt noir, fond clair), détouré sur la machine par `scripts/cutout.py` (le fond clair et uni se retire par la luminosité ; le bord des cheveux est calculé à partir de leur couleur, sans liseré), puis étalonné par `scripts/portrait.py --mono` (ombres très légèrement bleutées, lumières vers le papier). Les points prennent les couleurs KD : bleu dans l’ombre, papier dans la lumière.
- Le cadrage suit la tête : sa hauteur à l’écran est fixe (30 % sur ordinateur, 20 % sur téléphone), la photo s’y adapte. Une autre photo se cadre donc seule, une fois ses repères réglés.
- Sources dans `_photos/`, jamais publiées ni versionnées.

**Le portrait généré**
- Outil : Gemini (modèle d’image de Google), avec les trois photos de Karfalla en référence d’identité, et la capture de la référence en référence de pose seulement.
- Pose et angle (ceux de la référence, en plus « mode ») : **contre-plongée de trois quarts** (l’appareil à hauteur de poitrine, orienté vers le haut), la **tête renversée** d’environ 35°, le visage tourné de trois quarts vers la droite de l’image, les yeux fermés ; on voit le dessous de la mâchoire et tout le cou. Lumière de mode sculptée : une lumière principale dure en hauteur à droite, l’autre côté du visage dans l’ombre, un liseré blanc derrière à gauche. T-shirt noir, cadré à la poitrine, noir et blanc, fond clair uni (pour le détourage). Un premier essai de Gemini était pris à hauteur des yeux, presque de face, la tête à peine levée : statique, trop proche d’une photo d’identité.
- Consigne complète (en anglais, plus précise pour les modèles d’image) :

```text
Create a photorealistic high-fashion editorial portrait of me, the man in the first three photos I uploaded, in black and white. Those photos are the only reference for my identity: keep my exact face — eyes, eyebrows, nose, lips, jawline, ears — my deep brown skin tone, my short dense black coily hair with its sharp shape-up hairline, my thin moustache and small chin beard. Do not beautify, slim, smooth or lighten my face, and do not change my age. The last image is only a reference for the pose: ignore its face, hair, background and interface.

Camera: a low-angle three-quarter shot. The camera is at the height of my chest, about one metre from me, pointing up about 20 degrees, with an 85 mm portrait lens at f/5.6. From this angle we see the underside of my jaw and my whole neck.

Pose: head thrown back about 35 degrees, chin lifted high, face turned 45 degrees towards the right side of the frame, towards the light; eyes closed, lips softly closed, jaw relaxed; neck long, its tendons and the line of the jaw clearly drawn. Shoulders turned about 20 degrees, the shoulder nearer the camera slightly lower. Calm, proud, inward.

Light: fashion studio lighting. A hard key light from a beauty dish high and to the right sculpts the cheekbones and leaves a bright sheen on the forehead, the bridge of the nose and the cheekbone; the far side of the face falls into deep shadow (short lighting); a crisp white rim light from a strip box behind me on the left traces my jaw, neck and shoulder. Very little fill: high contrast.

Clothing: a plain black heavyweight crew-neck t-shirt, no logo, no jewellery, no glasses, no hat.

Framing: vertical, aspect ratio 4:5, chest-up. My head is centred horizontally; the top of my hair sits about 12 percent below the top edge; both shoulders are fully inside the frame with empty space on each side; the bottom edge cuts across the middle of my chest.

Background: a seamless light grey paper backdrop, evenly lit, almost white; I stand far from it so no shadow falls on it; no objects.

Style: luxury fashion campaign, black and white, rich deep blacks, crisp micro-contrast, glossy skin highlights, natural skin texture with visible pores, a very subtle film grain, shot on medium format. A real photograph, not an illustration. No text, no watermark, no border, no floating cards, no hands in the frame. High resolution.
```

- Pour reprendre un essai qui ressemble déjà à Karfalla, dans la même conversation : voir la partie 16 du rapport (« reprise »).
- Corrections utiles, à envoyer à Gemini après le premier essai : voir la partie 16 du rapport.
- Mise en place d’une nouvelle image : la déposer dans `_photos/`, puis `python scripts/cutout.py _photos/image.jpg _photos/portrait-ia.png` et `python scripts/portrait.py _photos/portrait-ia.png --mono --face=X,Y` (X, Y : centre du visage en pixels sur l’image), et régler dans `src/gl/portrait.ts` : `PORTRAIT.aspect` et `FACE_UV` (le script les affiche), `HEAD` (centre et hauteur de la tête, du haut des cheveux au menton, en fractions de l’image recadrée).

**Technique et poids**
- L’accueil charge environ 105 Ko d’images : le portrait (51 Ko, 24 Ko sur téléphone, téléchargé une fois : il sert d’image, de texture et de modèle pour les points) et dix petites images de 400 × 225 px (55 Ko en tout, `scripts/orbit.py` → `public/work/<projet>/orbit.webp`).
- Le verre : le portrait est rendu à un sixième de la résolution, une image sur deux, dans une texture dont les niveaux de détail font le flou ; chaque panneau en lit trois points. La profondeur de la photo n’est calculée que pour la tête et le cou (rien ne passe derrière le reste du corps). Mesuré en alternance avec et sans verre : pas de différence mesurable.
- La carte de déchirure est calculée une seule fois au démarrage, dans une texture de 256 px que la photo et les 80 000 points lisent : la calculer à chaque image (deux bruits par point) coûtait 6 images par seconde à la colonne sur une puce Intel.
- Sans 3D : la même photo, fixe, au centre, avec le sceau et la pile.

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
