import logo from '../assets/logo-orbital-film.png'
import Button from './ui/Button'
import Icon from './ui/Icon'
import { navLinks, site } from '../lib/site'

/** Barra preta fixa: a logo foi desenhada para fundo escuro, então ela vive aqui. */
export default function Nav() {
  return (
    <header className="sticky top-0 z-50 bg-ink">
      <div className="wrap flex h-[68px] items-center justify-between gap-6">
        <a href="#topo" aria-label="Orbital Film — início" className="shrink-0">
          <img src={logo} alt="Orbital Film — Since 2013" width="720" height="240" className="h-11 w-auto" />
        </a>
        <nav aria-label="Seções" className="hidden gap-8 md:flex">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href}
              className="text-[0.95rem] font-medium text-white/75 transition-colors duration-150 hover:text-brand-500">
              {l.label}
            </a>
          ))}
        </nav>
        <Button href={site.whatsapp} size="sm">
          <Icon name="whatsapp" className="size-[18px]" />
          Orçamento
        </Button>
      </div>
    </header>
  )
}
