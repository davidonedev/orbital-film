import Icon from './Icon'

/** Estrelas amarelas sobre uma plaquinha preta (legível no papel claro). */
export default function Stars({ size = 'size-3.5', label }) {
  return (
    <span className="inline-flex gap-0.5 rounded-sm bg-ink px-2 py-1.5 text-brand-500" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      {Array.from({ length: 5 }, (_, i) => <Icon key={i} name="star" className={size} />)}
    </span>
  )
}
