/**
 * Estúdio 3D do simulador de película.
 * - Garagem de estética automotiva procedural (sem arquivos extras): teto com luzes hexagonais,
 *   piso de epóxi, porta de enrolar, faixas de LED e a logo da Orbital na parede.
 * - Carro (glTF) parado no centro; a câmera gira devagar ao redor e o usuário pode arrastar.
 * - Os vidros do modelo são separados em: para-brisa, laterais (dir./esq.), traseiro,
 *   teto solar e lentes de faróis/lanternas. Só os 4 primeiros recebem película.
 * - Película aplicada com uma "passada de rodo" (linha amarela) da frente para trás.
 */
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import gsap from 'gsap'
import { clearGlass } from '../lib/films'

const CAR_LENGTH = 4.2 // metros (o modelo é escalado para isso)
const ROOM = { w: 18, d: 16, h: 4.8 }
const YELLOW = new THREE.Color('#ffd000')

/* ------------------------------------------------------------------ texturas */

function canvasTexture(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(...repeat)
  t.anisotropy = 8
  return t
}

const floorTexture = () => canvasTexture(512, 512, (g, w, h) => {
  g.fillStyle = '#4a4a4e'; g.fillRect(0, 0, w, h)
  // leve granulado de epóxi
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`
    g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5)
  }
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(0, (i * h) / 4); g.lineTo(w, (i * h) / 4); g.stroke()
    g.beginPath(); g.moveTo((i * w) / 4, 0); g.lineTo((i * w) / 4, h); g.stroke()
  }
}, [ROOM.w / 4, ROOM.d / 4])

const rollerDoorTexture = () => canvasTexture(256, 512, (g, w, h) => {
  g.fillStyle = '#55565b'; g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 16) {
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, y, w, 3)
    g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, y + 3, w, 2)
  }
})

const shadowTexture = () => {
  const t = canvasTexture(256, 256, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    grd.addColorStop(0, 'rgba(0,0,0,0.85)')
    grd.addColorStop(0.55, 'rgba(0,0,0,0.45)')
    grd.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = grd; g.fillRect(0, 0, w, h)
  })
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
  return t
}

/* ------------------------------------------------------------------ garagem */

/** Painel de hexágonos de LED no plano XY (meia largura a, meia altura b, lado s). */
function hexPanel(a, b, s, mat) {
  const edges = new Map(), sq3 = Math.sqrt(3), rad = Math.max(0.035, s * 0.09)
  for (let q = -12; q <= 12; q++) for (let r = -12; r <= 12; r++) {
    const cx = s * 1.5 * q, cy = s * sq3 * (r + q / 2)
    if (Math.abs(cx) > a || Math.abs(cy) > b) continue
    for (let k = 0; k < 6; k++) {
      const a1 = (Math.PI / 3) * k, a2 = (Math.PI / 3) * (k + 1)
      const p1 = [cx + s * Math.cos(a1), cy + s * Math.sin(a1)], p2 = [cx + s * Math.cos(a2), cy + s * Math.sin(a2)]
      const key = [(p1[0] + p2[0]).toFixed(2), (p1[1] + p2[1]).toFixed(2)].join()
      if (!edges.has(key)) edges.set(key, [p1, p2])
    }
  }
  const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(s, rad, rad), mat, edges.size)
  const m = new THREE.Matrix4(), quat = new THREE.Quaternion(), zAxis = new THREE.Vector3(0, 0, 1), one = new THREE.Vector3(1, 1, 1)
  let i = 0
  for (const [p1, p2] of edges.values()) {
    quat.setFromAxisAngle(zAxis, Math.atan2(p2[1] - p1[1], p2[0] - p1[0]))
    m.compose(new THREE.Vector3((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, 0), quat, one)
    inst.setMatrixAt(i++, m)
  }
  return inst
}

function buildGarage(logoTexture) {
  const g = new THREE.Group()
  const { w, d, h } = ROOM

  // piso de epóxi + paredes + teto
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ map: floorTexture(), roughness: 0.32, metalness: 0.05 }),
  )
  floor.rotation.x = -Math.PI / 2
  g.add(floor)

  const wallMat = new THREE.MeshStandardMaterial({ color: '#4a4a51', roughness: 0.9 })
  const lowerMat = new THREE.MeshStandardMaterial({ color: '#38383e', roughness: 0.8 })
  const walls = [
    { pos: [0, h / 2, -d / 2], rot: 0, len: w },
    { pos: [0, h / 2, d / 2], rot: Math.PI, len: w },
    { pos: [-w / 2, h / 2, 0], rot: Math.PI / 2, len: d },
    { pos: [w / 2, h / 2, 0], rot: -Math.PI / 2, len: d },
  ]
  const yellowMat = new THREE.MeshBasicMaterial({ color: YELLOW })
  for (const wl of walls) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(wl.len, h), wallMat)
    wall.position.set(...wl.pos); wall.rotation.y = wl.rot
    g.add(wall)
    // rodapé escuro + faixa amarela da marca
    const lower = new THREE.Mesh(new THREE.PlaneGeometry(wl.len, 1.1), lowerMat)
    lower.position.set(0, -h / 2 + 0.55, 0.01)
    wall.add(lower)
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(wl.len, 0.07), yellowMat)
    stripe.position.set(0, -h / 2 + 1.12, 0.02)
    wall.add(stripe)
  }
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: '#121214', roughness: 1 }))
  ceiling.rotation.x = Math.PI / 2; ceiling.position.y = h
  g.add(ceiling)

  // luzes hexagonais (marca registrada das estéticas automotivas): no teto e num painel na parede do fundo
  const lightMat = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })
  const ceilingHex = hexPanel(4.4, 3.0, 0.62, lightMat)
  ceilingHex.rotation.x = Math.PI / 2
  ceilingHex.position.y = h - 0.45
  g.add(ceilingHex)
  // painéis nas duas paredes laterais, descendo até a altura dos vidros:
  // olhando de lado, é a luz deles que aparece ATRAVÉS do carro (e mostra o quanto cada nível escurece)
  ;[-1, 1].forEach((side) => {
    const wallHex = hexPanel(4.8, 1.55, 0.42, lightMat)
    wallHex.position.set(0, 2.2, side * (d / 2 - 0.06))
    g.add(wallHex)
  })

  // bancada/armários de oficina na parede atrás do carro
  const cabMat = new THREE.MeshStandardMaterial({ color: '#1a1a1d', roughness: 0.55, metalness: 0.3 })
  const topMat = new THREE.MeshStandardMaterial({ color: '#4a4a50', roughness: 0.35, metalness: 0.6 })
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.95, 6), cabMat)
  cab.position.set(-w / 2 + 0.3, 0.475, -2.2); g.add(cab)
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 6.06), topMat)
  top.position.set(-w / 2 + 0.33, 0.975, -2.2); g.add(top)
  const upper = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.7, 6), cabMat)
  upper.position.set(-w / 2 + 0.2, 1.95, -2.2); g.add(upper)
  const under = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 5.9), new THREE.MeshBasicMaterial({ color: YELLOW }))
  under.position.set(-w / 2 + 0.41, 1.59, -2.2); g.add(under)
  for (let k = 0; k < 6; k++) { // puxadores
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.5), topMat)
    hd.position.set(-w / 2 + 0.61, 0.85, -4.7 + k); g.add(hd)
  }

  // porta de enrolar na parede da frente do carro
  const door = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.7), new THREE.MeshStandardMaterial({ map: rollerDoorTexture(), roughness: 0.6, metalness: 0.4 }))
  door.position.set(w / 2 - 0.02, 1.85, 0); door.rotation.y = -Math.PI / 2
  g.add(door)
  const doorFrame = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 3.9), new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.7 }))
  doorFrame.position.set(w / 2 - 0.01, 1.95, 0); doorFrame.rotation.y = -Math.PI / 2
  g.add(doorFrame)

  // logo da Orbital na parede atrás do carro, sobre a bancada
  if (logoTexture) {
    const logoMat = new THREE.MeshBasicMaterial({ map: logoTexture, transparent: true, toneMapped: false })
    const aspect = logoTexture.image.width / logoTexture.image.height
    const L = 3.6
    const logo1 = new THREE.Mesh(new THREE.PlaneGeometry(L, L / aspect), logoMat)
    logo1.position.set(-w / 2 + 0.04, 3.35, -2.2)
    logo1.rotation.y = Math.PI / 2
    g.add(logo1)
  }

  // marcação amarela no piso (box de trabalho)
  const lineMat = new THREE.MeshBasicMaterial({ color: YELLOW })
  ;[[0, -1.75, 6.4, 0.06], [0, 1.75, 6.4, 0.06], [-3.2, 0, 0.06, 3.56], [3.2, 0, 0.06, 3.56]].forEach(([x, z, lx, lz]) => {
    const ln = new THREE.Mesh(new THREE.PlaneGeometry(lx, lz), lineMat)
    ln.rotation.x = -Math.PI / 2; ln.position.set(x, 0.004, z)
    g.add(ln)
  })

  return g
}

/* ------------------------------------------------------------------ vidros */

/** Separa uma geometria indexada em ilhas (componentes conectados). */
function splitIslands(geo) {
  const pos = geo.attributes.position
  const idx = geo.index ? geo.index.array : Array.from({ length: pos.count }, (_, i) => i)
  const parent = Int32Array.from({ length: pos.count }, (_, i) => i)
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x] } return x }
  const union = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[a] = b }
  const seen = new Map()
  for (let i = 0; i < pos.count; i++) {
    const k = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`
    if (seen.has(k)) union(i, seen.get(k)); else seen.set(k, i)
  }
  for (let t = 0; t < idx.length; t += 3) { union(idx[t], idx[t + 1]); union(idx[t], idx[t + 2]) }
  const groups = new Map()
  for (let t = 0; t < idx.length; t += 3) {
    const r = find(idx[t])
    if (!groups.has(r)) groups.set(r, { tris: [], box: new THREE.Box3() })
    const gr = groups.get(r)
    gr.tris.push(idx[t], idx[t + 1], idx[t + 2])
    for (const v of [idx[t], idx[t + 1], idx[t + 2]]) gr.box.expandByPoint(new THREE.Vector3(pos.getX(v), pos.getY(v), pos.getZ(v)))
  }
  return [...groups.values()]
}

