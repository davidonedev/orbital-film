# Orbital Film — Design System (tema claro)

Fonte da verdade: bloco `@theme` em [src/index.css](src/index.css). Página viva: `/#/design-system`.

## Direção
Comunicação visual de oficina: **papel quente + tinta preta + amarelo da logo chapado**.
A logo foi desenhada para fundo escuro, então topo e rodapé são em `ink`; o miolo é claro.

## Princípios (o que evita a cara de template/IA)
- Amarelo sempre **chapado**: sem gradiente, brilho, blur ou sombra colorida.
- Cantos de 4–6px; sem pílulas, sem cartões todos iguais, sem ícones em quadradinhos.
- Estrutura por **filetes e tabelas**, não por caixas.
- Foto manda: legenda **embaixo** da imagem, nunca em overlay com gradiente.
- Um destaque amarelo por tela; texto sempre em `ink` sobre amarelo.
- Movimento curto e funcional (≤ 0,8s). Sem loop decorativo.

## Cor
| Token | Valor | Uso |
|---|---|---|
| `brand-500` | `#ffd000` | Primária (extraída da logo): botões, faixas, destaques |
| `brand-hover` / `brand-pressed` | `#ecbf00` / `#d3a600` | Estados do botão primário: passar o mouse e clicar (sempre mais escuros, mesmo amarelo) |
| `paper` / `paper-2` | `#f6f3ea` / `#ece7d8` | Fundo / faixas alternadas |
| `ink` / `ink-2` | `#151413` / `#2b2926` | Texto, topo, rodapé, contato |
| `muted` | `#5b584f` | Texto secundário (≈6:1 sobre paper) |
| `flame` / `sky` | `#f97e01` / `#1e6fd9` | Apoio (FILM / foco) |
| `ok` / `danger` | `#1f7a3d` / `#c62828` | Feedback |

## Tipografia
- Títulos: **Barlow Condensed 800**, caixa alta (`.display`), entrelinha 0,92.
- Texto: **Barlow**, 18px, linha ~1,55.

## Componentes (`src/components/ui`)
`Button` (primary, dark, outline, outline-light) · `SectionHead` · `Stars` · `Icon` · `Reveal`.

## Imagens (campos para fotos reais)
Cada foto tem um nome fixo. Coloque o arquivo em `src/assets/trabalhos/` com esse nome e ele substitui a imagem de exemplo.
Lista em `src/assets/trabalhos/LEIA-ME.md`; configuração em `src/lib/showcase.js`. Créditos dos exemplos: `src/assets/placeholders/CREDITS.md`.
