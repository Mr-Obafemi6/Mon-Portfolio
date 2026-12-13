import * as THREE from 'three'
import { asset } from './assets'

/**
 * Décor « monde des développeurs » : Terre Blue Marble, étoiles, planètes,
 * arcs de données depuis Lomé, conteneurs Docker en orbite et logos Devicon.
 *
 * Le module est chargé à la demande (import dynamique) pour ne pas alourdir
 * le bundle principal. Il renvoie un contrôleur { dispose, setTheme }.
 */

const EARTH_RADIUS = 1
const LOME = { lat: 6.1319, lon: 1.2255 }

/** Villes reliées à Lomé par un arc de données. */
const CITIES = [
  { name: 'Paris', lat: 48.8566, lon: 2.3522 },
  { name: 'New York', lat: 40.7128, lon: -74.006 },
  { name: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  { name: 'São Paulo', lat: -23.5505, lon: -46.6333 },
  { name: 'Dubaï', lat: 25.2048, lon: 55.2708 },
  { name: 'Dakar', lat: 14.6928, lon: -17.4467 },
]

/** Logos officiels servis depuis public/devicon (fichiers Devicon). */
const DEVICONS = [
  'git',
  'github',
  'docker',
  'laravel',
  'php',
  'react',
  'react-native',
]

/** Nom des services affichés sur les conteneurs (pas de commande à l'écran). */
const SERVICES = ['web', 'api', 'db']

const DEG = Math.PI / 180

/** Latitude / longitude vers position sur la sphère (compatible trois-globe). */
function latLonToVector3(lat, lon, radius = EARTH_RADIUS) {
  const phi = (90 - lat) * DEG
  const theta = (lon + 180) * DEG
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  )
}

/** Charge une image (SVG Devicon, JPEG…) sans faire échouer la scène. */
function loadImage(loader, url) {
  return loader.loadAsync(url).catch(() => null)
}

/** Texture de tôle ondulée pour les parois des conteneurs. */
function corrugatedTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')

  const base = ctx.createLinearGradient(0, 0, 0, 128)
  base.addColorStop(0, '#24486f')
  base.addColorStop(0.5, '#16334f')
  base.addColorStop(1, '#0d2136')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 128, 128)

  for (let x = 0; x < 128; x += 1) {
    const shade = Math.sin((x / 128) * Math.PI * 2 * 12)
    ctx.fillStyle = shade > 0 ? `rgba(255,255,255,${shade * 0.09})` : `rgba(0,0,0,${-shade * 0.22})`
    ctx.fillRect(x, 0, 1, 128)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(2, 1)
  texture.encoding = THREE.sRGBEncoding
  return texture
}

/** Face avant d'un conteneur : tôle, logo Docker et nom du service. */
function containerFaceTexture(name, dockerImage) {
  const canvas = document.createElement('canvas')
  canvas.width = 320
  canvas.height = 160
  const ctx = canvas.getContext('2d')

  const base = ctx.createLinearGradient(0, 0, 0, 160)
  base.addColorStop(0, '#12305c')
  base.addColorStop(1, '#081736')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 320, 160)

  for (let x = 0; x < 320; x += 6) {
    ctx.fillStyle = x % 12 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.16)'
    ctx.fillRect(x, 0, 3, 160)
  }

  ctx.strokeStyle = 'rgba(96,165,250,0.35)'
  ctx.lineWidth = 3
  ctx.strokeRect(4, 4, 312, 152)

  if (dockerImage) {
    ctx.drawImage(dockerImage, 20, 34, 88, 88)
  }

  ctx.fillStyle = '#ffffff'
  ctx.font = '700 40px Inter, Arial, sans-serif'
  ctx.fillText(name, 124, 82)

  ctx.fillStyle = '#93c5fd'
  ctx.font = '600 16px Inter, Arial, sans-serif'
  ctx.fillText('service', 126, 108)

  const texture = new THREE.CanvasTexture(canvas)
  texture.encoding = THREE.sRGBEncoding
  return texture
}

/** Logo Devicon posé sur un disque clair, pour rester lisible dans l'espace. */
function logoTexture(image) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255,255,255,0.94)'
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = 'rgba(96,165,250,0.55)'
  ctx.stroke()

  if (image) {
    const pad = 46
    const inner = size - pad * 2
    ctx.drawImage(image, pad, pad, inner, inner)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.encoding = THREE.sRGBEncoding
  return texture
}

/**
 * Construit la scène et démarre la boucle de rendu.
 * @returns {Promise<{ dispose: () => void, setTheme: (t: string) => void }>}
 */
