import { Backdrop } from '@/ui/Backdrop'
import { Intro } from '@/ui/Intro'
import { Header } from '@/ui/Header'
import { Hero } from '@/ui/Hero'
import { Work } from '@/ui/Work'
import { About, Contact, Footer, Interfaces, Soon } from '@/ui/Sections'
import { Hud } from '@/ui/Hud'
import { CaseOverlay } from '@/ui/CaseOverlay'
import { Cursor } from '@/ui/Cursor'
import { Site } from '@/ui/Site'

export default function Page() {
  return (
    <>
      <a className="skip" href="#travaux">
        Aller aux projets
      </a>
      <Backdrop />
      <Header />
      <main>
        <Hero />
        <About />
        <Work />
        <Interfaces />
        <Soon />
        <Contact />
      </main>
      <Footer />
      <Hud />
      <CaseOverlay />
      <Cursor />
      <Intro />
      <Site />
    </>
  )
}
