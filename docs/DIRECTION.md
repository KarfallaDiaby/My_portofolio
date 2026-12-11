# Direction artistique

## Signature

- Le nom en entier, **Karfalla Diaby**, accompagné d’un seul signe : le monogramme KD. Le K est une équerre bleue, le D un rapporteur blanc ; ensemble ils forment un quart de rapporteur entaillé.
- Studio : **KD Design**, Conakry.
- Le logo se décline partout de la même façon : petit dans l’en-tête et l’onglet, en très grand dans le pied de page.

## Ton

Rigoureux et chaleureux à la fois : la précision du dessin technique, avec du rythme et de la culture. Phrases courtes, au présent, sans jargon. Pas de superlatifs.

## Couleurs

| Rôle | Valeur |
| --- | --- |
| Papier | `#efede8` |
| Encre | `#141414` |
| Bleu KD | `#5271ff` |
| Nuit (section Interfaces) | `#0e0e0f` |
| Quadrillage du papier | sienne, `rgb(200, 106, 60)` à faible opacité |

## Typographie

- **Anybody** (axe de largeur variable) pour les titres : serrée pour l’affirmation, large et en italique bleue pour le « feeling ».
- **Geist** pour le texte courant.
- **Geist Mono** pour les légendes techniques, les cotes et les repères.

## La scène d’accueil : choix de réalisme

L’objectif est une photo produit crédible, pas une illustration 3D.

- **Caméra** : champ de 24°, l’équivalent d’un objectif d’environ 100 mm, légèrement plongeante (22° depuis la verticale), le monogramme décalé à droite pour laisser la place au titre.
- **Lumière** : une fenêtre en haut à gauche (lumière principale), une boîte à lumière en bande au-dessus et derrière, placée exactement là où la caméra voit son reflet : c’est elle qui dessine le reflet diagonal sur l’acrylique. Des bandes fines accrochent les biseaux.
- **Exposition** : le papier reste juste sous l’épaule du tone mapping (Khronos PBR Neutral). Plus clair, la compression écraserait les lignes du quadrillage vues à travers le bleu.
- **Équerre (K)** : acrylique bleu transparent, indice 1,49, 3,5 mm d’épaisseur, absorption de Beer-Lambert vers le bleu KD. On voit le quadrillage et le tracé au graphite à travers.
- **Rapporteur (D)** : acrylique blanc satiné, en partie diffusant, qui laisse deviner le papier.
- **Ombres** : un contact serré et une ombre douce décalée dans le sens de la lumière. L’ombre de l’équerre est teintée de bleu et plus légère, comme sous une vraie pièce transparente.
- **Papier** : quadrillage millimétré, fibres en relief, tracé de construction du monogramme, cotes et notes manuscrites.
- **Crayon** : corps laqué noir, marquage doré, virole en laiton. Il roule sur ses pans quand on fait défiler la page. Il est masqué sur téléphone, où il passerait sous l’en-tête.
- **Textures** : tout est dessiné en canvas au chargement, rien n’est téléchargé.

## Interaction

- Glisser une pièce la soulève (ombre qui s’étale), la relâcher la pose avec un petit claquement ; posée sur l’autre pièce, elle reste dessus.
- Au défilement, les pièces s’écartent et la caméra se redresse.
- Le reflet de la lumière suit légèrement la souris, comme dans une vraie pièce.
- Les sons sont coupés par défaut.

## Performance

- Rendu `high` réservé aux ordinateurs ; `low` sur téléphone ; image fixe sans WebGL.
- La scène ne tourne que quand l’accueil est à l’écran.
- Respect de `prefers-reduced-motion` : pas d’intro animée ni de mouvement au défilement.
