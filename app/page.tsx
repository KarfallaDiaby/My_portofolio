import Experience from '@/experience/Experience'
import { FULL_NAME, TAGLINE, CITY } from '@/content/brand'
import { TRACKS } from '@/content/tracks'

export default function Page() {
  return (
    <main>
      <Experience />
      {/* readable, indexable copy of the content for search engines and screen readers */}
      <div className="sr">
        <h1>{FULL_NAME}</h1>
        <p>{TAGLINE} {CITY}.</p>
        <h2>Face A</h2>
        <ul>{TRACKS.a.map(t => <li key={t.id}>{t.title} : {t.kind}</li>)}</ul>
        <h2>Face B</h2>
        <ul>{TRACKS.b.map(t => <li key={t.id}>{t.title} : {t.kind}</li>)}</ul>
      </div>
    </main>
  )
}
