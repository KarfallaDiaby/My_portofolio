# Karfalla Diaby — Portfolio

Portfolio de Karfalla Diaby (KD Design), designer graphique et UI/UX à Conakry.

**Des marques tracées à l’équerre. Et au feeling.** Le site est une table à dessin, la nuit : le tracé devient lumière. Le monogramme KD (l’équerre bleue et le rapporteur blanc) est fait de dizaines de milliers de points de lumière, avec son épure de construction. La souris dérange le tracé, il revient toujours à sa place. Au défilement, le même monde change d’état : poussière de graphite, puis **la colonne graduée** (dix rapporteurs circulaires empilés comme des vertèbres, un projet accroché à chacun, un tour complet pour les dix), un rapporteur géant, et le monogramme à nouveau. Les images apparaissent par un balayage de rapporteur, les fiches s’ouvrent par la diagonale de l’équerre.

## Lancer le projet

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # export statique dans out/
npm run build:preview  # même export, avec des chemins relatifs (servable depuis n’importe quel dossier)
npm run typecheck
```

## Stack

- Next.js 16 (App Router, export statique), React 19, TypeScript
- three.js et React Three Fiber, avec des shaders GLSL écrits pour le site (`src/gl/shaders.ts`)
- postprocessing pour le halo (bloom) et l’aberration chromatique, sur ordinateur seulement
- Lenis pour le défilement, piloté par une seule boucle d’animation avec le rendu 3D (`src/lib/scroll.ts`)
- Web Audio pour tout le son, synthétisé sans fichier : une nappe qui change avec les états du monde, l’air du défilement, des instruments accordés (`src/lib/sound.ts`). Choix à l’entrée, coupé par défaut
- Polices : Mona Sans, Imbue et Fragment Mono (licence OFL), servies par `next/font`

Aucun fichier 3D, aucune vidéo, aucune texture n’est téléchargé : tout part des deux tracés vectoriels du logo.

## Organisation

```
app/                  layout, page, styles globaux (globals.css)
src/content/          textes (brand.ts), projets (projects.ts), images (media.json), logo (kd.ts)
src/gl/               le monde 3D
  cloud.ts            les points : leurs places dans chaque état (monogramme, poussière, colonne, rapporteur)
  Column.tsx          les planches des projets accrochées à la colonne, leurs légendes, le lien cliquable
  texture.ts          images et légendes en textures (copies légères, à la taille utile)
  epure.ts            l’épure de construction en lignes de lumière
  shaders.ts          tous les shaders (points, lignes, traînée de la souris, images de projets)
  trail.ts            la traînée de la souris, calculée sur la carte graphique
  World.tsx           points, épure, caméra, étiquettes, réglage automatique de la qualité
  HighTier.tsx        ordinateur : halo, aberration chromatique, images de projets en WebGL
  Stage.tsx           le canvas, branché sur la boucle d’animation du site
  state.ts            état partagé entre la page et la 3D
src/ui/               en-tête, intro, accueil, Travaux (Work.tsx), sections, fiche projet, curseur, panneau d’instruments
src/lib/              détection de l’appareil, défilement, sons
scripts/media.py      prépare les images des projets (WebP) depuis les dossiers sources
public/work/<projet>/ images des projets
docs/RAPPORT.md       analyse du portfolio face à Active Theory et choix de la refonte
docs/DIRECTION.md     direction artistique
```

## Modifier le contenu

- **Textes, contact** : `src/content/brand.ts`. Les champs de contact vides s’affichent « à compléter ».
- **Projets** : `src/content/projects.ts` (ordre, textes, livrables, palette, projets mis en avant, section UI/UX).
- **Images** : `scripts/media.py` lit les fichiers sources, les recadre si besoin et écrit `public/work/<slug>/NN.webp` et `src/content/media.json`. Une fiche projet affiche ses images dans l’ordre de ce fichier.
- **État du monde par section** : l’attribut `data-scene` de chaque section (0 monogramme, 1 poussière, 2 colonne graduée, 3 rapporteur, 4 monogramme). `data-label` donne son nom au panneau d’instruments.
- **La colonne** : l’ordre des projets est celui de `projects.ts` (un projet par vertèbre, de haut en bas). Les catégories sont définies en haut de `src/ui/Work.tsx`, à partir des disciplines de chaque projet.
- **Cartes de la colonne** : un visuel 16:9 de 1600 × 900 px par projet (WebP ou JPG, 200 Ko au plus, rien d’important à moins de 60 px des bords). Le placer dans `public/work/<projet>/` et le déclarer dans le champ `card` de `projects.ts` (`{ src, thumb, w, h, alt }`). Sans carte, la colonne montre la couverture, recadrée en 16:9 si elle en est proche, entière sur la couleur du projet sinon.

Chaque projet s’ouvre dans une fiche à l’adresse `#projet/<slug>` (lien partageable, touche Échap pour fermer).

## Trois niveaux de rendu

| Niveau | Pour qui | Ce qui change |
| --- | --- | --- |
| `high` | ordinateur avec souris ou pavé tactile | 80 000 points, halo et aberration chromatique, images des interfaces en WebGL |
| `low` | téléphones, tablettes, petites machines, mode économie de données | 24 000 points, sans post-traitement, images des interfaces en HTML (la colonne et ses planches restent) |
| dessin fixe | navigateur sans WebGL | l’épure du monogramme en SVG ; dans Travaux, la couverture du projet en face |

Si l’ordinateur peine (moins de 40 images par seconde), le site réduit seul la résolution puis le nombre de points.

Pour tester : `?tier=high`, `?tier=low` ou `?webgl=0` dans l’adresse. Le rendu s’arrête quand une fiche projet couvre la page.

## À compléter avant la mise en ligne

- Coordonnées de contact (email, WhatsApp, Behance, LinkedIn) dans `brand.ts`.
- Années des projets à confirmer.
- ZaLaMa : les écrans annotés de l’audit restent hors du site tant que le client n’a pas donné son accord.
- Andy : le brand book montré est composé en GT Sectra et GT America en version d’essai ; acheter les licences avant de publier.
- Photos personnelles après la séance studio.

## Plus tard

- Espace Musique et espace Montage vidéo (emplacements déjà réservés sur la page). Le prototype musical « Le Sillon » est gardé dans l’historique git (commit `fe2a94e`), la scène réaliste du bureau (équerre et rapporteur en acrylique) aussi (commit `a8cdf9a`).
- Une page par projet pour le référencement.
- Contenus dans Sanity et hébergement sur Vercel.
