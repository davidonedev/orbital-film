import { useRef } from 'react'
import Button from './ui/Button'
import Icon from './ui/Icon'
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from '../lib/gsap'
import { site } from '../lib/site'
import { slot, instagramPosts } from '../lib/showcase'

/** Faixa amarela chapada: divulga o Instagram. As 6 fotos vêm dos campos instagram-1…6. */
export default function Instagram() {
  const ref = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.set('[data-ig]', { autoAlpha: 0, y: 16 })
    ScrollTrigger.batch('[data-ig]', {
      start: 'top 95%', once: true,
      onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06, overwrite: true }),
    })
  }, { scope: ref })

  return (
    <section ref={ref} id="instagram" aria-labelledby="ig-title" className="bg-brand-500 py-[clamp(4rem,9vw,7rem)]">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr]">
        <div>
          <h2 id="ig-title" className="display text-[clamp(3rem,6.5vw,5.5rem)]">Acompanhe nossos trabalhos no Instagram.</h2>
          <a href={site.instagram} target="_blank" rel="noopener" className="mt-6 inline-flex items-center gap-2 text-xl font-bold underline decoration-2 underline-offset-4">
            <Icon name="instagram" className="size-6" />{site.instagramHandle}
          </a>
          <div className="mt-8"><Button href={site.instagram} variant="dark"><Icon name="instagram" className="size-[18px]" />Seguir no Instagram</Button></div>
        </div>
        <ul className="grid grid-cols-3 gap-2 sm:gap-3">
          {instagramPosts.map((p, i) => {
            const { src } = slot(p.id, p.fallback)
            return (
              <li key={p.id} data-ig>
                <a href={p.href || site.instagram} target="_blank" rel="noopener" aria-label={`Ver no Instagram: publicação ${i + 1}`}
                  className="group relative block aspect-square overflow-hidden rounded-sm bg-ink">
                  <img src={src} alt="" loading="lazy" decoding="async" className="size-full object-cover transition-[transform,opacity] duration-500 ease-out-expo group-hover:scale-105 group-hover:opacity-80" />
                  <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Icon name="instagram" className="size-8 text-white" />
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
