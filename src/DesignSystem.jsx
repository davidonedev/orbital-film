import logo from './assets/logo-orbital-film.png'
import Button from './components/ui/Button'
import Stars from './components/ui/Stars'
import Icon from './components/ui/Icon'

const brand = [['50', '#fffbe0'], ['100', '#fff4b0'], ['200', '#ffec7a'], ['300', '#ffe347'], ['400', '#ffd91f'], ['500', '#ffd000'], ['600', '#e0b600'], ['700', '#a88700'], ['800', '#6e5800'], ['900', '#3d3200'], ['950', '#1f1900']]
const neutrals = [['paper', '#f6f3ea', 'fundo'], ['paper-2', '#ece7d8', 'faixas'], ['ink', '#151413', 'texto e blocos'], ['ink-2', '#2b2926', 'texto de apoio'], ['muted', '#5b584f', 'texto secundário']]
const support = [['flame', '#f97e01', 'FILM'], ['sky', '#1e6fd9', 'foco/links'], ['ok', '#1f7a3d', 'sucesso'], ['danger', '#c62828', 'erro']]

function Block({ title, desc, children }) {
  return (
    <section className="border-t-2 border-ink py-12">
      <h2 className="display text-4xl">{title}</h2>
      {desc && <p className="mt-2 max-w-[62ch] text-muted">{desc}</p>}
      <div className="mt-8">{children}</div>
    </section>
  )
}
function Swatch({ name, hex, note }) {
  return (
    <div>
      <div className="h-16 rounded-sm border border-ink/20" style={{ background: hex }} />
      <div className="mt-2 text-sm font-semibold">{name}{note && <span className="font-normal text-muted"> · {note}</span>}</div>
      <div className="font-mono text-xs text-muted">{hex}</div>
    </div>
  )
}

export default function DesignSystem() {
  return (
    <>
      <header className="bg-ink">
        <div className="wrap flex h-[68px] items-center justify-between">
          <img src={logo} alt="Orbital Film" className="h-11 w-auto" />
          <Button href="#topo" variant="outline-light" size="sm">← Voltar ao site</Button>
        </div>
      </header>
      <div className="wrap pb-24 pt-14">
        <h1 className="display text-[clamp(3.5rem,8vw,7rem)]">Design system <span className="bg-brand-500 px-[0.1em]">Orbital Film</span></h1>
        <p className="mt-6 max-w-[62ch] text-lg text-muted">
          Direção: comunicação visual de oficina — papel quente, tinta preta, amarelo da logo sempre <b className="text-ink">chapado</b>.
          Fonte da verdade: bloco <code className="bg-paper-2 px-1.5">@theme</code> em <code className="bg-paper-2 px-1.5">src/index.css</code>.
        </p>

        <Block title="Princípios" desc="O que mantém o site com cara de projeto feito à mão, e não de template.">
          <ul className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
            {['Amarelo só chapado: nada de gradiente, brilho ou blur.', 'Cantos de 4–6px. Sem pílulas e sem cartões idênticos.', 'Estrutura por filetes e tabelas, não por caixas.', 'Um destaque amarelo por tela. Texto sempre em tinta sobre amarelo.', 'Foto real manda: legenda embaixo da imagem, nunca por cima.', 'Movimento curto e funcional (≤ 0,8s). Sem animação decorativa em loop.'].map((t) => (
              <li key={t} className="border-t border-ink/25 pt-3">{t}</li>
            ))}
          </ul>
        </Block>

        <Block title="Cor de marca" desc="Amarelo Orbital #FFD000 (500), extraído da logo. Sobre amarelo, o texto é sempre ink.">
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {brand.map(([n, h]) => <Swatch key={n} name={`brand-${n}`} hex={h} note={n === '500' ? 'primária' : undefined} />)}
          </div>
        </Block>
        <Block title="Papel e tinta" desc="A logo é feita para fundo escuro: por isso o topo e o rodapé são em ink.">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">{neutrals.map(([n, h, note]) => <Swatch key={n} name={n} hex={h} note={note} />)}</div>
        </Block>
        <Block title="Apoio e feedback" desc="Uso pontual.">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">{support.map(([n, h, note]) => <Swatch key={n} name={n} hex={h} note={note} />)}</div>
        </Block>

        <Block title="Tipografia" desc="Barlow Condensed 800 em caixa alta (eco da logo) para títulos; Barlow para texto, 18px.">
          <div className="grid gap-5">
            <div className="display text-[clamp(3rem,7vw,6rem)]">Menos sol. Mais conforto.</div>
            <div className="display text-4xl">Título de seção</div>
            <div className="display text-2xl">Título de item</div>
            <p className="max-w-[62ch] text-lg">Corpo 18px. Insulfilm para carros, comércios, empresas e casas, com aplicação sem bolhas e dentro da lei.</p>
            <p className="text-muted">Texto secundário em muted.</p>
          </div>
        </Block>

        <Block title="Botões" desc="Retangulares, 6px de raio, sem sombra. Botão primário: normal #ffd000, hover #ecbf00, clique #d3a600.">
          <div className="flex flex-wrap items-center gap-3">
            <Button><Icon name="whatsapp" className="size-[18px]" />Primário</Button>
            <Button variant="dark">Escuro</Button>
            <Button variant="outline">Contorno <Icon name="arrow" className="size-[18px]" /></Button>
            <Button size="sm">Pequeno</Button>
            <span className="rounded-md bg-ink p-3"><Button variant="outline-light" size="sm">Contorno claro</Button></span>
          </div>
        </Block>

        <Block title="Componentes de página" desc="Cabeçalho de seção (filete + rótulo), tabela de películas, lista de serviços, legenda de foto, estrelas.">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="border-b-2 border-ink pb-3 text-sm font-bold uppercase tracking-[0.14em]">Rótulo de seção</div>
            <div className="flex items-center gap-4"><Stars size="size-4" label="5 estrelas" /><span className="text-muted">Estrelas sobre plaquinha ink</span></div>
            <div className="border-t-2 border-ink bg-brand-500 px-5 py-6"><span className="display text-3xl">Linha em destaque</span></div>
            <figure><div className="h-24 rounded-sm bg-paper-2" /><figcaption className="mt-3 flex justify-between border-b border-ink/25 pb-2"><span className="display text-xl">Legenda</span><span className="text-sm text-muted">Categoria</span></figcaption></figure>
          </div>
        </Block>

        <Block title="Imagens" desc="Campos para fotos reais: src/assets/trabalhos/ (nomes em LEIA-ME.md). Sem foto real, entra a imagem de exemplo.">
          <p className="text-muted">Config em <code className="bg-paper-2 px-1.5">src/lib/showcase.js</code>.</p>
        </Block>
      </div>
    </>
  )
}
