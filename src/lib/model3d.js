/**
 * Carros do simulador 3D e o crédito exigido pela licença de cada modelo.
 * Só entram modelos com licença que permite uso comercial (ex.: CC BY ou CC0), com marcas removidas.
 * Para adicionar um carro: gere o .glb em public/models/ (comando em public/models/CREDITS.md)
 * e acrescente um item aqui. `flip: true` inverte frente/traseira caso a detecção automática erre.
 * Com mais de um carro na lista, o seletor de carros aparece sozinho no simulador.
 */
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
    // SUV de desenho genérico (sem marca); pintura e luzes alteradas na conversão
    id: 'suv', label: 'SUV', file: 'models/suv.glb',
    title: 'MMC Generic Small SUV Car',
    url: 'https://sketchfab.com/3d-models/mmc-generic-small-suv-car-5db696c6ed5d4bdc87905c1040fa072a',
    author: 'MMC Works', authorUrl: 'https://sketchfab.com/mmcworks',
    license: 'CC BY 4.0', licenseUrl: 'http://creativecommons.org/licenses/by/4.0/',
  },
]

export const carById = (id) => cars.find((c) => c.id === id) ?? cars[0]
