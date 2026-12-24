import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  Mesh,
  Group,
  Vector3,
  Vector2,
  Color,
  ShaderMaterial,
  MeshBasicMaterial,
  MeshPhongMaterial,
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
  Shape,
  ExtrudeGeometry,
  BufferGeometry,
  Float32BufferAttribute,
} from 'three'

// Orthographic stage. The artwork spans 1,000 world units, with space for movement on each side.
const balloonShader = {
  vertexShader: `
 varying vec3 vN;
 void main(){
  vN=normalize(normalMatrix*normal);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
  fragmentShader: `
 uniform vec3 tint;
 varying vec3 vN;
 float softSpot(vec3 n,vec3 l,float p){return pow(max(0.,dot(n,normalize(l))),p);}
 void main(){
  vec3 n=normalize(vN);
  float edge=pow(1.-max(0.,n.z),2.);
  float key=dot(n,normalize(vec3(-.5,.76,.45)));
  vec3 col=tint*(.81+.28*key);
  col=mix(col,vec3(1.,.92,.98),.16*pow(max(key,0.),2.)+.5*edge);
  col+=tint*softSpot(n,vec3(.25,-.68,.7),7.)*.6;
  col+=vec3(.74,.67,1.)*softSpot(n,vec3(.79,-.08,.46),12.)*.32;
  col+=vec3(1.)*softSpot(n,vec3(-.48,.67,.67),26.)*.63;
  vec2 spot=n.xy-vec2(-.39,.6);
  vec2 p=mat2(.8,-.6,.6,.8)*spot;
  float shine=length(p*vec2(6.6,13.));
  col+=.85*(1.-smoothstep(.48,1.,shine));
  col+=.77*softSpot(n,vec3(-.64,.36,.78),175.);
  col+=.44*softSpot(n,vec3(.33,.9,.42),32.);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`,
}
function makeBalloon(hex, r) {
  const group = new Group()
  const geometry = new SphereGeometry(r, 44, 32)
  const v = geometry.attributes.position
  for (let i = 0; i < v.count; i++) {
    const y = v.getY(i) / r,
      k = 1 + 0.22 * y
    v.setXYZ(i, v.getX(i) * k, v.getY(i) * 1.23, v.getZ(i) * k)
  }
  geometry.computeVertexNormals()
  const skin = new ShaderMaterial({ ...balloonShader, uniforms: { tint: { value: new Color(hex) } } })
  const bulb = new Mesh(geometry, skin)
  const knot = new Mesh(new CylinderGeometry(0.027 * r, 0.115 * r, r * 0.16, 24), skin)
  knot.position.y = -1.29 * r
  const path = new CatmullRomCurve3(
    [
      [0, -1.31],
      [-0.07, -1.76],
      [0.08, -2.14],
      [0.05, -2.59],
      [-0.1, -3.12],
    ].map(([x, y]) => new Vector3(x * r, y * r, -1)),
  )
  const cord = new Mesh(
    new TubeGeometry(path, 30, 1.3, 6),
    new MeshBasicMaterial({ color: '#9373c9', transparent: true, opacity: 0.66 }),
  )
  group.add(bulb, knot, cord)
  return group
}
function star() {
  const shape = new Shape()
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 14 : 28
    shape[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r)
  }
  shape.closePath()
  return new Mesh(
    new ExtrudeGeometry(shape, {
      depth: 3,
      bevelEnabled: true,
      bevelSegments: 8,
      bevelSize: 8,
      bevelThickness: 10,
    }),
    new MeshPhongMaterial({ color: 0xffae03, shininess: 28 }),
  )
}
function ribbon(hex) {
  const positions = [],
    indices = []
  for (let i = 0; i <= 64; i++) {
    const t = i / 64,
      a = t * Math.PI * 3.2
    for (const offset of [-6, 6])
      positions.push(Math.sin(a) * 14, t * 94 + offset - 47, Math.cos(a) * 16)
    const k = i * 2
    if (k) indices.push(k - 2, k - 1, k, k, k - 1, k + 1)
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return new Mesh(geo, new MeshPhongMaterial({ color: hex, side: DoubleSide, shininess: 22 }))
}
export function party(host, lost) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  })
  if (!context) return null
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new Scene(),
    camera = new OrthographicCamera(-150, 1150, 940, 0, 0.1, 2200)
  camera.position.z = 1000
  const light = new DirectionalLight(0xfff7f0, 2.4)
  light.position.set(-4, 7, 5)
  scene.add(light, new HemisphereLight(0xfffaff, 0xffdcff, 1.95))
  const floats = []
  function add(mesh, x, y, z, angle, scale = 1) {
    scene.add(mesh)
    mesh.scale.setScalar(scale)
    floats.push({ mesh, x, y, z, angle })
  }
  add(makeBalloon('#ff398e', 49), 158, 655, 30, 0.28)
  add(makeBalloon('#ffad04', 75), 875, 687, 5, -0.31)
  add(makeBalloon('#9650f8', 49), 945, 505, -35, -0.18)
  add(star(), 688, 734, 5, -0.38, 0.83)
  add(star(), 112, 375, 40, 0.35, 0.76)
  add(ribbon('#ff821e'), 104, 488, 80, 0.54, 0.79)
  add(ribbon('#ff44a4'), 923, 368, 85, -0.56, 0.81)
  const items = [
    [3, 744, 1.1],
    [217, 538, -0.4],
    [584, 734, -0.68],
    [780, 577, 0.46],
    [752, 661, -0.95],
    [963, 737, 0.36],
    [1024, 669, -1.23],
    [900, 478, 0.89],
    [1020, 316, 0.42],
    [839, 280, -0.61],
    [145, 477, -0.51],
    [98, 755, 0.62],
    [55, 287, 0.92],
    [368, 799, -0.38],
    [72, 683, -1.18],
    [816, 797, -0.87],
    [200, 741, 0.57],
    [945, 259, 1.13],
    [175, 339, 0.5],
  ]
  const palette = ['#a36bff', '#ff5093', '#ffc219', '#0ac99c', '#fc7650']
  const confetti = new InstancedMesh(
    new PlaneGeometry(11, 24),
    new MeshPhongMaterial({ side: DoubleSide, shininess: 12 }),
    120,
  )
  confetti.frustumCulled = false
  scene.add(confetti)
  for (let i = 0; i < 120; i++) confetti.setColorAt(i, new Color(palette[i % palette.length]))
  const dummy = new Object3D(),
    pointer = new Vector2(),
    target = new Vector2()
  let time = 0,
    last = 0,
    frame = 0,
    visible = false,
    paused = false,
    dead = false,
    particles = []
  const draw = () => {
    const shift = Math.max(0, camera.top / 1.1 - 852)
    floats.forEach(({ mesh, x, y, z, angle }, i) => {
      const phase = time * 0.84 + i * 3.9
      mesh.position.set(
        x + Math.cos(phase) * 7 + pointer.x * (17 + z * 0.2),
        y + shift * 0.5 + Math.sin(phase) * 11 + pointer.y * (14 + z * 0.16),
        z,
      )
      mesh.rotation.set(
        0.08 * Math.sin(phase),
        i > 4 ? time * 0.8 + i : i > 2 ? 0.4 * Math.sin(phase) : 0,
        angle + 0.075 * Math.cos(phase),
      )
    })
    let count = 0
    function piece(x, y, z, spin, angle, size) {
      dummy.position.set(x, y, z)
      dummy.rotation.set(0.28, spin, angle)
      dummy.scale.setScalar(size)
      dummy.updateMatrix()
      confetti.setMatrixAt(count++, dummy.matrix)
    }
    items.forEach(([x, y, a], i) =>
      piece(
        x + Math.cos(time + i) * 9 + pointer.x * 16,
        y + Math.sin(time + i) * 16 + pointer.y * 14 + shift * 0.5,
        5,
        Math.sin(time + i),
        a + Math.cos(time + i) * 0.3,
        0.67 + (i % 3) * 0.16,
      ),
    )
    for (const { start, x, y, vx, vy, spin } of particles) {
      const t = time - start
      piece(
        x + vx * t,
        y + vy * t - 570 * t * t,
        125,
        spin + 5 * t,
        spin + 7 * t,
        Math.min(1.3, Math.max(0, 2 - t) * 3),
      )
    }
    confetti.count = count
    confetti.instanceMatrix.needsUpdate = true
    renderer.render(scene, camera)
  }
  function tick(stamp) {
    frame = 0
    if (!visible || paused || dead || document.hidden) return
    frame = requestAnimationFrame(tick)
    if (stamp - last < 1000 / (particles.length ? 60 : 36)) return
    const dt = Math.min(0.06, (stamp - last) / 1000)
    last = stamp
    time += dt
    pointer.lerp(target, 1 - Math.exp(-dt * 5))
    if (particles.length && time - particles[0].start > 2) particles = []
    draw()
  }
  function sync() {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    if (!paused && visible && !document.hidden && !dead) frame = requestAnimationFrame(tick)
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = host
    if (!w || !h || dead) return
    const aspect = (h * 1.1) / (w * 1.3)
    camera.top = 1300 * aspect
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5, 1600 / (w * 1.3)))
    renderer.setSize(w * 1.3, h * 1.1, false)
    draw()
  }
  function track(e) {
    if (e.pointerType === 'touch' || !visible || paused) return
    const box = host.getBoundingClientRect()
    target
      .set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - (2 * (e.clientY - box.top)) / box.height)
      .clampScalar(-1, 1)
  }
  const ro = new ResizeObserver(resize)
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  function dispose() {
    if (dead) return
    dead = true
    sync()
    ro.disconnect()
    io.disconnect()
    document.removeEventListener('visibilitychange', sync)
    window.removeEventListener('pointermove', track)
    canvas.removeEventListener('webglcontextlost', onLost)
    scene.traverse((m) => {
      m.geometry?.dispose()
      m.material?.dispose()
    })
    confetti.dispose()
    renderer.dispose()
    canvas.remove()
  }
  function onLost() {
    dispose()
    lost()
  }
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.setAttribute('aria-hidden', 'true')
  host.append(canvas)
  resize()
  ro.observe(host)
  io.observe(host)
  document.addEventListener('visibilitychange', sync)
  window.addEventListener('pointermove', track, { passive: true })
  return {
    dispose,
    pause(value) {
      paused = value
      sync()
    },
    pop() {
      if (dead || paused) return
      particles = Array.from({ length: 94 }, (_, i) => ({
        start: time,
        x: i % 2 ? 775 : 220,
        y: 370,
        vx: Math.random() * 800 - 400,
        vy: 300 + Math.random() * 590,
        spin: Math.random() * 6.28,
      }))
    },
  }
}
