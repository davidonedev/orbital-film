# Orbital Film

Site da Orbital Film (Hortolândia – SP) em **React + Vite + Tailwind CSS v4 + GSAP**.

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # produção (dist/)
```

- Design system: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) · página viva em `/#/design-system`
- Tokens: bloco `@theme` em `src/index.css`
- Conteúdo/links: `src/lib/site.js`

## Simulador 3D (seção "Veja a película no seu carro")
- Motor: `src/three/studio.js` (garagem procedural + carro glTF + película nos vidros).
- Películas e níveis (G35/G20/G5): `src/lib/films.js`.
- Carros: lista em `src/lib/model3d.js`; arquivos em `public/models/` (como adicionar um carro: `public/models/CREDITS.md`).
