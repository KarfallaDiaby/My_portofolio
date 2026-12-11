# Audit franc : le prototype face aux références

Regard de développeur front-end, sans complaisance. L'objectif est de savoir pourquoi le premier prototype (platine 3D) ne tenait pas la comparaison avec Active Theory, Lusion, Unseen, Samsy ou Bruno Simon, et ce que la nouvelle version change.

## Ce que font les références

| Studio | Ce qui les place au-dessus | Ce qu'on en retient |
| --- | --- | --- |
| Active Theory | Une seule idée de mise en scène, tenue de bout en bout. Shaders maison, post-traitement léger, transitions qui racontent quelque chose. | Une idée forte vaut mieux que dix effets. |
| Lusion | Matières crédibles (verre, métal, liquide), lumière soignée, interaction physique au curseur. | La matière et la lumière font le « premium ». |
| Unseen | Typographie énorme et mobile, caméra qui voyage à travers les échelles. | Le texte fait partie de la scène, pas une couche posée dessus. |
| Samsy | Univers procédural, tout est généré, rien n'est un modèle téléchargé. | Un monde qui a sa propre logique. |
| Bruno Simon | On manipule, on joue, la réponse est immédiate et physique. | L'interaction doit être un geste, pas un bouton. |

## Le prototype précédent, point par point

1. **Idée trop littérale.** Une platine posée sur un fond. On montre un objet, on ne fait pas vivre une expérience. Aucune référence ne fait ça.
2. **Matériaux de série.** Primitives Three.js et matériaux standard. Le disque se lisait gris et plastique, sans profondeur de sillon.
3. **Aucun shader maison, aucun post-traitement.** C'est exactement ce qui sépare un site « 3D » d'un site de studio.
4. **Une seule position de caméra.** Pas de voyage, pas de changement d'échelle, donc pas de récit.
5. **Typographie générique.** Inter Tight et Instrument Serif : propres, mais vues partout. Rien de signé.
6. **Mise en page de gabarit.** Titre à gauche, objet à droite, boutons en bas. Ça ressemble à une landing page.
7. **Son de synthé basique.** L'idée du scratch était bonne, la matière sonore ne l'était pas.

Verdict honnête : un bon démonstrateur technique, pas une identité.

## Ce que change « Le Sillon »

- **Une idée, une mise en scène.** On part du disque entier et on plonge, d'un seul geste, jusqu'à l'intérieur d'un sillon, à hauteur de diamant. Chaque projet est un morceau gravé, qu'on parcourt en avançant dans le sillon.
- **Un vrai shader.** Un seul matériau dessine le disque à toutes les échelles : spirale réelle, profil en V, modulation latérale (la « musique »), grain de pressage, et une vibration pilotée en direct par les basses.
- **Deux faces, deux matières.** Face B : vinyle noir brillant qui reflète un studio doré. Face A : rendu de microscope électronique, blanc, arêtes lumineuses. On retourne le disque avec un fondu circulaire.
- **Anti-crénelage par niveau de détail.** Les détails fins s'effacent avant de scintiller pendant la plongée.
- **Typographie qui bouge avec le son.** Anybody, police variable en largeur : les titres s'élargissent sur les basses. Geist pour le texte, Geist Mono pour les relevés.
- **Logo écrit.** « kardi. » avec un point qui est un minuscule disque qui tourne.
- **Le geste avant le bouton.** Molette ou glisser vertical pour plonger et avancer, glisser horizontal pour scratcher (la musique ralentit et repart à l'envers), F pour retourner, Échap pour remonter.

## Ce qui reste à faire pour atteindre le niveau visé

- Une vraie bande originale (kora, balafon, amapiano), composée ou licenciée, à la place des boucles provisoires.
- Les pages projet (« notes de pochette ») avec images et vidéos, gérées dans Sanity.
- Les photos du shoot studio, intégrées comme pochettes.
- Un réglage fin des performances sur Android d'entrée de gamme, et un mode réduit pour les machines sans WebGL.
