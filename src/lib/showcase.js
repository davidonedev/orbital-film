/**
 * Campos de imagem do site. Cada "slot" tem um nome de arquivo.
 *  - Fotos reais: coloque em src/assets/trabalhos/<slot>.jpg  (ver LEIA-ME.md lá)
 *  - Sem foto real, usa-se a imagem de exemplo (fallback) de src/assets/placeholders.
 */
const real = import.meta.glob('../assets/trabalhos/*.{jpg,jpeg,png,webp,avif}', { eager: true, query: '?url', import: 'default' })
const examples = import.meta.glob('../assets/placeholders/*.jpg', { eager: true, query: '?url', import: 'default' })

const base = (p) => p.split('/').pop().replace(/\.[^.]+$/, '')
const realBy = Object.fromEntries(Object.entries(real).map(([p, u]) => [base(p), u]))
const exampleBy = Object.fromEntries(Object.entries(examples).map(([p, u]) => [base(p), u]))

/** Devolve a foto real do slot, ou o exemplo. `isReal` diz se já foi trocada. */
export function slot(id, fallback) {
  return { src: realBy[id] ?? exampleBy[fallback], isReal: id in realBy }
}
export const hasReal = (id) => id in realBy

/** Trabalhos: empresas, portas de vidro, janelas e carros. */
export const works = [
  { id: 'porta-de-vidro', label: 'Portas de vidro', tag: 'Empresas', fallback: 'porta-vidro-2', cls: 'col-span-2 row-span-2 lg:col-span-7' },
  { id: 'janelas', label: 'Janelas', tag: 'Casas e empresas', fallback: 'porta-vidro-1', cls: 'lg:col-span-5' },
  { id: 'vitrine', label: 'Vitrines', tag: 'Comércio', fallback: 'porta-vidro-3', cls: 'lg:col-span-5' },
  { id: 'fachada', label: 'Fachadas', tag: 'Empresas', fallback: 'fachada-vidro', cls: 'lg:col-span-4' },
  { id: 'carro-1', label: 'Carros', tag: 'Automotivo', fallback: 'carro-pelicula-1', cls: 'lg:col-span-4' },
  { id: 'carro-2', label: 'Carros', tag: 'Automotivo', fallback: 'carro-pelicula-2', cls: 'col-span-2 lg:col-span-4' },
]

/** Instagram: 6 quadros. `href` opcional = link do post (se vazio, abre o perfil). */
const igFallbacks = ['carro-pelicula-1', 'porta-vidro-1', 'fachada-vidro', 'carro-pelicula-2', 'porta-vidro-3', 'porta-vidro-2']
export const instagramPosts = igFallbacks.map((fallback, i) => ({ id: `instagram-${i + 1}`, fallback, href: '' }))
