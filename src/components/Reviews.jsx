import SectionHead from './ui/SectionHead'
import Reveal from './ui/Reveal'
import Stars from './ui/Stars'
import Button from './ui/Button'
import Icon from './ui/Icon'
import { site } from '../lib/site'

const reviews = [
  { name: 'Sabrina O.', text: 'Ótimo serviço, atendimento bom, preço camarada! Super indico!' },
  { name: 'Claudinei B.', text: 'Serviço de qualidade e atendimento top, recomendo muito.' },
  { name: 'Matheus B.', text: 'Top, serviço de qualidade. Recomendo.' },
]

export default function Reviews() {
  return (
    <section id="avaliacoes" aria-labelledby="rev-title" className="bg-paper-2 py-[clamp(4.5rem,10vw,8rem)]">
      <div className="wrap">
        <SectionHead label="Avaliações no Google" id="rev-title" title="Quem aplicou, recomenda.">
          Trechos de avaliações públicas deixadas por clientes no Google Maps.
        </SectionHead>
        <div className="grid gap-10 lg:grid-cols-3 lg:gap-0">
          {reviews.map((r, i) => (
            <Reveal as="figure" key={r.name} delay={i * 0.06} className={`flex flex-col gap-6 lg:px-8 ${i ? 'lg:border-l-2 lg:border-ink' : 'lg:pl-0'}`}>
              <Stars size="size-4" label="5 estrelas" />
              <blockquote className="text-[1.6rem] font-medium leading-[1.2] tracking-[-0.01em]">“{r.text}”</blockquote>
              <figcaption className="mt-auto text-base text-muted"><b className="font-bold text-ink">{r.name}</b> · Google Maps</figcaption>
            </Reveal>
          ))}
        </div>
        <div className="mt-12">
          <Button href={site.googleReviews} variant="outline">Ver as 57 avaliações <Icon name="arrow" className="size-[18px]" /></Button>
        </div>
      </div>
    </section>
  )
}
