import type { Metadata, Viewport } from 'next'
import { Anybody, Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const display = Anybody({ subsets: ['latin'], axes: ['wdth'], variable: '--f-display', display: 'swap' })
const text = Geist({ subsets: ['latin'], variable: '--f-text', display: 'swap' })
const mono = Geist_Mono({ subsets: ['latin'], variable: '--f-mono', display: 'swap' })

export const metadata: Metadata = {
  title: 'kardi. Karfalla Diaby',
  icons: { icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%23070605'/%3E%3Ccircle cx='32' cy='32' r='22' fill='none' stroke='%23D6A45C' stroke-opacity='.35' stroke-width='1.5'/%3E%3Ccircle cx='32' cy='32' r='15' fill='none' stroke='%23D6A45C' stroke-opacity='.35' stroke-width='1.5'/%3E%3Ccircle cx='32' cy='32' r='9' fill='%23D6A45C'/%3E%3Ccircle cx='32' cy='32' r='2' fill='%23070605'/%3E%3C/svg%3E" },
  description: 'Karfalla Diaby, créatif à Conakry. Un portfolio qui s’écoute : chaque projet est un morceau gravé dans un disque.',
  other: {
    'claude:search': "Portfolio immersif en 3D où l'on plonge, du disque entier jusqu'à l'intérieur d'un sillon de vinyle, avec une bande-son qui réagit au scratch. On défile pour avancer le long du sillon, on glisse pour scratcher et on retourne le disque pour passer d'une face sombre et dorée à une face claire façon microscope.",
  },
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#070605' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-face="b" className={`${display.variable} ${text.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
