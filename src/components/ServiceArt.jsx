/**
 * Desenhos técnicos (linha) dos serviços. Cada peça tem:
 *  - lines: contornos
 *  - glass: vidros (recebem a "película" amarela no cartão)
 * viewBox comum: 0 0 400 260
 */
export const artworks = {
  carro: {
    label: 'Carros',
    note: 'Insulfilm em todos os vidros do veículo.',
    lines: [
      'M28 204 V168 Q28 156 40 153 L98 144 L136 104 Q143 96 154 96 H258 Q270 96 279 104 L322 142 L364 150 Q374 153 374 166 V204 Z',
      'M196 103 V198', 'M170 140 h20', 'M232 140 h20', 'M358 160 h10', 'M12 236 H388',
    ],
    wheels: [[112, 204], [290, 204]],
    glass: ['M104 144 L138 108 Q143 103 150 103 H196 V144 Z', 'M206 103 H256 Q263 103 269 109 L302 144 H206 Z'],
  },
  porta: {
    label: 'Portas de vidro',
    note: 'Lojas, clínicas e escritórios com mais privacidade e menos calor.',
    lines: [
      'M60 20 H340 V240 H60 Z', 'M70 30 H198 V240 H70 Z', 'M202 30 H330 V240 H202 Z',
      'M186 118 V172', 'M214 118 V172', 'M40 240 H360',
    ],
    glass: ['M82 46 H186 V226 H82 Z', 'M214 46 H318 V226 H214 Z'],
  },
  janela: {
    label: 'Janelas',
    note: 'Casas e salas comerciais com controle de sol e claridade.',
    lines: ['M70 24 H330 V214 H70 Z', 'M200 24 V214', 'M70 120 H330', 'M54 214 H346 V232 H54 Z'],
    glass: ['M82 36 H190 V110 H82 Z', 'M210 36 H318 V110 H210 Z', 'M82 130 H190 V204 H82 Z', 'M210 130 H318 V204 H210 Z'],
  },
  vitrine: {
    label: 'Vitrines e fachadas',
    note: 'Visual padronizado para o comércio e proteção do que fica exposto.',
    lines: [
      'M40 30 H360 V240 H40 Z', 'M52 30 L64 8 H336 L348 30', 'M120 8 L112 30', 'M200 8 V30', 'M280 8 L288 30',
      'M28 240 H372', 'M246 78 H336 V240 H246 Z',
    ],
    glass: ['M60 78 H226 V224 H60 Z', 'M258 90 H324 V224 H258 Z'],
  },
}
export const artOrder = ['carro', 'porta', 'janela', 'vitrine']

const stroke = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' }

/** Desenho. `tint` pinta os vidros com a película amarela; sem tint fica só contorno (uso no fundo). */
export function Art({ name, tint = false, strokeWidth = 2.5 }) {
  const a = artworks[name]
  return (
    <g strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke">
      {a.glass.map((d, i) => (
        <path key={`g${i}`} d={d} {...stroke} pathLength="1" data-draw
          {...(tint ? { 'data-tint': '', fill: 'var(--color-brand-500)', fillOpacity: 0.6 } : {})} />
      ))}
      {a.lines.map((d, i) => <path key={`l${i}`} d={d} {...stroke} pathLength="1" data-draw />)}
      {a.wheels?.map(([cx, cy], i) => (
        <g key={`w${i}`} data-draw-group>
          <circle cx={cx} cy={cy} r="32" {...stroke} fill="var(--color-paper)" pathLength="1" data-draw />
          <circle cx={cx} cy={cy} r="13" {...stroke} pathLength="1" data-draw />
        </g>
      ))}
    </g>
  )
}

/** Fundo do hero: desenhos enormes e quase invisíveis, só como textura temática. */
export function HeroBackdrop() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-0 size-full text-ink opacity-[0.06] [&_*]:[vector-effect:non-scaling-stroke]">
      <g transform="translate(-150 150) scale(2.6)"><Art name="carro" strokeWidth={1.5} /></g>
      <g transform="translate(900 -70) scale(1.9)"><Art name="porta" strokeWidth={1.5} /></g>
      {/* cotas de medição, como em desenho técnico */}
      <g fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M900 330 H1480 M900 318 V342 M1480 318 V342" />
        <path d="M850 -40 V400 M838 -40 H862 M838 400 H862" />
      </g>
    </svg>
  )
}
