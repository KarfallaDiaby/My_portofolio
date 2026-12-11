# Karfalla Diaby — Portfolio

Portfolio de Karfalla Diaby (KD Design), designer graphique et UI/UX à Conakry.

**Des marques tracées à l’équerre. Et au feeling.** L’accueil met en scène les deux pièces du monogramme KD comme de vrais instruments de dessin posés sur du papier millimétré : le K est une équerre en acrylique bleu, le D un rapporteur en acrylique blanc satiné, avec un crayon et le tracé au graphite du logo. On peut les déplacer, et ils s’écartent au défilement. Le reste du site présente les identités visuelles et les projets UI/UX.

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
- three.js, React Three Fiber, drei, postprocessing pour la scène d’accueil
- Lenis pour le défilement
- Web Audio pour quelques sons d’interface, coupés par défaut (bouton « Son »)

## Organisation

```
app/                  layout, page, styles globaux (globals.css)
src/content/          textes (brand.ts), projets (projects.ts), images (media.json), logo (kd.ts)
src/hero/             scène 3D : géométrie du monogramme, textures dessinées en canvas, lumière, matériaux
src/ui/               en-tête, accueil, sections, fiche projet, curseur
src/lib/              détection de l’appareil, défilement, sons
scripts/media.py      prépare les images des projets (WebP) depuis les dossiers sources
public/work/<projet>/ images des projets
public/hero/          images de l’accueil quand le navigateur n’a pas WebGL
docs/DIRECTION.md     direction artistique et choix de réalisme
```

## Modifier le contenu

- **Textes, contact** : `src/content/brand.ts`. Les champs de contact vides s’affichent « à compléter ».
- **Projets** : `src/content/projects.ts` (ordre, textes, livrables, palette, projets mis en avant, section UI/UX).
- **Images** : `scripts/media.py` lit les fichiers sources, les recadre si besoin et écrit `public/work/<slug>/NN.webp` et `src/content/media.json`. Une fiche projet affiche ses images dans l’ordre de ce fichier.

Chaque projet s’ouvre dans une fiche à l’adresse `#projet/<slug>` (lien partageable, touche Échap pour fermer).

## Trois niveaux de rendu

| Niveau | Pour qui | Ce qui change |
| --- | --- | --- |
| `high` | ordinateur avec souris ou pavé tactile | copie de la scène en pleine résolution pour la transparence, profondeur de champ, vignettage |
| `low` | téléphones, tablettes, petites machines | transparence native de three.js, sans post-traitement |
| image | navigateur sans WebGL | `public/hero/poster.webp` et `poster-mobile.webp` |

Pour tester : `?tier=high`, `?tier=low` ou `?webgl=0` dans l’adresse. La scène s’arrête quand l’accueil n’est plus à l’écran.

## À compléter avant la mise en ligne

- Coordonnées de contact (email, WhatsApp, Behance, LinkedIn) dans `brand.ts`.
- Années des projets à confirmer.
- ZaLaMa : les écrans annotés de l’audit restent hors du site tant que le client n’a pas donné son accord.
- Andy : le brand book montré est composé en GT Sectra et GT America en version d’essai ; acheter les licences avant de publier.
- Photos personnelles après la séance studio.

## Plus tard

- Espace Musique et espace Montage vidéo (emplacements déjà réservés sur la page). Le prototype musical « Le Sillon » est gardé dans l’historique git (commit `fe2a94e`).
- Contenus dans Sanity et hébergement sur Vercel.
