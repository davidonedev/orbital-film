import { useEffect, useRef, useState } from 'react'
import logoUrl from '../assets/logo-orbital-film.png'
import Button from './ui/Button'
import Icon from './ui/Icon'
import { films, levels, defaultLevel, filmById, levelById, glassLook, clearGlass, views } from '../lib/films'
import { waLink } from '../lib/site'
import { cars, carById } from '../lib/model3d'
import { prefersReducedMotion } from '../lib/gsap'

const BASE = import.meta.env.BASE_URL

/** Amostra de vidro: janela lateral com paisagem ao fundo e a película por cima. */
function GlassSample({ look, uid }) {
  const id = `gs-${uid}`
  return (
    <svg viewBox="0 0 200 110" className="block w-full" aria-hidden="true">
      <defs>
        <clipPath id={id}><path d="M10 104 L40 14 Q44 6 54 6 L182 6 Q192 6 192 16 L192 104 Z" /></clipPath>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5aa7e0" /><stop offset="0.7" stopColor="#bfe3f5" /><stop offset="1" stopColor="#f3e2b8" />
        </linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7b5cff" /><stop offset="0.5" stopColor="#3cc8ff" /><stop offset="1" stopColor="#ffcf4d" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width="200" height="110" fill={`url(#${id}-sky)`} />
        <circle cx="150" cy="34" r="15" fill="#fff6cf" />
        <path d="M0 80 Q40 62 80 76 T160 70 T200 74 V110 H0Z" fill="#6f9a5a" />
        <path d="M0 92 Q60 82 120 92 T200 88 V110 H0Z" fill="#4c7340" />
        <rect width="200" height="110" fill={look.tint} opacity={look.opacity} style={{ transition: 'opacity .35s ease' }} />
        {look.iridescence > 0 && <rect width="200" height="110" fill={`url(#${id}-sheen)`} opacity="0.28" />}
        {look.metalness > 0.2 && <rect width="200" height="110" fill="#9aa3ab" opacity="0.08" />}
        <path d="M60 0 L96 0 L40 110 L4 110Z" fill="#fff" opacity="0.16" />
        <path d="M108 0 L118 0 L62 110 L52 110Z" fill="#fff" opacity="0.1" />
      </g>
      <path d="M10 104 L40 14 Q44 6 54 6 L182 6 Q192 6 192 16 L192 104 Z" fill="none" stroke="#0e0e0f" strokeWidth="6" strokeLinejoin="round" />
    </svg>
  )
}

