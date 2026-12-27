import { useRef } from 'react'
import SectionHead from './ui/SectionHead'
import Button from './ui/Button'
import Icon from './ui/Icon'
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from '../lib/gsap'
import { site, waLink } from '../lib/site'

const films = [
  { name: 'Profissional', years: 2, level: 0.2, text: 'Ótimo custo-benefício para o dia a dia.' },
  { name: 'Carbon e Titanium', years: 5, level: 0.5, text: 'Mais durabilidade e acabamento premium.' },
  { name: 'Nanocerâmica', years: 10, level: 1, text: 'A linha mais avançada, feita para durar.', best: true },
]

export default function Films() {
  const ref = useRef(null)
  useGSAP(() => {
    const rows = gsap.utils.toArray('[data-film]')
    if (prefersReducedMotion()) { rows.forEach((r) => (r.querySelector('[data-bar]').style.transform = `scaleX(${r.dataset.level})`)); return }
    gsap.set(rows, { autoAlpha: 0, y: 20 })
    gsap.set('[data-bar]', { scaleX: 0 })
    ScrollTrigger.create({
      trigger: ref.current.querySelector('[data-films]'), start: 'top 82%', once: true,
      onEnter: () => {
        const tl = gsap.timeline()
        rows.forEach((r, i) => {
          const num = r.querySelector('[data-years]'), end = +num.dataset.years, o = { v: 0 }
          tl.to(r, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, i * 0.12)
            .to(r.querySelector('[data-bar]'), { scaleX: +r.dataset.level, duration: 1.2, ease: 'expo.out' }, i * 0.12 + 0.1)
            .to(o, { v: end, duration: 1, ease: 'power2.out', onUpdate: () => (num.textContent = Math.round(o.v)) }, i * 0.12 + 0.1)
        })
      },
    })
  }, { scope: ref })

  return (
    <section ref={ref} id="peliculas" aria-labelledby="films-title" className="py-[clamp(4.5rem,10vw,8rem)]">
      <div className="wrap">
        <SectionHead label="Nossas películas" id="films-title" title="Escolha pelo tempo de proteção.">
          Os mesmos modelos para carros, portas de vidro, janelas, comércios e empresas.
        </SectionHead>

        <div data-films className="border-b-2 border-ink">
          {films.map((f) => (
            <article key={f.name} data-film data-level={f.level}
              className={`grid items-center gap-x-10 gap-y-4 border-t-2 border-ink py-8 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)_minmax(0,1.1fr)] ${f.best ? 'bg-brand-500 shadow-[-20px_0_0_var(--color-brand-500),20px_0_0_var(--color-brand-500)]' : ''}`}>
              <div>
                <h3 className="display text-[clamp(1.9rem,3vw,2.6rem)]">{f.name}</h3>
                <p className={`mt-2 ${f.best ? 'text-ink' : 'text-muted'}`}>{f.text}</p>
                {f.best && <span className="mt-3 inline-block rounded-sm bg-ink px-2.5 py-1 text-xs font-bold uppercase tracking-[0.1em] text-brand-500">Mais completa</span>}
              </div>
              <div className="flex items-baseline gap-3">
                <span data-years={f.years} className="display text-[clamp(5rem,9vw,8rem)] leading-[0.8] tabular-nums">{f.years}</span>
                <span className="display text-3xl">anos</span>
              </div>
              <div className={`h-3 overflow-hidden rounded-sm ${f.best ? 'bg-ink/20' : 'bg-ink/10'}`} aria-hidden="true">
                <i data-bar className="block h-full origin-left bg-ink" style={{ transform: `scaleX(${f.level})` }} />
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
          <p className="max-w-[58ch] text-lg">
            <b className="font-bold">Aplicamos em:</b> carros, portas de vidro, janelas, comércios, empresas e casas.
          </p>
          <Button href={waLink('Olá, Orbital Film! Qual película é a ideal para mim?')} variant="dark"><Icon name="whatsapp" className="size-[18px]" />Qual é a ideal para mim?</Button>
        </div>
        <p className="mt-6 max-w-[70ch] text-sm text-muted">
          Nos vidros de carro seguimos a Resolução Contran nº 960/2022: mínimo de 70% de luz no para-brisa e nas laterais dianteiras. Confirme o ideal para o seu veículo com a nossa equipe.
        </p>
      </div>
    </section>
  )
}
