import type { Metadata, Viewport } from 'next'
import { Fragment_Mono, Imbue, Mona_Sans } from 'next/font/google'
import { KD_BLUE, KD_PRO, KD_SET, KD_VIEWBOX } from '@/content/kd'
import { CITY, COUNTRY, NAME, ROLE, STUDIO } from '@/content/brand'
import 'lenis/dist/lenis.css'
import './globals.css'

// Three voices, each with one job (see docs/DIRECTION.md, « Typographie »):
// Mona Sans draws the structure (the set square), Imbue says the feeling (one word at a time),
// Fragment Mono measures (numbers, labels, graduations). 163 KB in all, Latin only.
const sans = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--font-sans', display: 'swap' })
const serif = Imbue({ subsets: ['latin'], axes: ['opsz'], variable: '--font-serif', display: 'swap' })
const mono = Fragment_Mono({ subsets: ['latin'], weight: '400', variable: '--font-mono', display: 'swap' })

const icon =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-120 -120 ${KD_VIEWBOX + 240} ${KD_VIEWBOX + 240}"><rect x="-120" y="-120" width="${KD_VIEWBOX + 240}" height="${KD_VIEWBOX + 240}" rx="360" fill="#0b0b0c"/><path d="${KD_SET}" fill="${KD_BLUE}"/><path d="${KD_PRO}" fill="#efede8"/></svg>`,
  )

export const metadata: Metadata = {
  title: `${NAME} — ${ROLE} à ${CITY}`,
  description: `${NAME} (${STUDIO}), designer graphique et UI/UX à ${CITY}, ${COUNTRY}. Identités visuelles et interfaces : Veru, Andy, ZaLaMa, BEM Conakry, Souffle Vital…`,
  icons: { icon: [{ url: icon, type: 'image/svg+xml' }] },
  openGraph: {
    title: `${NAME} — ${ROLE}`,
    description: `Identités visuelles et interfaces, du premier trait jusqu'au dernier écran. ${CITY}, ${COUNTRY}.`,
    type: 'website',
    locale: 'fr_FR',
  },
}

export const viewport: Viewport = {
  themeColor: '#0b0b0c',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
}

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: NAME,
  jobTitle: ROLE,
  worksFor: { '@type': 'Organization', name: STUDIO },
  address: { '@type': 'PostalAddress', addressLocality: CITY, addressCountry: 'GN' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${sans.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
