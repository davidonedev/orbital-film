import SectionHead from './ui/SectionHead'
import Reveal from './ui/Reveal'

const steps = [
  { n: '1', title: 'Orçamento', text: 'Mande o modelo do carro ou as medidas do vidro pelo WhatsApp. Explicamos as opções de película e os valores.' },
  { n: '2', title: 'Escolha', text: 'Você escolhe o tom e a linha da película com ajuda da equipe, sempre respeitando o que a lei permite.' },
  { n: '3', title: 'Aplicação', text: 'Limpeza completa do vidro e aplicação em ambiente limpo e organizado, com acabamento rente à borracha.' },
  { n: '4', title: 'Entrega', text: 'Conferimos o resultado com você e explicamos os cuidados dos primeiros dias, como esperar para baixar os vidros.' },
]

export default function Process() {
  return (
    <section id="processo" aria-labelledby="proc-title" className="py-[clamp(4.5rem,10vw,8rem)]">
      <div className="wrap">
        <SectionHead label="Como funciona" id="proc-title" title="Quatro passos até a entrega.">
          Sem surpresa no preço e sem pressa na aplicação.
        </SectionHead>
        <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 0.06} className="border-t-4 border-ink pt-5">
              <span className="display text-7xl leading-none text-brand-600 [-webkit-text-stroke:2px_var(--color-ink)]">{s.n}</span>
              <h3 className="display mt-6 text-3xl">{s.title}</h3>
              <p className="mt-3 text-muted">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
