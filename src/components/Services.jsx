import SectionHead from './ui/SectionHead'
import Icon from './ui/Icon'
import Reveal from './ui/Reveal'
import { waLink } from '../lib/site'

const services = [
  { title: 'Insulfilm automotivo', tag: 'Mais pedido', text: 'Películas para todos os vidros do carro, incluindo as linhas Titanium e Carbon. Reduz o calor e o brilho do sol, protege o interior e deixa o visual mais limpo. Aplicação sem bolhas e com chancela.' },
  { title: 'Insulfilm para empresas e casas', text: 'Portas de vidro, janelas, fachadas e vitrines de comércios, empresas e residências: conforto térmico, privacidade e proteção contra o sol.' },
  { title: 'Envelopamento', text: 'Mude a cor ou o acabamento do carro e proteja a pintura original, sem tinta e com possibilidade de remoção.' },
  { title: 'Revestimento de volante', text: 'Volante gasto ou descascado volta a ter pegada firme e aparência de novo.' },
  { title: 'Remoção de chuva ácida', text: 'Tiramos as manchas de chuva ácida do vidro e devolvemos a visibilidade, principalmente à noite e com chuva.' },
  { title: 'Reforma de alto-falantes', text: 'Recuperamos alto-falantes com o som falhando ou distorcido, sem precisar trocar o conjunto.' },
]

export default function Services() {
  return (
    <section id="servicos" aria-labelledby="serv-title" className="pb-[clamp(4.5rem,10vw,8rem)]">
      <div className="wrap">
        <SectionHead label="Serviços" id="serv-title" title="Do vidro ao volante.">
          Atendemos carros, casas e empresas. Cada serviço começa com uma conversa para entender o que você precisa.
        </SectionHead>
        <ul className="border-b-2 border-ink">
          {services.map((s) => (
            <Reveal as="li" key={s.title}>
              <a href={waLink(`Olá, Orbital Film! Gostaria de um orçamento de: ${s.title}.`)} target="_blank" rel="noopener"
                className="group grid items-center gap-x-10 gap-y-2 border-t-2 border-ink py-7 transition-[background-color,box-shadow] duration-150 hover:bg-brand-500 hover:shadow-[-20px_0_0_var(--color-brand-500),20px_0_0_var(--color-brand-500)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto]">
                <h3 className="display text-[clamp(1.8rem,2.8vw,2.5rem)]">
                  {s.title}
                  {s.tag && <span className="ml-3 inline-block -translate-y-1 rounded-sm bg-ink px-2 py-1 align-middle font-sans text-xs font-bold tracking-[0.1em] text-brand-500">{s.tag}</span>}
                </h3>
                <p className="text-muted transition-colors group-hover:text-ink">{s.text}</p>
                <span aria-hidden="true" className="hidden size-11 place-items-center rounded-full border-2 border-ink transition-colors group-hover:bg-ink group-hover:text-brand-500 md:grid">
                  <Icon name="arrow" className="size-5" />
                </span>
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
