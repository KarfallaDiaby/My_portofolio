# kardi.

Portfolio immersif de Karfalla Diaby. Concept « Le Sillon » : on plonge du disque entier jusqu'à l'intérieur d'un sillon, et chaque projet est un morceau gravé.

## Lancer le projet

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # export statique dans out/
npm run build:preview  # export avec chemins relatifs (servable depuis n'importe quel dossier)
npm run typecheck
```

## Stack

- Next.js 16 (App Router, export statique), React 19, TypeScript
- Three.js, React Three Fiber, drei, postprocessing
- GSAP pour les transitions, zustand pour l'état
- Web Audio (boucles procédurales, lecture à vitesse variable pour le scratch)

## Organisation

```
app/                    layout, page, styles globaux
src/content/            textes de marque et liste des morceaux (projets)
src/state/store.ts      état de l'expérience (phase, face, son) et valeurs live
src/audio/              génération des boucles et moteur audio (scratch, analyse des basses)
src/experience/         scène 3D : shaders du vinyle, caméra, textures, transitions
src/ui/Interface.tsx    interface : chargement, entrée, titres, carte du morceau, curseur
scripts/relativize.mjs  rend l'export statique portable
docs/AUDIT.md           audit du prototype précédent face aux références
```

## Commandes

| Geste | Action |
| --- | --- |
| Molette, glisser vertical, Entrée | Plonger, puis avancer dans le sillon |
| Glisser horizontal | Scratcher |
| F | Retourner le disque (face A / face B) |
| Espace | Lecture / pause |
| Échap | Remonter |

## Provisoire

- La musique est générée dans le navigateur en attendant la vraie bande originale.
- Les textes des projets et le mot-marque « kardi » sont à valider.
