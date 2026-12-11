import { Header } from '@/ui/Header'
import { Hero } from '@/ui/Hero'
import { About, Contact, Footer, Index, Interfaces, Selected, Soon } from '@/ui/Sections'
import { CaseOverlay } from '@/ui/CaseOverlay'
import { Cursor } from '@/ui/Cursor'
import { Site } from '@/ui/Site'

export default function Page() {
  return (
    <>
      <a className="skip" href="#selection">
        Aller aux projets
      </a>
      <Header />
      <main>
        <Hero />
        <div className="sheet">
          <About />
          <Selected />
          <Index />
          <Interfaces />
          <Soon />
          <Contact />
        </div>
      </main>
      <Footer />
      <CaseOverlay />
      <Cursor />
      <Site />
    </>
  )
}
