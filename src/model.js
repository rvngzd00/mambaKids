import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  Mesh,
  Group,
  Vector3,
  Color,
  MeshBasicMaterial,
  MeshStandardMaterial,
  HemisphereLight,
  DirectionalLight,
  SphereGeometry,
  CylinderGeometry,
  TubeGeometry,
  CatmullRomCurve3,
  InstancedMesh,
  PlaneGeometry,
  DoubleSide,
  Object3D,
  TorusGeometry,
  CanvasTexture,
  PCFShadowMap,
  BufferGeometry,
  Float32BufferAttribute,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// An illustrated miniature, independent of the site's two-dimensional character.
export function model(host, onLost) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return
  const renderer = new WebGLRenderer({ context, canvas, alpha: true, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new Scene(),
    camera = new OrthographicCamera(-4.3, 4.3, 3.8, -3.8, 0.1, 80)
  const root = new Group()
  const pink = 0xff4c93,
    aqua = 0x16caba,
    purple = 0x9664ee,
    yellow = 0xffbd11,
    orange = 0xff6922,
    white = 0xfff2d5
  const palette = [pink, aqua, purple, yellow, orange, white, 0x68d5ff]
  const key = new DirectionalLight(0xfff0da, 2.4)
  key.position.set(-5, 9, 5)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { top: 5, bottom: -5, left: -5, right: 5, near: 0.1, far: 22 })
  key.shadow.normalBias = 0.018
  key.shadow.bias = -0.0002
  key.shadow.radius = 3
  const rim = new DirectionalLight(0xfffaff, 2.15)
  rim.position.set(1, 5, -5)
  scene.add(root, new HemisphereLight(0xfffaff, 0xffd0f9, 1.66), key, rim)
  const shapes = new Map()
  function add(geo, hex, x = 0, y = 0, z = 0, rx = 0, rz = 0) {
    if (geo.index) {
      const raw = geo.toNonIndexed()
      geo.dispose()
      geo = raw
    }
    geo.rotateX(rx)
    geo.rotateZ(rz)
    geo.translate(x, y, z)
    if (!shapes.has(hex)) shapes.set(hex, [])
    shapes.get(hex).push(geo)
  }
  function box(w, h, d, x, y, z, hex, r = 0.1) {
    add(new RoundedBoxGeometry(w, h, d, 3, r), hex, x, y, z)
  }
  function bar(x, y, z, h, r, hex) {
    add(new CylinderGeometry(r, r, h, 24), hex, x, y, z)
  }
  function dot(x, y, z, r, hex) {
    add(new SphereGeometry(r, 20, 14), hex, x, y, z)
  }
  function tube(points, r, color) {
    const curve = new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)))
    add(new TubeGeometry(curve, 48, r, 16), color)
  }
  // Circular cushioned base and three inflated rings.
  bar(0, 0.05, 0, 0.24, 2.99, purple)
  for (let i = 0; i < 3; i++)
    add(
      new TorusGeometry(2.84, 0.216, 20, 96),
      [purple, pink, aqua][i],
      0,
      0.16 + 0.34 * i,
      0,
      Math.PI / 2,
    )
  bar(0, 0.43, 0, 0.28, 2.71, 0xff9abb)
  // Raised play tower, padded steps and a curved slide.
  const h = 2.86,
    z = -1.24
  box(2.2, 0.36, 1.45, 0, h - 0.19, z, aqua, 0.15)
  for (const x of [-0.88, 0.88])
    for (const rear of [-1.77, -0.7]) {
      bar(x, 2.28, rear, 3.55, 0.14, orange)
      dot(x, 4.06, rear, 0.175, yellow)
    }
  for (const x of [-0.92, 0.92]) {
    box(0.22, 0.96, 1.05, x, 3.25, z, aqua, 0.11)
    box(0.3, 0.18, 1.23, x, 3.72, z, yellow, 0.08)
  }
  box(1.63, 0.8, 0.2, 0, 3.19, -1.82, pink)
  for (let i = 0; i < 6; i++)
    box(
      0.74,
      0.37,
      0.98,
      1.12 + 0.223 * i,
      h - 0.2 - i * 0.348,
      z,
      [aqua, purple, pink, orange, yellow, aqua][i],
      0.11,
    )
  box(0.18, 1.94, 0.83, 1.3, 1.53, z, purple)
  for (let i = 0; i < 3; i++) box(1.72, 0.6, 1.06, 0, 1.04 + i * 0.58, z, [yellow, pink, aqua][i])
  const profile = [
    [-0.05, 2.86, -0.65],
    [-0.05, 2.76, -0.17],
    [-0.05, 2.18, 0.36],
    [-0.05, 1.55, 0.87],
    [-0.05, 1.25, 1.28],
    [-0.05, 1.18, 1.92],
  ]
  const curve = new CatmullRomCurve3(profile.map((p) => new Vector3(...p)))
  const pts = [],
    idx = []
  for (let i = 0; i <= 48; i++) {
    const p = curve.getPoint(i / 48)
    for (const x of [-0.75, 0.65]) pts.push(x, p.y, p.z, x, p.y - 0.14, p.z)
    const k = i * 4
    if (k) idx.push(k - 4, k, k + 2, k - 4, k + 2, k - 2, k - 3, k + 3, k + 1, k - 3, k - 1, k + 3)
  }
  const slide = new BufferGeometry()
  slide.setAttribute('position', new Float32BufferAttribute(pts, 3))
  slide.setIndex(idx)
  slide.computeVertexNormals()
  add(slide, yellow)
  box(1.38, 0.16, 0.22, -0.05, 1.1, 1.92, yellow, 0.075)
  for (const x of [-0.75, 0.65]) {
    tube(
      profile.map(([, y, z]) => [x, y + 0.1, z]),
      0.139,
      orange,
    )
    dot(x, 1.28, 1.92, 0.14, orange)
  }
  // Inflated arch with striped awning and pennant.
  for (let i = 0; i < 5; i++) {
    const a = -1.87 + i * 0.31
    tube(
      [
        [-1.02, 4, a],
        [-0.96, 4.35, a],
        [-0.65, 4.65, a],
        [0, 4.81, a],
        [0.65, 4.65, a],
        [0.96, 4.35, a],
        [1.02, 4, a],
      ],
      0.195,
      i % 2 ? white : orange,
    )
  }
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.286
    bar(x, 4.29 - 0.28 * x * x, -0.62, 0.78 - 0.5 * x * x, 0.15, i % 2 ? white : orange)
    dot(x, 3.91, -0.62, 0.15, i % 2 ? white : orange)
  }
  bar(0, 5.32, z, 0.95, 0.043, white)
  dot(0, 5.81, z, 0.09, yellow)
  box(0.84, 0.5, 0.13, 0.43, 5.48, z, pink, 0.07)
  // Batch the fixed pieces by material.
  for (const [color, list] of shapes) {
    const geometry = mergeGeometries(
      list.map((g) => {
        g.deleteAttribute('uv')
        return g
      }),
    )
    const m = new Mesh(geometry, new MeshStandardMaterial({ color, side: DoubleSide, roughness: 0.36 }))
    m.castShadow = m.receiveShadow = true
    root.add(m)
    list.forEach((g) => g.dispose())
  }
  // Stagger the toy balls in a hexagonal packing.
  const coords = []
  for (let j = -8; j <= 8; j++)
    for (let i = -8; i <= 8; i++) {
      const x = (i + (j % 2) * 0.5) * 0.352,
        z = j * 0.306
      if (Math.hypot(x, z) > 2.49 || (z < -0.5 && x > -1.1 && x < 2.1)) continue
      coords.push([x, 0.72 + 0.08 * Math.sin(i * j * 73), z])
    }
  const balls = new InstancedMesh(
    new SphereGeometry(0.18, 16, 12),
    new MeshStandardMaterial({ roughness: 0.21 }),
    coords.length,
  )
  const tmp = new Object3D()
  coords.forEach(([x, y, z], i) => {
    tmp.position.set(x, y, z)
    tmp.updateMatrix()
    balls.setMatrixAt(i, tmp.matrix)
    balls.setColorAt(i, new Color(palette[(i * 29 + Math.floor(i / 13)) % palette.length]))
  })
  balls.castShadow = balls.receiveShadow = true
  root.add(balls)
  const shade = document.createElement('canvas')
  shade.width = shade.height = 128
  const ctx = shade.getContext('2d'),
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(63,20,140,.55)')
  grad.addColorStop(0.58, 'rgba(63,20,140,.4)')
  grad.addColorStop(1, 'rgba(63,20,140,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  const tex = new CanvasTexture(shade)
  const ground = new Mesh(
    new PlaneGeometry(8, 8),
    new MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.12
  scene.add(ground)
  let angle = 0.61,
    target = angle,
    phase = 0,
    paused = false,
    visible = false,
    raf = 0,
    last = 0,
    drag = null,
    dead = false
  function render() {
    const view = angle + (paused || drag ? 0 : Math.sin(phase) * 0.14)
    camera.position.set(12 * Math.sin(view), 8.35, 12 * Math.cos(view))
    camera.lookAt(0, 2.29, 0)
    renderer.render(scene, camera)
  }
  function frame(now) {
    raf = 0
    if (!visible || document.hidden || dead) return
    const dt = Math.min(0.06, (now - last) / 1000)
    if (now - last > 32) {
      last = now
      phase += dt * 0.78
      angle += (target - angle) * (1 - Math.exp(-dt * 7))
      render()
    }
    if (!paused || Math.abs(angle - target) > 0.001) raf = requestAnimationFrame(frame)
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(frame)
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h || dead) return
    camera.right = (3.8 * w) / h
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(1.75, devicePixelRatio))
    renderer.setSize(w, h, false)
    render()
  }
  const ro = new ResizeObserver(resize)
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    schedule()
  })
  canvas.onpointerdown = (e) => {
    drag = { x: e.clientX, a: angle }
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (drag) {
      target = drag.a - (e.clientX - drag.x) * 0.014
      schedule()
    }
  }
  canvas.onlostpointercapture = () => {
    drag = null
    schedule()
  }
  function dispose() {
    if (dead) return
    dead = true
    cancelAnimationFrame(raf)
    io.disconnect()
    ro.disconnect()
    document.removeEventListener('visibilitychange', schedule)
    scene.traverse((m) => {
      m.geometry?.dispose()
      m.material?.dispose()
    })
    balls.dispose()
    tex.dispose()
    key.shadow.dispose()
    renderer.dispose()
    canvas.remove()
  }
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      dispose()
      onLost()
    },
    { once: true },
  )
  host.append(canvas)
  document.addEventListener('visibilitychange', schedule)
  renderer.shadowMap.needsUpdate = true
  resize()
  ro.observe(host)
  io.observe(host)
  return {
    pause(v) {
      paused = v
      schedule()
    },
    spin() {
      target += Math.PI / 2
      if (paused) {
        angle = target
        render()
      } else schedule()
    },
    dispose,
  }
}