/** Nomes de material que indicam vidro e lentes (faróis/lanternas). Os modelos variam muito. */
const GLASS_NAME = /glass|glas|wind|winsow|vidro/i
const LENS_NAME = /light|lamp|red|orange|amber|glow|bulb|lens|farol|lanterna|tail|head|(^|_)(hl|tl)(_|$)/i

/** Um material é vidro se for transparente/transmissivo e tiver nome de vidro (ou transmissão). */
function isGlassMaterial(m) {
  if (!m) return false
  const transmissive = (m.transmission ?? 0) > 0
  return (m.transparent || transmissive) && (GLASS_NAME.test(m.name || '') || transmissive)
}

/**
 * Classifica uma ilha de vidro já em coordenadas do mundo, com o carro normalizado
 * (frente = +X, cima = +Y, centrado na origem, apoiado no chão). Regras por proporção,
 * então valem para qualquer carro:
 *  - lente: baixa (faróis/lanternas ficam abaixo da linha da cintura) ou baixa e na ponta
 *  - lateral: estreita na largura e afastada do centro (direita = +Z)
 *  - teto: no alto, quase horizontal
 *  - o resto: para-brisa (frente) ou vidro traseiro
 */
function classifyWorld(box, car) {
  const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3())
  const L = car.x, H = car.y, W = car.z
  if (Math.max(s.x, s.y, s.z) < 0.05 * L) return 'lens'
  const ny = c.y / H, nx = c.x / (L / 2)
  if (ny < 0.42 || (ny < 0.6 && Math.abs(nx) > 0.72)) return 'lens'
  if (s.z < 0.3 * W && Math.abs(c.z) > 0.2 * W) return c.z > 0 ? 'right' : 'left'
  if (ny > 0.86 && s.y < 0.15 * H && Math.abs(nx) < 0.55) return 'roof'
  return c.x > 0 ? 'front' : 'rear'
}

