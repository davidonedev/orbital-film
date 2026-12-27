import Reveal from './ui/Reveal'
import Button from './ui/Button'
import Icon from './ui/Icon'
import { site } from '../lib/site'

function Row({ icon, title, sub, href }) {
  const Tag = href ? 'a' : 'div'
  return (
    <Tag {...(href ? { href, ...(href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {}) } : {})}
      className="flex items-start gap-4 border-t border-white/20 pt-5 text-white/70 transition-colors duration-150 [a&]:hover:text-white">
      <Icon name={icon} className="mt-0.5 size-6 text-brand-500" />
      <span><b className="block text-xl font-semibold text-white">{title}</b>{sub}</span>
    </Tag>
  )
}

export default function Contact() {
  return (
    <section id="contato" aria-labelledby="contact-title" className="bg-ink text-white">
      <div className="grid lg:grid-cols-2">
        <Reveal className="flex flex-col gap-10 px-[max(1.5rem,calc((100vw-1240px)/2))] py-[clamp(4rem,8vw,6.5rem)] lg:pr-16">
          <h2 id="contact-title" className="display text-[clamp(3rem,6vw,5.25rem)]">Vamos deixar seu carro <span className="text-brand-500">mais fresco?</span></h2>
          <div className="grid gap-5">
            <Row icon="pin" href={site.mapsPlace} title={site.address} sub={site.addressLine2} />
            <Row icon="phone" href={site.tel} title={site.phone} sub="Telefone e WhatsApp" />
            <Row icon="instagram" href={site.instagram} title={site.instagramHandle} sub="Veja nossos trabalhos" />
            <Row icon="clock" title="Atendimento com hora marcada" sub="Chame no WhatsApp para agendar" />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href={site.whatsapp}><Icon name="whatsapp" className="size-[18px]" />Chamar no WhatsApp</Button>
            <Button href={site.mapsRoute} variant="outline-light">Como chegar</Button>
          </div>
        </Reveal>
        <div className="min-h-[420px] bg-paper-2">
          <iframe title="Mapa: Orbital Film em Hortolândia" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={site.mapsEmbed}
            className="size-full min-h-[420px] border-0" />
        </div>
      </div>
    </section>
  )
}
