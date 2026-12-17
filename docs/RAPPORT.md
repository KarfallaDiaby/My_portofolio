# Rapport : le portfolio face à Active Theory

15 décembre 2026. Analyse du portfolio (commit `a8cdf9a`), démontage du site [activetheory.net](https://activetheory.net/) et choix pour la refonte.

## En bref

- Le portfolio a **une vraie idée** : le monogramme KD en instruments de dessin (l’équerre et le rapporteur). Elle est bien exécutée, mais elle s’arrête au premier écran. Le reste est une page éditoriale classique.
- Active Theory construit **un seul monde** : chaque section est une scène, chaque transition est un mouvement de caméra, la lumière et la matière réagissent à la souris. Tout repose sur des shaders écrits à la main.
- Leur faiblesse est mesurable : sur ta connexion, leur site est resté **plus de 5 minutes sur l’écran de chargement**, bloqué à 64 %.
- La refonte prend leur méthode (un monde continu, de la lumière, de la matière en mouvement, des shaders maison) et refuse leur poids. Rien n’est téléchargé pour la 3D : tout naît du tracé vectoriel du logo.

---

## 1. Le portfolio actuel

### Ce qui fonctionne

| Point | Détail |
| --- | --- |
| Une idée forte | Le K est une équerre, le D un rapporteur. L’accroche « Des marques tracées à l’équerre. Et au feeling. » et la scène racontent la même chose. |
| Le soin | Lumière de studio, acrylique transparent, ombres teintées, crayon qui roule au défilement, sons discrets. |
| Rien à télécharger pour la 3D | Papier, tracés, graduations : tout est dessiné en canvas au chargement. |
| Trois niveaux de rendu | Ordinateur, téléphone, image fixe sans WebGL. La scène s’arrête hors écran. |
| Accessibilité de base | Lien d’évitement, focus visible, fiche projet au clavier (Échap), `prefers-reduced-motion` respecté. |
| Contenu bien rangé | Projets, palettes, livrables et images dans des fichiers de données. Typographie française soignée. |

### Ce qui freine

1. **L’immersion s’arrête après 185 % d’écran.** Ensuite viennent une grille d’images, une liste et une section sombre. Le visiteur quitte un objet 3D pour entrer dans une page de magazine.
2. **Les projets ne font pas partie de l’expérience.** Ce sont des images plates avec un rideau CSS. Or ce sont eux qu’on vient voir.
3. **Toujours pas de shader maison.** Le rendu repose sur des matériaux tout faits de la bibliothèque drei (`MeshTransmissionMaterial`). C’était déjà le reproche principal du premier audit.
4. **Un rendu coûteux.** La transmission redessine la scène une seconde fois à chaque image. Sur une puce graphique intégrée (la tienne : Intel UHD), c’est lourd.
5. **Collision de mise en page vers 800 px de large** (petite fenêtre, tablette à l’horizontale) : le titre passe sur l’équerre.
6. **Des signes d’inachevé visibles** : quatre « à compléter » dans le contact, deux encadrés « Espaces réservés », des années à confirmer.
7. **Les fiches projet ne vivent que derrière `#projet/…`.** Google ne les voit pas comme des pages.
8. **Le registre « photo produit »** est élégant mais calme. Il évoque une page produit, pas un studio immersif.

### Mesures

Export statique, compressé (gzip) :

| Élément | Poids |
| --- | --- |
| JavaScript du premier affichage | ≈ 155 Ko |
| Scène 3D (chargée ensuite) : three.js, React Three Fiber, drei et ses chargeurs (EXR, RGBE, SVG), postprocessing | ≈ 400 Ko |
| Polices préchargées (4 fichiers sur 17) | ≈ 171 Ko |
| HTML | ≈ 13 Ko |

Sur ta connexion mesurée (0,55 Mbit/s, 850 ms de latence, classée « 3g » par le navigateur), cela fait environ 5 s avant un texte lisible et une dizaine de secondes avant la scène 3D.

---

## 2. Active Theory, démonté

Site observé le 15 décembre 2026 (version 6, Site du jour Awwwards le 6 février 2024, 7,95/10). Le jury « développement » donne 9,6 aux animations, mais 6,4 à l’accessibilité et 7,2 au référencement.

### Ce que révèle le code

| Domaine | Ce qu’ils utilisent |
| --- | --- |
| Moteur | **Hydra**, leur framework maison depuis 2012. Pas de three.js visible. Huit *web workers* (`hydra-thread.js`) déchargent les calculs. |
| Réglages | `uil.json` : **2 593 réglages** (caméra de chaque scène, couleurs et intensités de chaque matériau). Les directeurs artistiques les ajustent en direct dans une interface, sans toucher au code. |
| Shaders | `compiled.vs` : **172 shaders GLSL** dans un seul fichier de 267 Ko. Presque chaque objet a le sien. |
| Lumière et matière | PBR maison avec *lightmaps* précalculées, verre (réfraction, reflets de Fresnel, séparation RVB), sols miroirs, lumière volumétrique, brouillard, profondeur de champ. |
| Particules | Simulation sur la carte graphique (« Antimatter », « Proton ») : naissance, vie, trajectoires le long de courbes, tubes, chaînes, logo en particules. |
| Fluide | Une vraie simulation de fluide (advection, divergence, pression, tourbillons) que la souris remue : `mousefluid`. |
| Post-traitement | Bloom, traînées et reflets d’objectif, séparation RVB, flou radial, anticrénelage, une composition finale par scène. |
| Texte | Polices **MSDF** (NB Architekt) dessinées dans WebGL. Une couche HTML cachée (`GLA11y`) sert aux lecteurs d’écran. |
| Fichiers | Géométrie compressée (Draco), textures compressées (Basis / KTX2), vidéos en texture (`reel-texture.mp4`, 4,8 Mo), contenus en JSON sur Google Cloud. |
| Extras | Réalité virtuelle et augmentée (WebXR), QR code pour rejoindre le site depuis un téléphone (multijoueur), chat IA, navigation qui réagit au son. |
| Chargement | Un cercle rempli de barres obliques en caractères, un pourcentage, un cyan (`#81ecfe`). |

Scènes repérées : une ruelle avec écran géant et sol mouillé, une salle blanche en verre avec plafond d’eau, un arbre au bord de l’eau, une méduse, un tunnel de projets, une fiche projet avec cube et particules, un logo en relief.

### Ce qui fait leur niveau

1. **Un monde, pas des pages.** Chaque section a sa caméra. On ne change pas de page, on se déplace.
2. **La lumière fait le travail.** Halo, brouillard, profondeur : l’image a l’air filmée.
3. **De la matière qui répond.** Particules et fluide réagissent à la souris. Le visiteur touche l’image.
4. **Des shaders pour tout.** Un rendu que personne d’autre n’a.
5. **Des outils de direction artistique.** Tout se règle en direct, donc tout s’affine.
6. **Une typographie d’instrument.** Monospace, petites capitales, repères techniques.
7. **Le chargement comme un moment de marque.**

### Leur point faible, mesuré chez toi

Leur script principal (349 Ko) a mis **49 secondes** à arriver. Au bout de cinq minutes, l’écran de chargement affichait toujours **64 %** : le site attendait sa vidéo de 4,8 Mo. Aucune image du site n’a été visible. Pour un public à Conakry, copier leur façon de faire reviendrait à montrer un écran noir.

---

## 3. Ce qu’on garde, ce qu’on prend, ce qu’on refuse

| On garde (ton identité) | On prend (leur méthode) | On refuse (leur poids) |
| --- | --- | --- |
| Le nom en entier, le monogramme KD, l’équerre et le rapporteur | Un monde continu : une scène par section, des transitions de caméra | Vidéos, modèles 3D et textures à télécharger avant de voir quoi que ce soit |
| Le Bleu KD `#5271ff`, l’encre, le papier, la Nuit, le quadrillage sienne | Lumière et halo (bloom), séparation RVB au défilement | Le texte dessiné dans WebGL : il reste en HTML, lisible et indexable |
| Anybody, Geist, Geist Mono | Particules et traînée de souris calculées sur la carte graphique | Réalité virtuelle, multijoueur, chat IA : hors sujet pour un portfolio aujourd’hui |
| Le ton : phrases courtes, au présent, sans superlatifs | Shaders maison pour la scène et pour les images de projets | Un écran de chargement qui bloque : le contenu reste accessible pendant l’intro |
| Les sons coupés par défaut, le respect de `prefers-reduced-motion` | Une interface d’instrument (coordonnées, heure, compteur) | |

---

## 4. La nouvelle direction : « Nuit d’atelier »

La table à dessin, la nuit. Le tracé devient lumière.

- **Le papier devient l’encre, la nuit devient le papier.** Fond `#0b0b0c` (la Nuit était déjà dans la palette), texte couleur papier, le Bleu KD sert de lumière, le sienne du papier millimétré donne la chaleur.
- **Le monogramme en points de lumière.** Environ 80 000 points sur ordinateur, 24 000 sur téléphone, tirés des tracés vectoriels du logo. Le K en bleu, le D en blanc papier.
- **Le tracé de construction s’allume.** Arc du rapporteur, graduations, diagonale à 45°, cotes : ils se dessinent pendant l’intro, comme une épure.
- **L’équerre et le feeling, au geste.** La souris dérange le tracé (une traînée calculée sur la carte graphique), un clic envoie une onde. Les points reviennent toujours à leur place.
- **Un monde en cinq états, au défilement :**
  1. Accueil : le monogramme.
  2. À propos : les points se dispersent en poussière de graphite.
  3. Sélection : ils se rangent en papier millimétré, vu en plongée.
  4. Index et Interfaces : ils dessinent un rapporteur géant, gradué degré par degré.
  5. Contact : le monogramme se reforme. La boucle est bouclée.
- **Deux instruments, deux gestes de transition.** Le balayage du rapporteur (un quart de tour depuis l’angle) révèle les images de projets. La diagonale de l’équerre ouvre les fiches projet.
- **Les projets dans le monde.** Sur ordinateur, les images sont dessinées par WebGL : révélation au balayage, séparation RVB et ondulation qui suivent la souris, légère courbure selon la vitesse de défilement.
- **Une interface d’instrument.** Coordonnées de Conakry, heure locale en direct, numéro de section, règle graduée.

---

## 5. Technologies retenues

| Brique | Choix | Pourquoi |
| --- | --- | --- |
| Site | Next.js 16 (export statique), React 19, TypeScript | Déjà en place, hébergeable partout, HTML indexable. |
| 3D | three.js et React Three Fiber | Le standard ouvert le plus proche de ce que fait Hydra. Pas de moteur maison à maintenir seul. |
| Rendu | **Shaders GLSL écrits pour le site** : particules, tracés lumineux, traînée de souris, images de projets | C’est ce qui donne un rendu propre. Ils remplacent drei. |
| Halo et RVB | postprocessing (bloom, aberration chromatique), **sur ordinateur seulement** | Le « cinéma » d’Active Theory, sans le payer sur téléphone. |
| Défilement | Lenis, piloté par **une seule boucle d’animation** avec le rendu 3D | Les images WebGL restent collées au HTML, sans tremblement. |
| Retiré | drei, three-stdlib, troika, hls.js, three-mesh-bvh | Plus de 150 Ko compressés en moins, inutiles maintenant. |
| Qualité adaptative | Si l’ordinateur peine (moins de 45 images/s), le site baisse la résolution et le nombre de points | L’équivalent simple de leurs réglages par appareil. |

Aucun fichier 3D, aucune vidéo, aucune texture téléchargée : tout part des deux tracés du logo.

## 6. Budget de performance

| Règle | Valeur |
| --- | --- |
| Texte lisible sans attendre la 3D | HTML, CSS et polices d’abord. WebGL se charge ensuite. |
| Intro | 2,6 s au plus, même si la 3D n’est pas prête. Raccourcie si on revient sur la page. |
| Téléphone | 24 000 points, pas de post-traitement, résolution limitée, images en HTML. |
| Ordinateur | 80 000 points, bloom et RVB, images en WebGL. |
| Sans WebGL ou mouvement réduit | Dessin fixe du monogramme et de son épure, pas d’intro, pas de mouvement. |

## 7. Ce qui reste à faire

- Coordonnées de contact, années des projets, licences GT Sectra et GT America pour Andy (inchangé).
- Des pages par projet (`/projets/veru`…) pour que Google les trouve.
- Une vraie matière sonore pour l’espace Musique.
- Un test sur un vrai téléphone Android d’entrée de gamme.

---

## 8. Réalisé

La refonte « Nuit d’atelier » est en place. Détail de la direction dans `DIRECTION.md`.

### Mesures (export de production, compressé)

| Élément | Avant | Après |
| --- | --- | --- |
| JavaScript du premier affichage | ≈ 155 Ko | ≈ 157 Ko |
| 3D sur téléphone | ≈ 400 Ko | **≈ 255 Ko** |
| 3D sur ordinateur | ≈ 400 Ko | ≈ 365 Ko |
| Images de secours sans WebGL | 145 Ko (2 WebP) | 0 (dessin SVG dans la page) |
| Fichiers 3D, vidéos, textures téléchargés | 0 | 0 |

Sur ta connexion (0,55 Mbit/s), la 3D d’un téléphone arrive environ 2 s plus tôt qu’avant. Le texte reste lisible dès les premières secondes, sans attendre la 3D.

Fluidité mesurée sur ton ordinateur (puce Intel UHD, écran simulé de 1440 × 900) :

| Niveau | Images par seconde |
| --- | --- |
| Ordinateur (80 000 points, halo, RVB) | ≈ 56 |
| Téléphone (24 000 points) | 60 |

Un point appris en route : avec des tampons d’effets en 16 bits, la même scène tombait à 13 images par seconde. Elle utilise des tampons 8 bits, sans différence visible.

### Ce qui a changé dans le code

- Nouveau dossier `src/gl/` : points, épure, shaders, traînée de souris, caméra, effets et images WebGL.
- Une seule boucle d’animation pour le défilement et le rendu (`src/lib/scroll.ts`).
- Intro (`src/ui/Intro.tsx`), panneau d’instruments (`src/ui/Hud.tsx`), épure SVG (`src/ui/Epure.tsx`), fond 3D avec repli (`src/ui/Backdrop.tsx`).
- Feuille de style réécrite en sombre (`app/globals.css`).
- Retirés : l’ancienne scène réaliste (`src/hero/`, gardée dans l’historique git, commit `a8cdf9a`), les images de secours, la dépendance drei.
- Le titre de la section « Bientôt » devient « Le son, l’image ».

---

## 9. La partie projets : la colonne graduée

### Ce que fait Active Theory

Sur leur page « Work », les projets sont accrochés autour d’une **colonne vertébrale** verticale en verre irisé, entourée de particules colorées. Les projets forment une hélice autour d’elle : celui de face est grand, les autres s’éloignent sur les côtés. Le défilement fait tourner l’ensemble. À gauche, une question les classe : « What are you looking for? », suivie de cinq catégories (websites, installations, XR/VR/AI, multiplayer, games). La liste de leurs quatorze projets est doublée pour tourner en boucle.

### Notre version : un instrument à la place des vertèbres

- **La colonne** est faite de dix rapporteurs circulaires empilés, un par projet, enfilés sur un axe de lumière et traversés par une double hélice. Tout est en points de lumière, comme le reste du site.
- **Chaque projet** est une planche suspendue à son rapporteur, à 36° de la précédente : un tour complet pour les dix. Sous chaque planche, sa légende technique : numéro, titre, année, angle.
- **Le défilement** fait descendre la caméra en tournant autour de l’axe. Elle marque un temps sur chaque projet. La planche en face se tourne vers nous et son rapporteur « se mesure » : ses graduations s’allument une à une.
- **Le classement** reprend leur logique, avec nos mots : « Que cherchez-vous ? » → Identités visuelles, Interfaces, Campagnes, Logos. Les projets hors catégorie s’éteignent et la colonne file au premier qui correspond. L’index numéroté, à droite, nomme les dix projets.
- **La section remplace** l’ancienne grille « Sélection » et l’ancienne liste « Index » : un seul endroit, plus fort, pour tous les projets.

### Mesures

| Élément | Valeur |
| --- | --- |
| Code ajouté pour la colonne | ≈ 5 Ko compressés |
| Couvertures chargées pour la colonne | 10 vignettes, ≈ 250 Ko en tout, une ou deux à la fois en commençant par le projet en face |
| Fluidité sur ton ordinateur (production, 1440 × 900) | ≈ 49 images par seconde dans la colonne, ≈ 56 à l’accueil |

Le premier passage dans la colonne figeait la page une seconde : la carte graphique compilait le shader des planches à ce moment-là. Il est maintenant compilé en arrière-plan dès l’accueil.

---

## 10. Allègement et cartes en acrylique

Retour de Karfalla après la colonne : trop de texte, des cartes trop éloignées les unes des autres, des cadres trop « rectangulaires ».

- **Peu de mots.** Retirés : les étiquettes « Fig. » de l’accueil, le paragraphe d’introduction, la consigne de la souris, le bouton (remplacé par un trait lumineux), les coordonnées et l’heure, les compteurs de section, les intitulés de sections, la question « Que cherchez-vous ? », les résumés et disciplines dans la colonne, l’index en toutes lettres (remplacé par un rail gradué), le grand numéro creux, les légendes sous les cartes, les trois étapes et les paragraphes des Interfaces, les encadrés « Bientôt », les « à compléter » du contact. Dans la fiche projet, les images passent avant le texte.
- **Des cartes serrées**, comme chez Active Theory : vertèbres plus proches (4,4 au lieu de 9,5), cartes collées à l’axe (7,4 au lieu de 13), caméra plus près. On voit trois cartes à la fois, qui se chevauchent un peu.
- **Un format unique**, le 4:5 en 1080 × 1350 px, le portrait d’Instagram que Karfalla produit déjà. Andy a déjà ce format (post « Out now »), les autres projets attendent leur visuel ; d’ici là, la couverture entière est posée sur la couleur du projet.
- **Des plaques d’acrylique** : coins arrondis, biseau éclairé d’un côté, reflet qui glisse quand la colonne tourne, irisation légère du bleu KD au sienne, épaisseur visible de profil. Le même cadre sur les images des Interfaces.
- **Mesure** : environ 53 images par seconde dans la colonne en production sur l’ordinateur de Karfalla.

---

## 11. Cartes en paysage, particules variées, caméra 3D

Retour de Karfalla : les cartes doivent être en paysage (c’était le sens de « rectangulaire »), les particules plus variées (« on voit chaque détail »), et la caméra doit bouger en 3D pour que tout soit fluide.

- **Cartes 16:9** (1600 × 900 px, une diapositive de brand book). Les couvertures de Veru et d’Andy sont déjà à ce format ; les couvertures proches sont recadrées, les autres posées entières sur la couleur du projet en attendant leur visuel.
- **Particules** : le tracé reste fin ; la poussière va du grain à la perle de verre éclairée, en sienne, papier et bleu KD, comme les billes de la référence, sans couvrir le dessin.
- **Caméra** : trajectoires courbes entre les scènes, ressorts amortis, roulis dans les virages, focale qui s’ouvre avec la vitesse, orbite légère à la souris.
- **Un piège évité** : les grosses perles qui frôlaient l’objectif couvraient jusqu’à 64 px chacune et faisaient tomber la colonne à 12 images par seconde. Elles sont maintenant plafonnées et s’effacent avant l’objectif. Et le réglage automatique de qualité prenait les premières secondes (compilation des shaders) pour une machine lente : il attend désormais, ignore ces images figées et demande deux mesures lentes de suite.
- **Mesures en production** sur l’ordinateur de Karfalla : ≈ 53 images par seconde à l’accueil et ≈ 51 dans la colonne en rendu ordinateur, à pleine résolution ; 60 en rendu téléphone.

---

## 12. Le son et la typographie, d’après Unseen Studio

Demande de Karfalla : retravailler les sons d’après une seconde référence, https://unseen.co/, et changer la typographie (« épurée, élégante, rare ; ni IA, ni manuscrite »).

### Unseen, démonté

- **Ambiance.** Une architecture rose pâle et surréaliste posée dans l’eau, des arches, une lumière douce. Tout est lent. Le titre mêle deux polices sur une même ligne : « Creating the » en Didot italique fin, « unexpected » en grotesque.
- **Typographie.** Deux familles, quatre fichiers, 96 Ko : **Neue Montreal** (Pangram Pangram) en Regular presque partout, et **Saol Display** (Schick Toikka) Light et Light Italic pour les accents. La hiérarchie passe par la taille : très gros titres, micro-étiquettes en capitales de 7 à 10 px, presque jamais de gras. Les deux polices sont payantes.
- **Le son.** Un seul fichier audio de 81 s (950 Ko), découpé en 12 sons avec la bibliothèque Howler. Mesures faites sur le fichier :

| Son | Durée | Caractère | Crête |
| --- | --- | --- | --- |
| Nappe (`backing`) | 30,7 s en boucle | Rien au-dessus de 2 kHz, accord la mineur / fa majeur 7, pulsation lente (≈ 68 bpm), large en stéréo | −8,6 dB |
| Survol (`hover`) | 0,5 s | Une note pure vers 1,35 kHz, éteinte en 30 ms | −27,8 dB |
| Clic | 0,5 s | Brillant (3,6 kHz), très court | −29,7 dB |
| Cliquet (`ratchet`) | 62 ms | Un tic mécanique très aigu (9,7 kHz) sur les liens de navigation | −27 dB |
| Menu, contact (`swoosh`) | 1 à 4,5 s | Des montées graves (pic à 43 Hz), attaque lente de 0,5 à 1 s | −11 à −15 dB |
| Projets (`new_water`) | 2,5 s | Une phrase grave et large, dans la tonalité de la nappe | −21 dB |

Principes retenus :
1. **Une nappe musicale porte l’ambiance**, chaude et filtrée.
2. **Les sons d’interface sont à peine perceptibles** : environ 20 dB sous la nappe. On les sent plus qu’on ne les entend.
3. **Les transitions se sentent dans le corps** : montées graves et lentes, pas de souffle aigu.
4. **Tout est dans la même tonalité.**
5. **Le son change de pièce** : en entrant dans les projets, la musique ralentit à 70 % (elle descend d’environ six demi-tons) en 4 s.
6. **Politesse** : le visiteur choisit à l’entrée (« Enter » / « Enter without audio »), un bouton global coupe tout, silence quand l’onglet est caché, pas de survol sonore sur tactile.

### Appliqué au portfolio

- **Même principes, autre matière.** Unseen joue de l’eau et de la pierre ; ici, ce sont les instruments de Karfalla : graduations qui cliquettent, acrylique qu’on tape, notes de verre, feuille qui glisse. Les chiffres et règles sont dans `DIRECTION.md` (« Le son : la nuit d’atelier »).
- **Rien à télécharger** : tout est synthétisé (0 Ko contre 950 Ko).
- **Mesures du mixage** (sur la sortie du site) : nappe en crête vers −12 à −15 dB ; survol −33,5 dB, cliquet de la colonne −38 dB, cadran −31 dB (environ 19 à 24 dB sous la nappe, comme la référence). Ouverture d’une fiche −15 dB, au niveau de la nappe. Le clic et la pression sur le dessin ont été baissés d’environ 8 dB après la première mesure.
- **Entrée** : même question que la référence, en deux mots (« Entrer », « Sans le son »), sans bloquer personne.

### Typographie

- Spécimen comparé sur fond nuit avec les vrais textes : Mona Sans seule, Archivo élargie, Host Grotesk + Imbue, Host Grotesk + Newsreader. Retenu : **Mona Sans + Imbue + Fragment Mono** (détails dans `DIRECTION.md`).
- L’idée vient du titre lui-même : « tracées à l’équerre » en grotesque (la technique), « feeling » en Didot (l’émotion).
- Poids : 152 Ko de polices en production, contre 171 Ko avant (Anybody, Geist, Geist Mono).
- **Si un jour le budget le permet** : Neue Montreal (Pangram Pangram) ou une grotesque sur mesure, pour aller plus loin dans la rareté. Les polices actuelles sont gratuites et libres pour un usage commercial.

---

## 13. Des sons pour chaque geste

Retour de Karfalla : l’ambiance est là, mais les interactions manquent de son (boutons, liens de navigation, défilement), surtout dans la colonne où les projets gravitent. Il veut un vent réaliste au défilement : « pas seulement immersif, mais interactif ».

Ce qui a changé :
- **Le vent remplace le souffle d’avant.** Bruit brun en stéréo (deux canaux indépendants), une résonance grave qui donne le corps, un sifflement étroit qui bouge, trois rafales lentes superposées. Il réagit vite quand on défile et retombe en une demi-seconde. Mesuré au vrai défilement à la molette : de 0,36 (petit coup) à 0,95 (défilement rapide) sur une échelle de 0 à 1.
- **Les cartes passent devant la caméra avec un souffle Doppler** qui traverse la stéréo dans le sens de la rotation ; plus on défile vite, plus il est fort et court.
- **Les sons d’interface sont nettement plus présents** : environ 10 dB de plus que dans la première version, qui suivait la discrétion de la référence (−33 → −25 dB pour le survol, −30 → −22 dB pour le clic). La nappe a baissé un peu pour leur laisser la place.
- **Chaque lien a sa note** : le menu joue un arpège de ré, le rail des projets joue la gamme de la colonne. Survoler devient un petit instrument.
- **Le pointeur fait parler les particules** : un souffle et des grains de verre quand il les traverse vite.
- **Activer ou couper le son** a maintenant un geste sonore dans les deux sens.

Niveaux mesurés à la sortie du site (crêtes) : nappe −13 dB ; vent dans la colonne en moyenne −35 dB (lent), −31 dB (moyen), −28 dB (rapide), avec des crêtes de rafale à −14 dB, et −34 dB à l’accueil même en défilement rapide ; passage d’une carte −26 dB (lent) à −21 dB (rapide) ; survol −25 dB ; sortie de survol −34,5 dB ; clic −22 dB ; cadran −22 dB ; cliquet de la colonne −31 dB ; toucher le dessin −20 dB ; souffle du pointeur −25 dB.

Non mesuré cette fois : la fluidité en images par seconde. La fenêtre n’était pas visible pendant les tests, ce qui bride l’affichage. Le son tourne dans un fil séparé du navigateur ; à chaque image, le site ne fait que régler quelques paramètres.

---

## 14. Le portrait à l’accueil

Demande de Karfalla : une photo de lui sur l’accueil (le site doit parler de sa personne tout en montrant son travail), d’après une référence Pinterest (la page d’accueil « Mindly » : un portrait noir et blanc détouré en bas au centre, des cartes de verre en couronne autour de la tête). Puis sa propre idée : au fil du défilement, l’image se désintègre en particules, à la place du logo.

- **Photo retenue** : la chemise peinte (la plus personnelle ; la photo d’identité et le polo rayé étaient plus raides). Gardée en couleur : la peinture reprend le bleu et la sienne de KD, et ce sont ces couleurs qui partent en poussière.
- **Détourage** : Higgsfield (le seul crédit du compte gratuit a servi ; il en reste 0). Le modèle le plus fort pour générer à partir de photos, Nano Banana 3, n’a pas servi : la vraie photo suffisait et garde le vrai visage.
- **Effet** : la photo est un plan dans la scène 3D ; 80 000 points (24 000 sur téléphone) prennent sa forme et ses couleurs. Une même carte de déchirure, partagée par la photo et les points, décide quand chaque endroit lâche : le bas d’abord, le visage en dernier, avec un bord déchiré par du bruit. Le point part exactement quand le morceau de photo au-dessus de lui disparaît.
- **Le monogramme** garde l’intro (le dessin de construction) et le contact.
- **Mesures en production** sur l’ordinateur de Karfalla : 55 images par seconde sur le portrait, 58 pendant la déchirure, 53 dans la colonne (rendu ordinateur, pleine résolution) ; 60 en rendu téléphone. Photo : 80 Ko (44 Ko en petite taille).
- **Une erreur évitée** : une image choisie dans un `srcset` annonce une taille corrigée pour la densité de l’écran (662 px au lieu de 915) ; la texture était allouée trop petite et restait vide. La photo est relue sans `srcset` avant d’en faire une texture.

---

## 15. L’accueil, d’après la référence : l’orbite graduée

Retour de Karfalla sur la partie 14 : la photo doit être « plus générique, mais vraiment moi » (un portrait travaillé, généré à partir de ses photos), l’accueil plus immersif, lui plus mis en avant, avec ses projets, « un peu comme la référence ».

### La référence, analysée

Une page d’accueil d’application (« Mindly »), sur fond clair :
- **La personne est l’axe** : un portrait noir et blanc, centré, ancré en bas, la tête levée, les yeux fermés ; le visage incarne la promesse.
- **Le produit gravite autour d’elle** : des cartes de verre sur une couronne inclinée autour de la tête, certaines derrière, d’autres devant le visage ; cette profondeur fait l’immersion.
- **Le titre en haut, centré**, sur deux lignes et deux voix (droite, puis italique).
- **Des satellites** dans les coins (preuve sociale avec des visages, une phrase courte, un badge circulaire qui tourne, des étoiles) reliés par une fine ligne d’orbite : la page se lit comme un système solaire.
- **Le portrait en noir et blanc, les cartes en couleur** : le travail ressort, la personne reste intemporelle.

### Ce qui est repris, et ce qui est à Karfalla

- Repris : l’axe central, la couronne qui passe derrière et devant la tête, le titre centré à deux voix, les satellites, le noir et blanc.
- À lui : l’auréole est un **rapporteur gradué** (son instrument), les cartes sont **ses dix projets** sur les plaques d’acrylique du site, le badge est **un sceau** (le monogramme dans un petit rapporteur), les visages de la référence deviennent **ses marques**. Et son idée de la partie 14 reste : au défilement, la photo se déchire en particules.

### Mesures (production, ordinateur de Karfalla)

- Rendu ordinateur, pleine résolution : 58 images par seconde sur l’accueil, 57 pendant la déchirure, 53 dans la colonne (comme avant le portrait) ; 60 en rendu téléphone.
- Une première version tombait à 42 sur l’accueil et 47 dans la colonne : la carte de déchirure était recalculée à chaque image par 80 000 points et deux fois par pixel de photo. Elle est maintenant calculée une seule fois.
- Images de l’accueil : 136 Ko.

### Ce qui reste

- **Le portrait généré** : aucun générateur capable de garder un visage n’était disponible. Higgsfield n’a plus de crédit (0 ; Nano Banana 3 coûte 0,75 crédit l’image en 2K), Figma Weave n’est pas relié au compte de Karfalla, et le générateur d’images de Figma ne prend que du texte. La consigne et la marche à suivre sont prêtes dans `DIRECTION.md`. En attendant, la photo à la chemise peinte est passée en noir et blanc éditorial.

---

## 16. Le portrait par Gemini

Karfalla génère lui-même le portrait avec Gemini. La consigne est dans `DIRECTION.md` (« Le portrait généré »).

Premier essai : le visage lui ressemble, mais l’appareil est à hauteur des yeux, presque de face, la tête à peine levée, en carré : statique, proche d’une photo d’identité. La référence est prise en contre-plongée de trois quarts, tête renversée : c’est l’angle qui fait la mode. Reprise à envoyer dans la même conversation (elle garde le visage obtenu) :

```text
Keep my face, skin, hair and beard exactly as in this image, and reshoot it as a high-fashion editorial. Camera: a low-angle three-quarter shot, the camera at the height of my chest about one metre away, pointing up about 20 degrees, 85 mm lens, so we see the underside of my jaw and my whole neck. Pose: head thrown back about 35 degrees, chin high, face turned 45 degrees towards the right of the frame, eyes closed, lips softly closed; shoulders turned slightly, the nearer one a little lower. Light: a hard key light from a beauty dish high on the right sculpting the cheekbones with a bright sheen on the forehead, nose and cheekbone; deep shadow on the far side of the face; a crisp white rim light from behind on the left along my jaw, neck and shoulder. High-contrast black and white, rich deep blacks. Vertical 4:5, chest-up, head centred, both shoulders fully in the frame with space around them. Plain light grey seamless backdrop with no shadow on it. No text.
```

Corrections à envoyer ensuite si besoin, dans la même conversation :
- **L’angle n’est pas assez marqué** : « Keep everything, but lower the camera to the height of my waist and tilt it up more, so my throat and jaw lead the image. »
- **Le visage ne ressemble pas assez** : « Keep this exact pose, light and framing, but match my face exactly to the first photo: eyes, nose, lips, jawline and hairline. »
- **La tête n’est pas assez levée** : « Keep everything, but tilt my head further back and raise my chin higher, eyes still closed. »
- **Le fond n’est pas uni** : « Keep everything, but make the background plain, even, very light grey with no shadow. »
- **Le cadrage est trop serré** : « Keep everything, but zoom out a little so both shoulders are fully inside the frame with space around them. »

---

## 17. Le portrait de Gemini et les cartes de verre

Karfalla a gardé un portrait généré par Gemini (noir et blanc, tête levée, yeux fermés, t-shirt noir, fond clair) et demandé des cartes comme dans la référence : courbées autour de la tête, en verre dépoli.

- **Détourage sans service** (plus de crédit Higgsfield) : `scripts/cutout.py`. Le fond clair est modélisé par une surface lisse ajustée sur tout le fond ; la transparence vient de l’écart à ce fond ; seul le fond relié au bord de l’image peut devenir transparent (un reflet sur le front reste opaque) ; au bord, la transparence est calculée à partir de la couleur des cheveux juste à côté, d’où un contour net, sans liseré clair. Deux erreurs corrigées en route : une image Pillow créée depuis un tableau partage une mémoire en lecture seule (le remplissage était perdu), et un fond estimé par flou valait zéro loin du bord (un trou noir dans la joue).
- **Cadrage** : il suit maintenant la tête (hauteur fixe à l’écran), quelle que soit la photo.
- **Les cartes** : l’auréole se resserre autour de la tête (rayon 0,95 hauteur de tête) ; les dix projets deviennent des panneaux de verre dépoli courbés comme des tranches du cylindre de l’auréole, penchés avec elle, le panneau de devant au niveau du menton. Le verre montre le portrait flouté derrière lui (rendu petit à chaque image, flou par ses niveaux de détail, plié au bord), le projet incrusté, la lumière sur le bord.
- **Performance** : la machine était très chargée pendant ces mesures (processeur à 50–80 % par d’autres programmes, la carte graphique partagée avec VS Code) ; les chiffres absolus ont varié de 35 à 58 images par seconde d’une mesure à l’autre. Mesuré en alternance dans la même session, avec et sans le verre (capture, profondeur, orbite) : aucune différence mesurable. La capture est faite au sixième de la résolution une image sur deux, la profondeur de la photo seulement pour la tête et le cou.