export default function FilmStudio() {
  const section = useRef(null)
  const stage = useRef(null)
  const engine = useRef(null)
  const spotEls = useRef({})
  const [state, setState] = useState('idle') // idle | loading | ready | error
  const [progress, setProgress] = useState(0)
  const [film, setFilm] = useState('none')
  const [level, setLevel] = useState(defaultLevel)
  const [view, setView] = useState('overview')
  const [spinning, setSpinning] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  const [carId, setCarId] = useState(cars[0].id)
  const [switching, setSwitching] = useState(false)
  const car = carById(carId)

  // carrega o Three.js só quando a seção se aproxima da tela
  useEffect(() => {
    let disposed = false
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting || engine.current) return
      io.disconnect()
      setState('loading')
      try {
        const { createStudio } = await import('../three/studio.js')
        if (disposed) return
        engine.current = createStudio({
          container: stage.current,
          dracoPath: `${BASE}draco/`,
          logoUrl,
          reducedMotion: prefersReducedMotion(),
          onProgress: setProgress,
          onReady: () => { if (!disposed) { setState('ready'); setSwitching(false) } },
          onError: () => !disposed && setState('error'),
          onViewChange: (v) => !disposed && setView(v),
          onRotateChange: (on) => !disposed && setSpinning(on),
        })
        if (!engine.current) setState('error')
        else {
          engine.current.setHotspotElements(spotEls.current)
          engine.current.loadCar(`${BASE}${cars[0].file}`, { flip: cars[0].flip })
        }
      } catch { setState('error') }
    }, { rootMargin: '400px 0px' })
    io.observe(section.current)
    return () => { disposed = true; io.disconnect(); engine.current?.dispose(); engine.current = null }
  }, [])

  const apply = (f, l) => engine.current?.setFilm(glassLook(f, l))
  const choose = (id) => { setFilm(id); apply(id, level) }
  const chooseLevel = (id) => {
    setLevel(id)
    const f = film === 'none' ? films[0].id : film
    if (film === 'none') setFilm(f)
    apply(f, id)
  }
  const focus = (id) => { setView(id); engine.current?.focus(id) }
  const toggleRotate = () => engine.current?.setRotate(!spinning)
  const chooseCar = (id) => {
    if (id === carId || !engine.current) return
    const c = carById(id)
    setCarId(id); setSwitching(true); setProgress(0); setInfoOpen(false)
    engine.current.loadCar(`${BASE}${c.file}`, { flip: c.flip })
  }

  // fecha o crédito com Esc
  useEffect(() => {
    if (!infoOpen) return
    const onKey = (e) => e.key === 'Escape' && setInfoOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [infoOpen])
  const current = filmById(film) ?? clearGlass
  const lv = levelById(level)
  const label = film === 'none' ? current.name : `${current.name} ${lv.label}`

  const picker = (uid, className = '') => {
    const compact = uid === 'd'
    return (
    <div className={className}>
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-white/60">Escolha a película</p>
      <div role="radiogroup" aria-label="Películas" className="grid grid-cols-3 gap-3 lg:grid-cols-1">
        {films.map((f) => {
          const on = f.id === film
          return (
            <button key={f.id} role="radio" aria-checked={on} onClick={() => choose(on ? 'none' : f.id)}
              className={`group relative block rounded-md p-1.5 text-left transition-[background-color,box-shadow,transform] duration-200 active:translate-y-px
                ${on ? 'bg-white/10 shadow-[inset_0_0_0_2px_var(--color-brand-500)]' : 'hover:bg-white/5'}`}>
              <span className={compact ? 'flex items-center gap-3' : 'block'}>
                <span className={compact ? 'w-[112px] shrink-0' : 'block'}><GlassSample look={glassLook(f.id, level)} uid={`${uid}-${f.id}`} /></span>
                <span className={compact ? 'flex min-w-0 flex-col gap-1 pr-6' : 'mt-2 flex items-baseline justify-between gap-2 px-1 pb-0.5'}>
                  <span className="display text-base leading-none text-white sm:text-lg">{f.name}</span>
                  <span className={`text-xs font-semibold ${compact ? '' : 'hidden sm:inline'} ${on ? 'text-brand-500' : 'text-white/55'}`}>{f.years} anos</span>
                </span>
              </span>
              {on && (
                <span className={`absolute grid ${compact ? 'right-2 top-1/2 -translate-y-1/2' : 'right-3 top-3'} size-6 place-items-center rounded-full bg-brand-500 text-ink`}>
                  <svg viewBox="0 0 24 24" className="size-4"><path fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M5 12l5 5 9-10" /></svg>
                </span>
              )}
            </button>
          )
        })}
      </div>
      <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-[0.14em] text-white/60">Nível de escurecimento</p>
      <div role="radiogroup" aria-label="Nível de escurecimento" className="grid grid-cols-3 overflow-hidden rounded-md border border-white/15">
        {levels.map((l, i) => {
          const on = l.id === level
          return (
            <button key={l.id} role="radio" aria-checked={on} onClick={() => chooseLevel(l.id)} title={l.text}
              className={`flex flex-col items-center gap-1.5 py-2.5 transition-colors duration-150 ${i ? 'border-l border-white/15' : ''} ${on ? 'bg-brand-500 text-ink' : 'text-white hover:bg-white/10'}`}>
              <i aria-hidden="true" className="h-2.5 w-8 rounded-sm border border-white/30 bg-[linear-gradient(90deg,#5aa7e0,#bfe3f5)]"
                style={{ boxShadow: `inset 0 0 0 20px rgb(17 18 19 / ${l.opacity})` }} />
              <span className="display text-lg leading-none">{l.label}</span>
            </button>
          )
        })}
      </div>
      <p className="mt-2 min-h-[2.6em] text-xs leading-snug text-white/60">{lv.text}</p>
      <button onClick={() => choose('none')} disabled={film === 'none'}
        className="mt-2 w-full rounded-md border border-white/20 px-3 py-2 text-sm font-semibold text-white/80 transition-colors hover:bg-white/10 disabled:opacity-40">
        Remover película
      </button>
    </div>
    )
  }

  return (
    <section ref={section} id="simulador" aria-labelledby="sim-title" className="bg-ink text-white">

      <div className="wrap pb-10 pt-[clamp(4rem,8vw,6rem)]">
        <div className="border-b-2 border-white pb-3 text-sm font-bold uppercase tracking-[0.14em]">Simulador 3D</div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
          <h2 id="sim-title" className="display text-[clamp(2.75rem,6.2vw,5.25rem)]">Veja a película no seu carro.</h2>
          <p className="max-w-[42ch] text-lg text-white/70">
            Gire o carro, toque nos pontos amarelos para ver cada vidro e escolha a película ao lado.
          </p>
        </div>
      </div>

      {/* palco 3D */}
      <div className="relative h-[clamp(440px,74vh,760px)] w-full overflow-hidden bg-[#151517]">
        <div ref={stage} className="absolute inset-0" />

        {/* pontos de foco no carro */}
        <div className="pointer-events-none absolute inset-0">
          {views.filter((v) => v.id !== 'overview').map((v) => (
            <button key={v.id} ref={(el) => { spotEls.current[v.id] = el }} onClick={() => focus(v.id)}
              aria-label={`Ver ${v.label.toLowerCase()}`} style={{ opacity: 0 }}
              className="group absolute left-0 top-0 flex items-center gap-2 transition-opacity duration-200">
              <span className="relative grid size-7 place-items-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-brand-500/50 motion-reduce:animate-none" />
                <span className="relative size-4 rounded-full border-2 border-ink bg-brand-500" />
              </span>
              <span className="hidden whitespace-nowrap rounded-sm bg-ink/85 px-2 py-1 text-xs font-bold uppercase tracking-[0.08em] text-white group-hover:bg-brand-500 group-hover:text-ink sm:inline">
                {v.label}
              </span>
            </button>
          ))}
        </div>

        {/* carregando / erro */}
        {state !== 'ready' && (
          <div className="absolute inset-0 grid place-items-center bg-[#151517]">
            <div className="text-center">
              {state === 'error' ? (
                <p className="max-w-[30ch] text-white/70">Não foi possível carregar o simulador 3D neste aparelho.</p>
              ) : (
                <>
                  <div className="mx-auto h-1 w-48 overflow-hidden rounded-full bg-white/10">
                    <i className="block h-full origin-left bg-brand-500 transition-transform duration-300" style={{ transform: `scaleX(${progress / 100})` }} />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-white/60">Preparando a garagem… {progress}%</p>
                </>
              )}
            </div>
          </div>
        )}

        {/* atalhos de visão (centralizados no celular/tablet, canto inferior esquerdo no desktop) */}
        <div className="absolute inset-x-0 bottom-0">
          <div className="wrap flex flex-wrap items-center justify-center gap-2 pb-12 lg:justify-start lg:pb-4">
            {/* girar / parar */}
            <button onClick={toggleRotate} aria-pressed={spinning} disabled={state !== 'ready'}
              aria-label={spinning ? 'Parar o giro do carro' : 'Girar o carro'}
              className="inline-flex items-center gap-2 rounded-sm border border-white/25 bg-ink/80 px-3 py-[7px] text-xs font-bold uppercase tracking-[0.08em] text-white transition-colors duration-150 hover:border-brand-500 hover:text-brand-500 disabled:opacity-40">
              {spinning ? (
                <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true"><path fill="currentColor" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" d="M20 12a8 8 0 1 1-2.34-5.66M20 4v4.5h-4.5" /></svg>
              )}
              {spinning ? 'Parar' : 'Girar'}
            </button>
            <span aria-hidden="true" className="mx-1 h-6 w-px bg-white/20" />
            {views.map((v) => (
              <button key={v.id} onClick={() => focus(v.id)} aria-pressed={view === v.id}
                className={`rounded-sm px-3 py-2 text-xs font-bold uppercase tracking-[0.08em] transition-colors duration-150
                  ${view === v.id ? 'bg-brand-500 text-ink' : 'bg-ink/80 text-white hover:bg-ink'}`}>
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {/* seletor de película — lado direito (desktop) */}
        <div className="absolute inset-y-0 right-0 hidden items-center lg:flex">
          <div className="mr-[max(1.5rem,calc((100vw-1240px)/2))] w-[290px] rounded-md bg-ink/85 p-4 shadow-[0_0_0_1px_rgb(255_255_255/0.08)] backdrop-blur-sm">
            {picker('d')}
          </div>
        </div>

        {/* crédito do modelo 3D, discreto (exigido pela licença) */}
        <div className="absolute bottom-3 right-[max(1.5rem,calc((100vw-1240px)/2))] z-10 lg:bottom-4">
          {infoOpen && (
            <>
              <button aria-hidden="true" tabIndex={-1} className="fixed inset-0 cursor-default" onClick={() => setInfoOpen(false)} />
              <div role="dialog" aria-label="Créditos do modelo 3D" className="absolute bottom-full right-0 mb-2 w-[min(280px,calc(100vw-1.5rem))] rounded-md bg-ink/95 p-4 text-xs leading-relaxed text-white/75 shadow-[0_0_0_1px_rgb(255_255_255/0.12)]">
                Modelo 3D baseado em{' '}
                <a className="underline hover:text-white" href={car.url} target="_blank" rel="noopener">{car.title}</a>, por{' '}
                <a className="underline hover:text-white" href={car.authorUrl} target="_blank" rel="noopener">{car.author}</a>, licença{' '}
                <a className="underline hover:text-white" href={car.licenseUrl} target="_blank" rel="noopener">{car.license}</a>.
                Garagem e materiais modificados pela Orbital Film.
              </div>
            </>
          )}
          <button onClick={() => setInfoOpen((o) => !o)} aria-expanded={infoOpen} aria-label="Créditos do modelo 3D"
            className="relative grid size-7 place-items-center rounded-full border border-white/25 bg-ink/60 font-serif text-sm font-bold italic text-white/55 transition-colors hover:border-white/60 hover:text-white">
            i
          </button>
        </div>

        {/* escolha do carro (só aparece quando há mais de um carro) */}
        <div className="absolute inset-x-0 top-4 flex flex-col items-center gap-2 px-14">
          {cars.length > 1 && (
            <div role="radiogroup" aria-label="Modelo do carro" className="flex max-w-full gap-1 overflow-x-auto rounded-sm bg-ink/80 p-1 [scrollbar-width:none]">
              {cars.map((c) => (
                <button key={c.id} role="radio" aria-checked={c.id === carId} onClick={() => chooseCar(c.id)} disabled={state !== 'ready'}
                  className={`shrink-0 rounded-sm px-3 py-1.5 text-xs font-bold uppercase tracking-[0.08em] transition-colors duration-150 disabled:opacity-60
                    ${c.id === carId ? 'bg-brand-500 text-ink' : 'text-white hover:bg-white/10'}`}>
                  {c.label}
                </button>
              ))}
            </div>
          )}
          <p className="pointer-events-none hidden text-xs font-semibold uppercase tracking-[0.14em] text-white/45 sm:block">
            {switching ? `Trocando de carro… ${progress}%` : 'Arraste para girar'}
          </p>
        </div>
      </div>

      {/* seletor no celular/tablet */}
      <div className="wrap pt-6 lg:hidden">{picker('m')}</div>

      <div className="wrap flex flex-wrap items-center justify-between gap-4 pb-[clamp(3.5rem,7vw,5rem)] pt-6">
        <p className="max-w-[60ch] text-white/75" aria-live="polite">
          <b className="text-white">{label}.</b> {current.text}{film !== 'none' && <> {lv.text}</>}{' '}
          <span className="text-white/45">Simulação ilustrativa. Pela Resolução Contran 960/2022, o para-brisa e as laterais dianteiras precisam deixar passar no mínimo 70% da luz; a equipe indica o tom certo para cada vidro.</span>
        </p>
        <Button href={waLink(film === 'none' ? 'Olá, Orbital Film! Quero um orçamento de insulfilm.' : `Olá, Orbital Film! Quero um orçamento com a película ${label}.`)}>
          <Icon name="whatsapp" className="size-[18px]" />{film === 'none' ? 'Pedir orçamento' : `Quero a ${label}`}
        </Button>
      </div>
    </section>
  )
}

