import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'

/** Entrada ao rolar: fade + subida curta (16px). Respeita prefers-reduced-motion. */
export default function Reveal({ as: Tag = 'div', delay = 0, y = 16, children, ...props }) {
  const ref = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.from(ref.current, {
      autoAlpha: 0, y, delay, duration: 0.7, ease: 'power3.out',
      scrollTrigger: { trigger: ref.current, start: 'top 92%', once: true },
    })
  }, { scope: ref })
  return <Tag ref={ref} {...props}>{children}</Tag>
}
