/**
 * Películas do simulador 3D — as mesmas 3 linhas da seção "Nossas películas".
 * A linha define o acabamento (cor, reflexo, iridescência); o nível (G) define o quanto escurece.
 * Valores ilustrativos.
 */
export const films = [
  { id: 'profissional', name: 'Profissional', years: 2, text: 'Ótimo custo-benefício para o dia a dia.', tint: '#1c1f22', metalness: 0, iridescence: 0 },
  { id: 'carbon', name: 'Carbon e Titanium', years: 5, text: 'Mais durabilidade e acabamento premium.', tint: '#111213', metalness: 0.35, iridescence: 0 },
  {
    id: 'nano', name: 'Nanocerâmica', years: 10, text: 'A linha mais avançada, feita para durar.', tint: '#214327', metalness: 0.1, iridescence: 0.1,
    // tons verdes da tabela de níveis da nanocerâmica (cores medidas sobre fundo branco)
    byLevel: {
      g35: { tint: '#506754', opacity: 0.55 },
      g20: { tint: '#214327', opacity: 0.8 },
      g5: { tint: '#021c03', opacity: 0.97 },
    },
  },
]

/** Níveis de escurecimento: quanto menor o G, menos luz passa. */
export const levels = [
  { id: 'g35', label: 'G35', opacity: 0.24, text: 'O mais claro: só uma sombra escura, dá para ver bem o interior.' },
  { id: 'g20', label: 'G20', opacity: 0.62, text: 'Intermediário: escuro, mas ainda dá para ver um pouco lá dentro.' },
  { id: 'g5', label: 'G5', opacity: 0.97, text: 'O mais escuro: não dá para ver nada lá dentro.' },
]
export const defaultLevel = 'g20'

/** Vidro original, sem película. */
export const clearGlass = { id: 'none', name: 'Sem película', text: 'Vidro original do carro.', tint: '#bcd3dc', opacity: 0.16, metalness: 0, iridescence: 0 }

export const filmById = (id) => films.find((f) => f.id === id) ?? null
export const levelById = (id) => levels.find((l) => l.id === id) ?? levels[1]

/** Aparência final do vidro = linha + nível. */
export function glassLook(filmId, levelId) {
  const f = filmById(filmId)
  if (!f) return clearGlass
  const l = levelById(levelId)
  const o = f.byLevel?.[l.id] ?? {} // linha pode ter tom/escurecimento próprio por nível
  return { id: `${f.id}-${l.id}`, tint: o.tint ?? f.tint, opacity: o.opacity ?? l.opacity, metalness: f.metalness, iridescence: f.iridescence }
}

/** Pontos de foco do carro (os mesmos nomes que o motor 3D usa). */
export const views = [
  { id: 'overview', label: 'Visão geral' },
  { id: 'front', label: 'Para-brisa' },
  { id: 'right', label: 'Lado direito' },
  { id: 'left', label: 'Lado esquerdo' },
  { id: 'rear', label: 'Vidro traseiro' },
]