export async function createWorld({ canvas, reducedMotion = false, compact = false }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !compact,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.3 : 1.75))
  renderer.outputEncoding = THREE.sRGBEncoding
  // Dimensionne le tampon tout de suite : évite un canvas 300×150 pendant le chargement.
  renderer.setSize(
    canvas.clientWidth || window.innerWidth,
    canvas.clientHeight || window.innerHeight,
    false,
  )

  // Toutes les images partent en parallèle (Terre + logos Devicon).
  const imageLoader = new THREE.ImageLoader()
  const earthImage = new THREE.TextureLoader()
    .loadAsync(asset('world/earth-blue-marble.jpg'))
    .catch(() => null)
  const dockerImage = loadImage(imageLoader, asset('devicon/docker.svg'))
  const deviconImages = Promise.all(
    DEVICONS.map((name) => loadImage(imageLoader, asset(`devicon/${name}.svg`))),
  )

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120)
  camera.position.set(0, 0, 4.4)

  const disposables = []
  const track = (item) => {
    disposables.push(item)
    return item
  }

  // --- Lumières -------------------------------------------------------------
  scene.add(new THREE.AmbientLight('#b9cbe6', 0.85))
  const sun = new THREE.DirectionalLight('#fff7ea', 1.45)
  sun.position.set(3.2, 1.8, 3.4)
  scene.add(sun)
  const rim = new THREE.DirectionalLight('#60a5fa', 1.1)
  rim.position.set(-4, -1.4, -3)
  scene.add(rim)

  // --- Terre ---------------------------------------------------------------
  const earthSpin = new THREE.Group()
  // Départ : Lomé face à la caméra (les arcs de données sont tout de suite visibles).
  const SPIN_START = -Math.PI / 2
  earthSpin.rotation.y = SPIN_START
  scene.add(earthSpin)

  const earthTexture = await earthImage
  if (earthTexture) {
    earthTexture.encoding = THREE.sRGBEncoding
    earthTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  }

  const earthMesh = new THREE.Mesh(
    track(new THREE.SphereGeometry(EARTH_RADIUS, compact ? 48 : 96, compact ? 48 : 96)),
    track(
      new THREE.MeshPhongMaterial({
        map: earthTexture,
        color: earthTexture ? '#ffffff' : '#1d3f8f',
        shininess: 14,
        specular: new THREE.Color('#1b3f74'),
      }),
    ),
  )
  earthSpin.add(earthMesh)

  const atmosphereMaterial = track(
    new THREE.MeshBasicMaterial({
      color: '#60a5fa',
      transparent: true,
      opacity: 0.16,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  earthSpin.add(
    new THREE.Mesh(
      track(new THREE.SphereGeometry(EARTH_RADIUS * 1.045, 48, 48)),
      atmosphereMaterial,
    ),
  )

  // --- Étoiles -------------------------------------------------------------
  const starCount = compact ? 420 : 1100
  const starPositions = new Float32Array(starCount * 3)
  for (let i = 0; i < starCount; i += 1) {
    const radius = 9 + Math.random() * 22
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(Math.random() * 2 - 1)
    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
    starPositions[i * 3 + 1] = radius * Math.cos(phi)
    starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
  }
  const starGeometry = track(new THREE.BufferGeometry())
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
  const starMaterial = track(
    new THREE.PointsMaterial({
      color: '#cbd5e1',
      size: compact ? 0.11 : 0.085,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  )
  scene.add(new THREE.Points(starGeometry, starMaterial))

  // --- Planètes lointaines -------------------------------------------------
  const planets = new THREE.Group()
  scene.add(planets)

  const planetSpecs = [
    { radius: 0.16, distance: [-3.4, 1.5, -4.2], color: '#8fb0d8' },
    { radius: 0.1, distance: [3.8, -1.35, -4.8], color: '#d3b28c' },
    { radius: 0.23, distance: [-4.4, -2, -6.2], color: '#9aa9c2', ring: true },
  ]

  const planetMaterials = planetSpecs.map((spec) => {
    const material = track(
      new THREE.MeshStandardMaterial({
        color: spec.color,
        roughness: 0.85,
        metalness: 0.05,
      }),
    )
    const planet = new THREE.Mesh(
      track(new THREE.SphereGeometry(spec.radius, compact ? 16 : 32, compact ? 16 : 32)),
      material,
    )
    planet.position.set(...spec.distance)
    planets.add(planet)

    if (spec.ring) {
      const ring = new THREE.Mesh(
        track(new THREE.RingGeometry(spec.radius * 1.45, spec.radius * 2.15, 64)),
        track(
          new THREE.MeshBasicMaterial({
            color: '#93c5fd',
            transparent: true,
            opacity: 0.4,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        ),
      )
      ring.rotation.x = Math.PI / 2.5
      ring.rotation.y = 0.35
      planet.add(ring)
    }

    return { planet, material }
  })

  // --- Arcs de données depuis Lomé ----------------------------------------
  const lomeSurface = latLonToVector3(LOME.lat, LOME.lon, EARTH_RADIUS * 1.002)
  const arcGroup = new THREE.Group()
  earthSpin.add(arcGroup)

  const arcMaterial = track(
    new THREE.MeshBasicMaterial({
      color: '#93c5fd',
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )

  const packets = []
  CITIES.forEach((city, index) => {
    const end = latLonToVector3(city.lat, city.lon, EARTH_RADIUS * 1.002)
    const middle = lomeSurface.clone().add(end).multiplyScalar(0.5)
    const lift = 1 + lomeSurface.distanceTo(end) * 0.22 + 0.05
    middle.normalize().multiplyScalar(lift)
    const curve = new THREE.QuadraticBezierCurve3(lomeSurface, middle, end)

    const tube = new THREE.Mesh(
      track(new THREE.TubeGeometry(curve, compact ? 28 : 48, 0.0035, 5, false)),
      arcMaterial,
    )
    arcGroup.add(tube)

    if (!compact) {
      const packet = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.014, 8, 8)),
        track(new THREE.MeshBasicMaterial({ color: '#ffffff', depthWrite: false })),
      )
      arcGroup.add(packet)
      packets.push({ packet, curve, offset: index / CITIES.length, speed: 0.16 + index * 0.02 })
    }
  })

  // Point d'origine : Lomé.
  const originDot = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.012, 10, 10)),
    track(new THREE.MeshBasicMaterial({ color: '#ffffff' })),
  )
  originDot.position.copy(lomeSurface)
  arcGroup.add(originDot)

  const originGlow = new THREE.Mesh(
    track(new THREE.RingGeometry(0.02, 0.028, 32)),
    track(
      new THREE.MeshBasicMaterial({
        color: '#93c5fd',
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    ),
  )
  originGlow.position.copy(lomeSurface.clone().multiplyScalar(1.005))
  originGlow.lookAt(0, 0, 0)
  arcGroup.add(originGlow)

  // --- Conteneurs Docker en orbite ----------------------------------------
  const dockerLogo = await dockerImage

  const containerOrbit = new THREE.Group()
  containerOrbit.rotation.x = 0.4
  containerOrbit.rotation.z = -0.18
  scene.add(containerOrbit)

  const ribTexture = track(corrugatedTexture())
  const ribMaterial = track(new THREE.MeshStandardMaterial({ map: ribTexture, roughness: 0.7, metalness: 0.25 }))

  const containers = SERVICES.slice(0, compact ? 2 : 3).map((service, index) => {
    const faceTexture = track(containerFaceTexture(service, dockerLogo))
    const faceMaterial = track(
      new THREE.MeshStandardMaterial({ map: faceTexture, roughness: 0.55, metalness: 0.2 }),
    )

    const mesh = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.36, 0.18, 0.18)),
      [faceMaterial, ribMaterial, ribMaterial, ribMaterial, faceMaterial, ribMaterial],
    )

    const angle = (index / SERVICES.length) * Math.PI * 2
    const radius = 1.62
    mesh.position.set(Math.cos(angle) * radius, Math.sin(index * 1.7) * 0.12, Math.sin(angle) * radius)
    mesh.rotation.y = -angle + Math.PI / 2
    containerOrbit.add(mesh)

    return { mesh, angle, radius, speed: 0.12 + index * 0.015 }
  })

  // --- Logos Devicon en orbite --------------------------------------------
  const logoOrbit = new THREE.Group()
  logoOrbit.rotation.x = -0.28
  logoOrbit.rotation.z = 0.14
  scene.add(logoOrbit)

  const logoMeshes = []
  const images = await deviconImages

  DEVICONS.forEach((name, index) => {
    const texture = track(logoTexture(images[index]))
    const sprite = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: texture,
          transparent: true,
          depthWrite: false,
          opacity: 0.95,
        }),
      ),
    )
    const angle = (index / DEVICONS.length) * Math.PI * 2
    const radius = 1.46
    sprite.position.set(
      Math.cos(angle) * radius,
      Math.sin(index * 2.1) * 0.42,
      Math.sin(angle) * radius,
    )
    const scale = compact ? 0.16 : 0.2
    sprite.scale.set(scale, scale, 1)
    logoOrbit.add(sprite)
    logoMeshes.push({ sprite, angle, radius, speed: 0.1 + (index % 3) * 0.012 })
  })

  // --- Cadrage -------------------------------------------------------------
  let earthBaseY = 0

  function layout() {
    const width = canvas.clientWidth || window.innerWidth
    const height = canvas.clientHeight || window.innerHeight
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()

    const isPortrait = width / height < 0.92
    const scale = isPortrait ? 0.56 : 0.92
    earthSpin.scale.setScalar(scale)
    earthSpin.position.set(isPortrait ? 0 : 1.05, isPortrait ? 0.16 : -0.02, 0)
    earthBaseY = earthSpin.position.y

    containerOrbit.scale.setScalar(scale)
    containerOrbit.position.copy(earthSpin.position)
    logoOrbit.scale.setScalar(scale)
    logoOrbit.position.copy(earthSpin.position)
  }

  layout()

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => layout())
      : null
  resizeObserver?.observe(canvas)
  window.addEventListener('resize', layout)

  // --- Thème ---------------------------------------------------------------
  const planetTones = planetSpecs.map((spec) => ({
    light: new THREE.Color(spec.color),
    dark: new THREE.Color(spec.color).lerp(new THREE.Color('#bfd4ee'), 0.32),
  }))

  function applyTheme(theme) {
    const dark = theme === 'dark'
    starMaterial.color.set(dark ? '#e2e8f0' : '#5b7290')
    starMaterial.opacity = dark ? 0.9 : 0.55
    atmosphereMaterial.opacity = dark ? 0.22 : 0.13
    arcMaterial.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending
    arcMaterial.color.set(dark ? '#93c5fd' : '#1d4ed8')
    arcMaterial.opacity = dark ? 0.55 : 0.35
    arcMaterial.needsUpdate = true
    planetMaterials.forEach(({ material }, index) => {
      material.color.copy(dark ? planetTones[index].dark : planetTones[index].light)
    })
  }

  const themeObserver = new MutationObserver(() => {
    applyTheme(document.documentElement.getAttribute('data-theme') || 'light')
  })
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  applyTheme(document.documentElement.getAttribute('data-theme') || 'light')

  // --- Animation -----------------------------------------------------------
  let elapsed = 0
  let raf = 0
  let running = false
  let lastTime = 0

  const renderOnce = () => renderer.render(scene, camera)

  function frame(now) {
    raf = window.requestAnimationFrame(frame)
    const delta = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016
    lastTime = now
    elapsed += delta

    earthSpin.rotation.y = SPIN_START + elapsed * 0.05
    earthSpin.position.y = earthBaseY + Math.sin(elapsed * 0.35) * 0.012

    containerOrbit.rotation.y = elapsed * 0.1
    logoOrbit.rotation.y = -elapsed * 0.075

    containers.forEach(({ mesh, angle, radius, speed }) => {
      const a = angle + elapsed * speed
      mesh.position.x = Math.cos(a) * radius
      mesh.position.z = Math.sin(a) * radius
      mesh.position.y = Math.sin(elapsed * 0.7 + angle) * 0.1
      mesh.rotation.y = -a + Math.PI / 2
    })

    logoMeshes.forEach(({ sprite, angle, radius, speed }) => {
      const a = angle + elapsed * speed
      sprite.position.x = Math.cos(a) * radius
      sprite.position.z = Math.sin(a) * radius
    })

    packets.forEach(({ packet, curve, offset, speed }) => {
      const t = (elapsed * speed + offset) % 1
      packet.position.copy(curve.getPoint(t))
      const edge = Math.sin(t * Math.PI)
      packet.scale.setScalar(0.7 + edge * 0.9)
    })

    planets.children.forEach((planet, index) => {
      planet.rotation.y += delta * (0.05 + index * 0.02)
    })

    originGlow.scale.setScalar(1 + (Math.sin(elapsed * 2.2) + 1) * 0.35)

    renderOnce()
  }

  function start() {
    if (running || reducedMotion) return
    running = true
    lastTime = 0
    raf = window.requestAnimationFrame(frame)
  }

  function stop() {
    running = false
    if (raf) window.cancelAnimationFrame(raf)
    raf = 0
  }

  const onVisibility = () => {
    if (document.hidden) stop()
    else start()
  }
  document.addEventListener('visibilitychange', onVisibility)

  if (reducedMotion) {
    renderOnce()
  } else {
    start()
  }

  // Première image dès que possible (évite un canvas vide).
  renderOnce()

  return {
    setTheme: applyTheme,
    dispose() {
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', layout)
      resizeObserver?.disconnect()
      themeObserver.disconnect()
      disposables.forEach((item) => {
        if (item && typeof item.dispose === 'function') item.dispose()
      })
      earthTexture?.dispose()
      renderer.dispose()
      renderer.forceContextLoss?.()
    },
  }
}
