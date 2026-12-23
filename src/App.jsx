import { useEffect, useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import FilmStudio from './components/FilmStudio'
import Films from './components/Films'
import Services from './components/Services'
import Showcase from './components/Showcase'
import Instagram from './components/Instagram'
import Process from './components/Process'
import Reviews from './components/Reviews'
import Contact from './components/Contact'
import Footer from './components/Footer'
import WhatsAppFab from './components/WhatsAppFab'
import DesignSystem from './DesignSystem'

/** Rota mínima por hash: #/design-system abre a página do design system. */
const isDS = () => window.location.hash.startsWith('#/design-system')

export default function App() {
  const [ds, setDs] = useState(isDS)
  useEffect(() => {
    const on = () => setDs(isDS())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  if (ds) return <DesignSystem />
  return (
    <>
      <Nav />
      <main id="topo">
        <Hero />
        <FilmStudio />
        <Films />
        <Services />
        <Showcase />
        <Instagram />
        <Process />
        <Reviews />
        <Contact />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  )
}
