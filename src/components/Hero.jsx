import { useRef } from 'react'
import Icon from './ui/Icon'
import Button from './ui/Button'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { site } from '../lib/site'
import { HeroBackdrop } from './ServiceArt'

export default function Hero() {
  const root = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.hero-line > span', { yPercent: 105, duration: 1, stagger: 0.08 })
      .from('[data-hero]', { autoAlpha: 0, y: 14, duration: 0.8, stagger: 0.08 }, '-=0.7')
  }, { scope: root })

  return (
    <section ref={root} aria-labelledby="hero-title" className="relative overflow-hidden">
      {/* fundo: desenhos técnicos dos serviços, quase transparentes */}
      <HeroBackdrop />

      <div className="wrap relative py-[clamp(4.5rem,10vw,8rem)] text-center">
        <div className="mx-auto max-w-[980px]">
          <h1 id="hero-title" className="display text-[clamp(3.2rem,8.4vw,7.5rem)]">
            <span className="hero-line block overflow-hidden pb-[0.04em]"><span className="block">Menos sol.</span></span>
            <span className="hero-line block overflow-hidden pb-[0.04em]"><span className="block">Mais conforto.</span></span>
            <span className="hero-line block overflow-hidden pb-[0.04em]"><span className="inline-block bg-brand-500 px-[0.12em]">Desde 2013.</span></span>
          </h1>
          <p data-hero className="mx-auto mt-8 max-w-[38em] text-[1.2rem] text-ink-2">
            Insulfilm para carros, comércios, empresas e casas: vidros, portas de vidro e janelas. Envelopamento e acabamento interno em Hortolândia. Película bem aplicada, sem bolhas e dentro da lei.
          </p>
          <div data-hero className="mt-9 flex flex-wrap justify-center gap-3">
            <Button href={site.whatsapp} variant="dark"><Icon name="whatsapp" className="size-[18px]" />Pedir orçamento</Button>
            <Button href="#simulador" variant="outline">Testar no carro 3D <Icon name="arrow" className="size-[18px]" /></Button>
          </div>
        </div>
      </div>

      <div className="relative bg-ink text-white">
        <dl className="wrap grid grid-cols-2 lg:grid-cols-[0.8fr_1fr_1.5fr_1.2fr]">
          {facts.map((f, i) => {
            const body = (
              <>
                <dt className="display text-[clamp(1.5rem,2.6vw,2.25rem)] leading-none text-brand-500">{f.big}</dt>
                <dd className="mt-1.5 text-[0.95rem] text-white/70">{f.small}</dd>
              </>
            )
            const cls = `px-5 py-6 first:pl-0 max-lg:odd:pl-0 ${i ? 'lg:border-l lg:border-white/15' : ''} ${i % 2 ? 'max-lg:border-l max-lg:border-white/15' : ''} ${i > 1 ? 'max-lg:border-t max-lg:border-white/15' : ''}`
            return f.href
              ? <a key={f.big} href={f.href} target="_blank" rel="noopener" className={`${cls} transition-colors hover:bg-white/5`}>{body}</a>
              : <div key={f.big} className={cls}>{body}</div>
          })}
        </dl>
      </div>
    </section>
  )
}

const facts = [
  { big: '2013', small: 'ano em que começamos' },
  { big: '5,0', small: '57 avaliações no Google', href: site.googleReviews },
  { big: 'Carros, casas e empresas', small: 'vidros, portas e janelas' },
  { big: 'Hortolândia – SP', small: 'atendimento com hora marcada' },
]
