/**
 * Carros do simulador 3D e o crédito exigido pela licença de cada modelo.
 * Para adicionar um carro: gere o .glb em public/models/ (comando em public/models/CREDITS.md)
 * e acrescente um item aqui. `flip: true` inverte frente/traseira caso a detecção automática erre.
 */
const BY_NC_SA = { license: 'CC BY-NC-SA 4.0', licenseUrl: 'http://creativecommons.org/licenses/by-nc-sa/4.0/' }
const DDIAZ = { author: 'Ddiaz Design', authorUrl: 'https://sketchfab.com/ddiaz-design' }

export const cars = [
  {
    // Volvo convertido sem marcas (emblemas e letreiros removidos) — exibido como carro genérico
    id: 'sedan', label: 'Sedã', file: 'models/volvo-s90.glb',
    title: 'Volvo S90 Recharge (Free)',
    url: 'https://sketchfab.com/3d-models/volvo-s90-recharge-free-9462b07c10244fd4a28d86846dc9e3a9',
    author: 'lazercar', authorUrl: 'https://sketchfab.com/lazercar',
    license: 'CC BY 4.0', licenseUrl: 'http://creativecommons.org/licenses/by/4.0/',
  },
  {
    id: 'golf', label: 'Golf', file: 'models/golf-r32.glb',
    title: '2002 Volkswagen Golf R32 Mk4',
    url: 'https://sketchfab.com/3d-models/2002-volkswagen-golf-r32-mk4-57fa4f06ba3e4eb09572796a4d76f546',
    ...DDIAZ, ...BY_NC_SA,
  },
  {
    id: 'virtus', label: 'Virtus', file: 'models/vw-virtus.glb',
    title: '2021 Volkswagen Virtus 1.6 MSI Highline',
    url: 'https://sketchfab.com/3d-models/2021-volkswagen-virtus-16-msi-highline-328ee7248bac40f1a4b11b30cface7aa',
    ...DDIAZ, ...BY_NC_SA,
  },
  {
    id: 'dolphin', label: 'Dolphin', file: 'models/byd-dolphin.glb',
    title: '2024 BYD Dolphin',
    url: 'https://sketchfab.com/3d-models/2024-byd-dolphin-e8f3cf54c0e545b1b290d7a55ca77fca',
    ...DDIAZ, ...BY_NC_SA,
  },
  {
    id: 'seagull', label: 'Seagull', file: 'models/byd-seagull.glb', flip: true, // detecção automática da frente erra neste modelo
    title: '2024 BYD Seagull',
    url: 'https://sketchfab.com/3d-models/2024-byd-seagull-7ffd92188fcd43429545e5e0b12c416c',
    ...DDIAZ, ...BY_NC_SA,
  },
  {
    id: 'sealu', label: 'Seal U', file: 'models/byd-seal-u.glb',
    title: '2024 BYD Seal U DM-i',
    url: 'https://sketchfab.com/3d-models/2024-byd-seal-u-dm-i-e3a2ef09dcc547ccafe1687328ec05f0',
    ...DDIAZ, ...BY_NC_SA,
  },
]

export const carById = (id) => cars.find((c) => c.id === id) ?? cars[0]