/** Caixa (no mundo) dos vértices de uma ilha. */
function islandWorldBox(mesh, tris) {
  const b = new THREE.Box3(), v = new THREE.Vector3(), pos = mesh.geometry.attributes.position
  for (let i = 0; i < tris.length; i++) b.expandByPoint(v.fromBufferAttribute(pos, tris[i]).applyMatrix4(mesh.matrixWorld))
  return b
}

/** Duas ilhas no mesmo lugar (camada duplicada de vidro)? */
function sameSpot(a, b) {
  const ca = a.getCenter(new THREE.Vector3()), cb = b.getCenter(new THREE.Vector3())
  const sa = a.getSize(new THREE.Vector3()), sb = b.getSize(new THREE.Vector3())
  const tol = Math.max(0.04, 0.12 * Math.max(sa.length(), sb.length()))
  return ca.distanceTo(cb) < tol && Math.abs(sa.length() - sb.length()) < tol
}

/* ------------------------------------------------------------------ material da película */

function createFilmMaterial() {
  const uniforms = {
    uFromColor: { value: new THREE.Color(clearGlass.tint) },
    uFromOpacity: { value: clearGlass.opacity },
    uSweep: { value: -100 },
  }
  const mat = new THREE.MeshPhysicalMaterial({
    color: clearGlass.tint, transparent: true, opacity: clearGlass.opacity,
    roughness: 0.04, metalness: 0, envMapIntensity: 0.55, specularIntensity: 0.6, side: THREE.DoubleSide, depthWrite: false,
    iridescence: 0, iridescenceIOR: 1.7, iridescenceThicknessRange: [250, 650],
  })
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = 'varying vec3 vWPos;\n' + shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n  vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;',
    )
    shader.fragmentShader = 'uniform vec3 uFromColor;\nuniform float uFromOpacity;\nuniform float uSweep;\nvarying vec3 vWPos;\n' +
      shader.fragmentShader
        .replace('vec4 diffuseColor = vec4( diffuse, opacity );', `vec4 diffuseColor = vec4( diffuse, opacity );
  float sweepK = smoothstep(uSweep - 0.05, uSweep + 0.05, vWPos.x);
  diffuseColor = mix(vec4(uFromColor, uFromOpacity), diffuseColor, sweepK);
  float sweepEdge = 1.0 - smoothstep(0.0, 0.045, abs(vWPos.x - uSweep));
  diffuseColor.a = max(diffuseColor.a, sweepEdge * 0.95);`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vec3(1.0, 0.82, 0.0) * sweepEdge * 2.0;')
  }
  mat.customProgramCacheKey = () => 'orbital-film-sweep'
  return { mat, uniforms }
}

