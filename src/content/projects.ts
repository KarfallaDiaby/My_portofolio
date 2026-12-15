import media from './media.json'

export interface Media { src: string; thumb: string; w: number; h: number; alt: string }
export type Kind = 'identite' | 'uiux'

export interface Project {
  slug: string
  title: string
  year: string
  kind: Kind[]
  disciplines: string[]
  summary: string
  intro: string[]
  deliverables: string[]
  palette: { name?: string; hex: string }[]
  /** index (in media) of the cover image */
  cover: number
  /**
   * The card of the project on the column: landscape 16:9, 1600 × 900 px (a brand book
   * slide). Without it, the column shows the cover: cropped to 16:9 when it is close to it,
   * whole on the colour of the identity otherwise.
   */
  card?: Media
  /** background of the cover frame, taken from the identity */
  tone: string
  featured?: boolean
  /** extra note shown on the case page */
  note?: string
  /** how the project is shown in the Interfaces (UI/UX) section */
  ui?: { title: string; text: string; media: number[] }
  media: Media[]
}

const m = media as Record<string, Media[]>

// Years come from the dates of the source files: to confirm.
export const PROJECTS: Project[] = [
  {
    slug: 'veru',
    title: 'Veru',
    year: '2026',
    kind: ['identite', 'uiux'],
    disciplines: ['Identité visuelle', 'Brand book', 'Interface'],
    summary: "L’infrastructure de confiance du commerce numérique.",
    intro: [
      "Veru vérifie chaque vendeur, contrôle chaque produit et protège chaque transaction. L’identité devait inspirer confiance sans jamais dramatiser.",
      "Le symbole réunit une coche et une boîte en un seul signe, construit dans une grille de 7 × 7. Autour de lui, un système complet : trois versions du logo, un sceau de vérification, une palette pensée jusqu’aux nuances d’interface, deux typographies, un motif et une direction photo.",
    ],
    deliverables: [
      'Logo, symbole et grille de construction',
      'Sceau « Verified for you by Veru »',
      "Palette et nuances d’interface, contrastes vérifiés",
      'Typographies Chakra Petch et Barlow',
      'Motif, iconographie, direction photo',
      'Applications : app, objets, papeterie, réseaux, colis',
    ],
    palette: [
      { name: 'Bleu Veru', hex: '#0040E9' },
      { name: 'Marine', hex: '#00135A' },
      { name: 'Lime', hex: '#D9FE0C' },
      { name: 'Aqua', hex: '#BBFBFA' },
      { name: 'Glacier', hex: '#EEFBFF' },
      { name: 'Gris', hex: '#C2CBCC' },
    ],
    cover: 0,
    tone: '#00135A',
    featured: true,
    note: 'Brand book en version 0.9.',
    ui: {
      title: "Une confiance qui se lit à l’écran",
      text: "Le système de Veru descend jusqu’à l’interface : nuances pensées pour l’écran, contrastes vérifiés, icône d’application et ses découpes.",
      media: [12, 7, 10],
    },
    media: m['veru'],
  },
  {
    slug: 'andy',
    title: 'Andy',
    year: '2026',
    kind: ['identite'],
    disciplines: ['Identité visuelle', 'Brand book', 'Kit réseaux'],
    summary: "La signature d’un réalisateur, du carton d’ouverture aux réseaux.",
    intro: [
      "Alim Aliue Andy réalise des clips et des films, de la Guinée vers le monde. Il lui fallait une signature, pas une société de production : une marque qui se pose sur chaque image sans jamais lui voler la vedette.",
      "Tout part de sa philosophie, « Less, but better ». Une étoile à quatre branches dont le long bras horizontal dit le mouvement, un wordmark en italique, une signature circulaire « Directed by Andy » qui ouvre chaque clip. Autour, un système pensé pour la vidéo : fenêtre 2.39, point rouge, grain et repères de cadrage.",
    ],
    deliverables: [
      'Logo, étoile et lockups',
      'Signature « Directed by Andy »',
      'Palette noir, blanc, gris et rouge signal',
      'Typographies GT Sectra et GT America',
      'Langage visuel : flou de mouvement, grain, cadre',
      'Brand book de 35 pages',
      'Kit réseaux, overlays vidéo, cartons et papeterie',
    ],
    palette: [
      { name: 'Black', hex: '#000000' },
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Grey 01', hex: '#B5B5B5' },
      { name: 'Grey 02', hex: '#EDEDED' },
      { name: 'Neon red', hex: '#F50311' },
    ],
    cover: 0,
    tone: '#0A0A0A',
    featured: true,
    media: m['andy'],
  },
  {
    slug: 'zalama',
    title: 'ZaLaMa',
    year: '2026',
    kind: ['uiux', 'identite'],
    disciplines: ['UI/UX', 'Design system', 'Audit'],
    summary: 'Une seule identité pour trois interfaces.',
    intro: [
      "ZaLaMa vit sur trois surfaces : l’application mobile des employés, le portail des partenaires et l’administration. Avec le temps, chacune avait pris ses propres couleurs, ses propres boutons, ses propres mots.",
      "Un audit d’identité complet remet tout à plat : inventaire des fondations, des composants et des statuts, matrices de cohérence, captures annotées écran par écran. Il débouche sur des tokens unifiés et un plan de migration.",
    ],
    deliverables: [
      'Audit de cohérence des trois interfaces',
      'Inventaire des fondations, composants et statuts',
      'Captures annotées',
      'Tokens unifiés et plan de migration',
      "Icône d’application",
    ],
    palette: [
      { name: 'Bleu ZaLaMa', hex: '#0524DD' },
      { hex: '#0450E1' },
      { hex: '#0F0EA7' },
    ],
    cover: 0,
    tone: '#0524DD',
    featured: true,
    note: "Les écrans complets seront publiés avec l’accord du client.",
    ui: {
      title: 'Une seule identité pour trois interfaces',
      text: "Audit de cohérence de l’application mobile, du portail partenaire et de l’administration : fondations, composants et statuts passés au crible, puis des tokens unifiés et un plan de migration.",
      media: [2, 1, 0],
    },
    media: m['zalama'],
  },
  {
    slug: 'bem-conakry',
    title: 'BEM Conakry',
    year: '2026',
    kind: ['identite'],
    disciplines: ['Campagne', 'Social media', 'Print'],
    summary: "La rentrée 2026, du fil Instagram jusqu’au mur de l’école.",
    intro: [
      'Pour la rentrée 2026, la campagne devait tenir sur des dizaines de formats : carrousels par programme, journée portes ouvertes, recrutement, papeterie, dossier de candidature.',
      "La réponse tient en une charte et une boîte à outils. Les mêmes pièces, assemblées à l’infini, pour que chaque visuel se reconnaisse au premier coup d'œil.",
    ],
    deliverables: [
      'Charte de campagne et boîte à outils',
      'Carrousels par programme',
      'Journée portes ouvertes, du process au print',
      'Visuels de recrutement et de communauté',
      'Cartes de visite et papeterie',
      'Dossier de candidature',
    ],
    palette: [{ hex: '#F91139' }, { hex: '#B9112F' }, { hex: '#C4B69F' }],
    cover: 0,
    tone: '#F91139',
    featured: true,
    media: m['bem-conakry'],
  },
  {
    slug: 'souffle-vital',
    title: 'Souffle Vital',
    year: '2025',
    kind: ['identite'],
    disciplines: ['Identité visuelle', 'Communication'],
    summary: "Deux traits qui s’enlacent pour former une croix.",
    intro: [
      "Le symbole de Souffle Vital dessine une croix avec deux traits qui s’enlacent, l’un bleu, l’autre vert.",
      "L’identité existe en version verticale, horizontale et symbole seul. Elle se prolonge sur l’enseigne, dans les espaces intérieurs, sur l’icône d’application et sur les supports de sensibilisation : flyers, quiz, infographies, badges et invitations.",
    ],
    deliverables: [
      'Logo et déclinaisons du symbole',
      'Enseigne et signalétique intérieure',
      "Icône d’application",
      'Flyers, quiz, infographies, badges, invitations',
    ],
    palette: [{ hex: '#3044DD' }, { hex: '#07E249' }],
    cover: 0,
    tone: '#3044DD',
    featured: true,
    media: m['souffle-vital'],
  },
  {
    slug: 'dinimba-donnuts',
    title: 'Dinimba Donnuts',
    year: '2026',
    kind: ['identite'],
    disciplines: ['Identité visuelle', 'Packaging'],
    summary: 'Une marque gourmande, du badge au gobelet.',
    intro: [
      'Un badge rond, des lettres rondes et une palette chocolat : Dinimba Donnuts se reconnaît avant même de se lire.',
      "Le système se décline sur les gobelets et les stickers, jusqu’aux planches d’impression prêtes pour la production.",
    ],
    deliverables: ['Logo et badge', 'Recherches typographiques', 'Gobelet', 'Stickers et planche d’impression'],
    palette: [{ hex: '#6E3F1E' }, { hex: '#D97610' }, { hex: '#E06A80' }],
    cover: 0,
    tone: '#D97610',
    media: m['dinimba-donnuts'],
  },
  {
    slug: 'ahmana',
    title: 'AHMANA Multiservice',
    year: '2025',
    kind: ['identite'],
    disciplines: ['Identité visuelle'],
    summary: "La coupe d’un tronc d’arbre et une étoile en forme de A.",
    intro: [
      "Le logo puise sa force dans la coupe d’un tronc d’arbre, symbole naturel du village. Chaque strate représente une couche de culture, d’histoire et de savoir, comme la diversité des services réunis par Ahmana.",
      "La forme en étoile, qui dessine un A, évoque l’orientation et l’ouverture. Le système comprend une palette, un motif, les typographies Momo Trust et Satoshi, et ses applications : store, application, textile, gobelet, sac.",
    ],
    deliverables: ['Logo et philosophie', 'Couleurs et motif', 'Typographies Momo Trust et Satoshi', 'Applications et merchandising'],
    palette: [{ hex: '#522B1B' }, { hex: '#F19E40' }, { hex: '#C75130' }],
    cover: 4,
    tone: '#522B1B',
    media: m['ahmana'],
  },
  {
    slug: 'diamila-market',
    title: 'Diamila Market',
    year: '2025',
    kind: ['identite'],
    disciplines: ['Identité visuelle'],
    summary: 'Un panier, une calebasse et des ailes.',
    intro: [
      "Le logo de Diamila Market combine un panier moderne, une calebasse traditionnelle et des ailes. Il dit l’alliance entre authenticité africaine et innovation, la richesse des produits guinéens et l’ouverture vers le monde.",
      'Le système réunit quatre couleurs, un motif triangulaire, les typographies Makalo et Satoshi, et des déclinaisons merchandising.',
    ],
    deliverables: ['Logo et philosophie', 'Couleurs et motif', 'Typographies Makalo et Satoshi', 'Merchandising'],
    palette: [{ hex: '#AE0316' }, { hex: '#FF6400' }, { hex: '#8CC74F' }, { hex: '#003122' }],
    cover: 0,
    tone: '#AE0316',
    media: m['diamila-market'],
  },
  {
    slug: '58prod',
    title: '58Prod',
    year: '2025',
    kind: ['identite'],
    disciplines: ['Logo'],
    summary: 'Un écusson traversé par une onde sonore.',
    intro: [
      "Pour ce studio de production, le chiffre 58 prend place dans un écusson, traversé par une onde sonore.",
      'Le logo existe en versions horizontale, verticale et symbole seul, sur fond clair comme sur fond sombre.',
    ],
    deliverables: ['Logo et symbole', 'Versions horizontale et verticale', 'Présentation'],
    palette: [{ hex: '#128AB2' }, { hex: '#124563' }],
    cover: 0,
    tone: '#124563',
    media: m['58prod'],
  },
  {
    slug: 'empire-events',
    title: 'Empire Events',
    year: '2025',
    kind: ['identite'],
    disciplines: ['Logo'],
    summary: 'Une couronne construite en blocs.',
    intro: [
      "Le symbole d’Empire Events assemble des blocs géométriques en couronne, posés sur une base solide.",
      'Déclinaisons horizontale et verticale, en positif et en négatif.',
    ],
    deliverables: ['Logo et symbole', 'Versions horizontale et verticale'],
    palette: [{ hex: '#111111' }, { hex: '#FFFFFF' }],
    cover: 0,
    tone: '#111111',
    media: m['empire-events'],
  },
]

export const FEATURED = PROJECTS.filter(p => p.featured)
export const UIUX = PROJECTS.filter(p => p.ui)
export const bySlug = (slug: string) => PROJECTS.find(p => p.slug === slug)
