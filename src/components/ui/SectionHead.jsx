import Reveal from './Reveal'

/** Cabeçalho de seção: filete grosso com rótulo, título em condensada e apoio à direita. */
export default function SectionHead({ label, title, id, children }) {
  return (
    <div className="mb-12 md:mb-16">
      <Reveal className="border-b-2 border-ink pb-3 text-sm font-bold uppercase tracking-[0.14em]">{label}</Reveal>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
        <Reveal as="h2" id={id} className="display text-[clamp(2.75rem,6.2vw,5.25rem)]">{title}</Reveal>
        {children && <Reveal as="p" className="max-w-[42ch] text-lg text-muted">{children}</Reveal>}
      </div>
    </div>
  )
}