/* ------------------------------------------------------------------ estúdio */

export function createStudio({ container, dracoPath, logoUrl, reducedMotion, onProgress, onReady, onError, onViewChange, onRotateChange }) {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  } catch (e) { onError?.(e); return null }
  const mobile = window.matchMedia('(max-width: 768px)').matches
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  container.appendChild(renderer.domElement)
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab'

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#151517')
  scene.fog = new THREE.Fog('#151517', 14, 30)
  scene.add(new THREE.AmbientLight('#ffffff', 0.55))
  const key = new THREE.DirectionalLight('#ffffff', 1.2)
  key.position.set(2, 6, 3)
  scene.add(key)

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.enablePan = false
  controls.enableZoom = false // não sequestra a rolagem da página
  controls.minPolarAngle = Math.PI * 0.22
  controls.maxPolarAngle = Math.PI * 0.485
  controls.autoRotate = false
  controls.autoRotateSpeed = 0.55 // devagar, girando para a direita

  const manager = new THREE.LoadingManager()
  manager.onProgress = (_, loaded, total) => onProgress?.(Math.round((loaded / total) * 100))

  const pmrem = new THREE.PMREMGenerator(renderer)
  let envTarget = null
  const garage = { group: null }
  const disposables = []

  const film = createFilmMaterial()
  const lensMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.18, roughness: 0, side: THREE.DoubleSide, depthWrite: false })
  disposables.push(film.mat, lensMat)

  // vistas da câmera e pontos de foco (preenchidos quando o carro carrega)
  const views = {}
  const hotspots = [] // { id, point, normal, el }
  let currentView = 'overview'
  let idleTimer = 0
  let wantsRotate = !reducedMotion // escolha do usuário (botão Girar/Parar)
  const setSpinning = (on) => {
    if (controls.autoRotate === on) return
    controls.autoRotate = on
    onRotateChange?.(on)
  }
  const resumeLater = (ms) => {
    clearTimeout(idleTimer)
    if (wantsRotate) idleTimer = setTimeout(() => { if (currentView === 'overview' && wantsRotate) setSpinning(true) }, ms)
  }
  /** Botão Girar/Parar. Girar volta para a visão geral (girar em volta de um vidro não faz sentido). */
  function setRotate(on) {
    wantsRotate = on
    clearTimeout(idleTimer)
    if (!on) { setSpinning(false); return }
    if (currentView !== 'overview') { focus('overview'); return }
    setSpinning(true)
  }

  const tweenCamera = (pos, target, duration = 1.3) => {
    gsap.killTweensOf(camera.position); gsap.killTweensOf(controls.target)
    if (reducedMotion) duration = 0
    gsap.to(camera.position, { x: pos.x, y: pos.y, z: pos.z, duration, ease: 'power3.inOut' })
    gsap.to(controls.target, { x: target.x, y: target.y, z: target.z, duration, ease: 'power3.inOut' })
  }

  function focus(id) {
    const v = views[id]
    if (!v) return
    currentView = id
    clearTimeout(idleTimer)
    setSpinning(false)
    tweenCamera(v.pos, v.target)
    if (id === 'overview') resumeLater(reducedMotion ? 0 : 1500)
    onViewChange?.(id)
  }

  controls.addEventListener('start', () => {
    gsap.killTweensOf(camera.position); gsap.killTweensOf(controls.target)
    setSpinning(false)
    clearTimeout(idleTimer)
    renderer.domElement.style.cursor = 'grabbing'
  })
  controls.addEventListener('end', () => {
    renderer.domElement.style.cursor = 'grab'
    // volta a girar sozinho depois de um tempo parado (só na visão geral)
    if (currentView === 'overview') resumeLater(7000)
  })

  // ---- película
  let currentFilm = clearGlass
  function setFilm(f) {
    if (f.id === currentFilm.id) return
    const m = film.mat, u = film.uniforms
    gsap.killTweensOf(u.uSweep)
    // "de" = como o vidro está agora; o material passa a ter a película nova
    u.uFromColor.value.copy(m.color)
    u.uFromOpacity.value = m.opacity
    m.color.set(f.tint)
    m.opacity = f.opacity
    gsap.to(m, { metalness: f.metalness, iridescence: f.iridescence, duration: reducedMotion ? 0 : 1, overwrite: 'auto' })
    if (reducedMotion) { u.uSweep.value = -100 } else {
      u.uSweep.value = CAR_LENGTH / 2 + 0.15
      gsap.to(u.uSweep, { value: -CAR_LENGTH / 2 - 0.15, duration: 1.5, ease: 'power1.inOut', onComplete: () => { u.uSweep.value = -100 } })
    }
    currentFilm = f
  }

  // ---- carregamento
  const texLoader = new THREE.TextureLoader(manager)
  const draco = new DRACOLoader(manager).setDecoderPath(dracoPath)
  const loader = new GLTFLoader(manager).setDRACOLoader(draco)
  let started = false
  let car = null // { pivot, extras: [], parts }
  let loadToken = 0

  const start = (logoTex) => {
    if (logoTex) { logoTex.colorSpace = THREE.SRGBColorSpace; logoTex.anisotropy = 8 }
    garage.group = buildGarage(logoTex)
    scene.add(garage.group)
    // reflexos do carro = a própria garagem (luzes hexagonais refletindo na pintura)
    envTarget = pmrem.fromScene(scene, 0.02, 0.1, 60, { position: new THREE.Vector3(0, 1.3, 0), size: 256 })
    scene.environment = envTarget.texture
    started = true
    if (pendingUrl) loadCar(...pendingUrl)
    if (!raf && visible) loop()
  }
  let pendingUrl = null
  if (logoUrl) texLoader.load(logoUrl, start, undefined, () => start(null)); else queueMicrotask(() => start(null))

  /** Carrega (ou troca) o carro. Mantém película, nível e câmera atuais. */
  function loadCar(url, opts = {}) {
    if (!started) { pendingUrl = [url, opts]; return }
    const token = ++loadToken
    onProgress?.(0)
    loader.load(url, (gltf) => {
      if (token !== loadToken) { disposeObject(gltf.scene); return } // outro carro foi pedido no meio
      unloadCar()
      setupCar(gltf.scene, !!opts.flip)
      onReady?.()
      if (!raf && visible) loop()
    }, (e) => { if (e.total) onProgress?.(Math.round((e.loaded / e.total) * 100)) }, (e) => onError?.(e))
  }

  const shared = new Set([film.mat, lensMat])
  function disposeObject(root) {
    root.traverse((o) => {
      o.geometry?.dispose?.()
      ;[].concat(o.material || []).forEach((m) => {
        if (shared.has(m)) return
        Object.values(m).forEach((v) => v?.isTexture && v.dispose())
        m.dispose()
      })
    })
  }
  function unloadCar() {
    if (!car) return
    scene.remove(car.pivot); disposeObject(car.pivot)
    car.extras.forEach((o) => { scene.remove(o); disposeObject(o) })
    car = null
    hotspots.length = 0
    for (const k of Object.keys(views)) delete views[k]
  }

  function setupCar(model, flip = false) {
    const pivot = new THREE.Group()
    pivot.add(model)
    scene.add(pivot)

    // 1) comprimento no eixo X
    pivot.updateMatrixWorld(true)
    let box = new THREE.Box3().setFromObject(pivot)
    let size = box.getSize(new THREE.Vector3())
    if (size.z > size.x) pivot.rotation.y = Math.PI / 2

    const normalize = () => {
      pivot.scale.setScalar(1); pivot.position.set(0, 0, 0)
      pivot.updateMatrixWorld(true)
      box = new THREE.Box3().setFromObject(pivot)
      size = box.getSize(new THREE.Vector3())
      pivot.scale.setScalar(CAR_LENGTH / size.x)
      pivot.updateMatrixWorld(true)
      box = new THREE.Box3().setFromObject(pivot)
      const center = box.getCenter(new THREE.Vector3())
      pivot.position.set(-center.x, -box.min.y, -center.z)
      pivot.updateMatrixWorld(true)
      box = new THREE.Box3().setFromObject(pivot)
      size = box.getSize(new THREE.Vector3())
    }
    normalize()

    // 2) vidros: ilhas de cada malha de vidro
    const glass = []
    model.traverse((o) => { if (o.isMesh && isGlassMaterial(o.material)) glass.push(o) })
    const islands = [] // { mesh, tris, lensByName }
    for (const mesh of glass) {
      const lensByName = LENS_NAME.test(mesh.material.name || '')
      for (const isl of splitIslands(mesh.geometry)) islands.push({ mesh, tris: isl.tris, lensByName })
    }
    const measure = () => islands.forEach((i) => { i.box = islandWorldBox(i.mesh, i.tris) })
    measure()

    // 3) frente do carro: a cabine fica deslocada para trás, então o centro dos vidros aponta a traseira
    let sum = 0, n = 0
    for (const i of islands) {
      if (i.lensByName) continue
      const c = i.box.getCenter(new THREE.Vector3())
      if (c.y < size.y * 0.5) continue
      sum += c.x * i.tris.length; n += i.tris.length
    }
    const glassBehind = n ? sum / n < 0 : true
    if (!glassBehind !== flip) { pivot.rotation.y += Math.PI; normalize(); measure() }

    // 4) classifica, remove camadas duplicadas e cria as peças com a película
    const parts = { front: [], rear: [], right: [], left: [], roof: [] }
    const kept = []
    const byMesh = new Map()
    for (const i of islands) {
      let cls = i.lensByName ? 'lens' : classifyWorld(i.box, size)
      if (cls !== 'lens') {
        if (kept.some((k) => sameSpot(k, i.box))) cls = 'dup'
        else kept.push(i.box)
      }
      if (!byMesh.has(i.mesh)) byMesh.set(i.mesh, {})
      ;(byMesh.get(i.mesh)[cls] ||= []).push(...i.tris)
    }
    for (const [mesh, byClass] of byMesh) {
      const geo = mesh.geometry
      for (const [cls, tris] of Object.entries(byClass)) {
        if (cls === 'dup') continue // camada repetida: esconder evita escurecer em dobro
        const sub = new THREE.BufferGeometry()
        for (const [name, attr] of Object.entries(geo.attributes)) sub.setAttribute(name, attr)
        sub.setIndex(tris)
        // caixa só dos vértices desta peça (os atributos são compartilhados com o vidro inteiro)
        const bb = new THREE.Box3(), v = new THREE.Vector3()
        for (const i of tris) bb.expandByPoint(v.fromBufferAttribute(geo.attributes.position, i))
        sub.boundingBox = bb
        sub.boundingSphere = bb.getBoundingSphere(new THREE.Sphere())
        const part = new THREE.Mesh(sub, cls === 'lens' ? lensMat : film.mat) // teto solar recebe a mesma película
        part.position.copy(mesh.position); part.quaternion.copy(mesh.quaternion); part.scale.copy(mesh.scale)
        part.renderOrder = 3
        mesh.parent.add(part)
        if (parts[cls]) parts[cls].push(part)
      }
      mesh.parent.remove(mesh)
      mesh.geometry.dispose()
    }
    pivot.updateMatrixWorld(true)
    if (import.meta.env.DEV) console.info('[simulador] vidros:', JSON.stringify(Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, v.length]))), 'frente invertida:', !glassBehind !== flip)

    // 5) pintura com verniz e interior levemente iluminado (bancos aparecem pelo vidro claro)
    model.traverse((o) => {
      if (!o.isMesh || !o.material || shared.has(o.material)) return
      const m = o.material, name = m.name || ''
      if (/paint|(^|model)cp$/i.test(name) && m.isMeshStandardMaterial) {
        const p = new THREE.MeshPhysicalMaterial()
        THREE.MeshStandardMaterial.prototype.copy.call(p, m)
        p.clearcoat = 1; p.clearcoatRoughness = 0.04
        p.roughness = Math.min(m.roughness, 0.3)
        o.material = p
        m.dispose()
      } else if (/interior|seat|leather|fabric|carpet/i.test(name) && m.map) {
        m.emissive = new THREE.Color('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.4; m.needsUpdate = true
      }
    })

    const carH = size.y
    const extras = []
    // luz suave dentro da cabine (alcance curto: não vaza para o piso)
    const cabin = new THREE.PointLight('#fff4e0', 6, 0.78, 1)
    cabin.position.set(0, carH * 0.62, 0)
    scene.add(cabin); extras.push(cabin)
    // sombra de contato
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(CAR_LENGTH * 1.25, size.z * 1.45),
      new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0.9 }),
    )
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.006
    scene.add(sh); extras.push(sh)

    // 6) vistas e pontos de foco
    const centerOf = (meshes) => {
      const b = new THREE.Box3()
      meshes.forEach((m) => b.expandByObject(m))
      return b.isEmpty() ? null : b.getCenter(new THREE.Vector3())
    }
    const front = centerOf(parts.front), rear = centerOf(parts.rear)
    const right = centerOf(parts.right), left = centerOf(parts.left)

    const target = new THREE.Vector3(0, carH * 0.4, 0)
    views.overview = { pos: new THREE.Vector3(5.5, 1.5, 4.7), target }
    if (front) views.front = { pos: front.clone().add(new THREE.Vector3(3.6, 0.55, 1.1)), target: front.clone() }
    if (rear) views.rear = { pos: rear.clone().add(new THREE.Vector3(-3.6, 0.55, -1.1)), target: rear.clone() }
    if (right) views.right = { pos: new THREE.Vector3(right.x + 0.4, right.y + 0.04, right.z + 4.0), target: right.clone() }
    if (left) views.left = { pos: new THREE.Vector3(left.x - 0.4, left.y + 0.04, left.z - 4.0), target: left.clone() }

    const spot = (id, point, normal) => point && hotspots.push({ id, point, normal, el: null })
    spot('front', front, new THREE.Vector3(1, 0.35, 0).normalize())
    spot('rear', rear, new THREE.Vector3(-1, 0.35, 0).normalize())
    spot('right', right, new THREE.Vector3(0, 0, 1))
    spot('left', left, new THREE.Vector3(0, 0, -1))
    bindHotspotElements()

    car = { pivot, extras, parts }
    // mantém a vista atual ao trocar de carro (a vista some se o carro não tiver aquele vidro)
    const v = views[currentView] ?? views.overview
    if (!views[currentView]) currentView = 'overview'
    gsap.killTweensOf(camera.position); gsap.killTweensOf(controls.target)
    camera.position.copy(v.pos); controls.target.copy(v.target)
    controls.update()
    onViewChange?.(currentView)
    if (wantsRotate && currentView === 'overview') setSpinning(true)
  }

  // ---- pontos de foco (botões HTML posicionados sobre o canvas)
  let hotspotEls = {}
  function bindHotspotElements() { hotspots.forEach((h) => { h.el = hotspotEls[h.id] || null }) }
  function setHotspotElements(map) { hotspotEls = map; bindHotspotElements() }
  const tmp = new THREE.Vector3(), toCam = new THREE.Vector3()
  function updateHotspots(w, h) {
    for (const s of hotspots) {
      if (!s.el) continue
      tmp.copy(s.point).project(camera)
      toCam.copy(camera.position).sub(s.point).normalize()
      const facing = s.normal.dot(toCam)
      const show = tmp.z < 1 && facing > 0.12 && currentView !== s.id
      s.el.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px) translate(-50%, -50%)`
      s.el.style.opacity = show ? String(Math.min(1, (facing - 0.12) * 4)) : '0'
      s.el.style.pointerEvents = show ? 'auto' : 'none'
      s.el.tabIndex = show ? 0 : -1
    }
  }

  // ---- loop
  let raf = 0, visible = true, W = 1, H = 1
  const resize = () => {
    W = container.clientWidth; H = container.clientHeight
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    // em telas estreitas afasta um pouco para o carro caber
    camera.fov = W / H < 0.8 ? 54 : W / H < 1 ? 46 : 34
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize); ro.observe(container); resize()

  function loop() {
    if (!visible || document.hidden) { raf = 0; return }
    raf = requestAnimationFrame(loop)
    controls.update()
    updateHotspots(W, H)
    renderer.render(scene, camera)
  }
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf && started) loop() })
  io.observe(container)
  const onVis = () => { if (!document.hidden && visible && !raf && started) loop() }
  document.addEventListener('visibilitychange', onVis)

  return {
    setFilm,
    focus,
    setHotspotElements,
    setRotate,
    loadCar,
    dispose() {
      cancelAnimationFrame(raf); raf = 0
      clearTimeout(idleTimer)
      io.disconnect(); ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      gsap.killTweensOf([camera.position, controls.target, film.uniforms.uSweep, film.mat])
      controls.dispose(); draco.dispose()
      scene.traverse((o) => {
        o.geometry?.dispose?.()
        ;[].concat(o.material || []).forEach((m) => { Object.values(m).forEach((v) => v?.isTexture && v.dispose()); m.dispose() })
      })
      disposables.forEach((d) => d.dispose?.())
      envTarget?.dispose(); pmrem.dispose(); renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
