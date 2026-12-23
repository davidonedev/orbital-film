import { useRef } from 'react'
import SectionHead from './ui/SectionHead'
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from '../lib/gsap'
import { slot, works } from '../lib/showcase'

export default function Showcase() {
  const ref = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.set('[data-work]', { autoAlpha: 0, y: 24 })
    ScrollTrigger.batch('[data-work]', {
      start: 'top 94%', once: true,
      onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, overwrite: true }),
    })
  }, { scope: ref })

  return (
    <section ref={ref} id="trabalhos" aria-labelledby="work-title" className="pb-[clamp(4.5rem,10vw,8rem)]">
      <div className="wrap">
        <SectionHead label="Trabalhos" id="work-title" title="Empresas, portas, janelas e carros." />
        <div className="grid auto-rows-[290px] grid-cols-2 gap-x-4 gap-y-8 sm:auto-rows-[330px] lg:grid-cols-12 lg:auto-rows-[300px]">
          {works.map((w) => {
            const { src } = slot(w.id, w.fallback)
            return (
              <figure key={w.id} data-work className={`group flex min-h-0 flex-col ${w.cls}`}>
                <div className="min-h-0 flex-1 overflow-hidden rounded-sm bg-paper-2">
                  <img src={src} alt={`${w.label} com insulfilm`} loading="lazy" decoding="async"
                    className="size-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]" />
                </div>
                <figcaption className="mt-3 flex items-baseline justify-between gap-3 border-b border-ink/25 pb-2">
                  <span className="display text-xl">{w.label}</span>
                  <span className="text-sm text-muted">{w.tag}</span>
                </figcaption>
              </figure>
            )
          })}
        </div>
      </div>
    </section>
  )
}
