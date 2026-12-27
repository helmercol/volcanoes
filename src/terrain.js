import * as THREE from 'three'

export async function loadTerrain({ art, terrain, impacts }) {
  const path = import.meta.env.BASE_URL + 'terrain/'
  const [info, bytes] = await Promise.all([terrain.manifest, terrain.heights].map(async (name, index) => {
    const response = await fetch(path + name)
    if (!response.ok) throw new Error(name + ' HTTP ' + response.status)
    return index === 0 ? response.json() : response.arrayBuffer()
  }))
  const { width, height, stepEast, stepSouth } = info
  if (bytes.byteLength !== width * height * 2) throw new Error('Tamaño de relieve incorrecto')
  const heights = new DataView(bytes)
  const [cx, cz, base] = art.focus
  const mesh = new THREE.PlaneGeometry(1, 1, width - 1, height - 1)
  const position = mesh.attributes.position
  const shade = new Float32Array(position.count)
  for (let i = 0; i < position.count; i++) {
    const x = i % width, z = Math.floor(i / width)
    const h = heights.getInt16(i * 2, true)
    position.setXYZ(i, (x - cx) * stepEast, h - base, (z - cz) * stepSouth)
    const edge = Math.min(x, width - x - 1, z, height - z - 1)
    shade[i] = THREE.MathUtils.smoothstep(edge, 0, 38) * THREE.MathUtils.smoothstep(h, 0, 150)
  }
  mesh.computeVertexNormals()
  const normal = mesh.attributes.normal
  const sun = new THREE.Vector3(-0.84, 0.68, 0.38).normalize()
  const vector = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    const light = Math.max(0, vector.fromBufferAttribute(normal, i).dot(sun))
    const altitude = THREE.MathUtils.smoothstep(position.getY(i), -200, 150)
    shade[i] *= (0.2 + light ** 1.85) * (0.25 + altitude * 0.75)
  }
  mesh.setAttribute('tone', new THREE.BufferAttribute(shade, 1))
  const { stride, offset } = impacts
  const columns = Math.ceil((width - offset) / stride)
  const rows = Math.ceil((height - offset) / stride)
  const surface = new THREE.PlaneGeometry(1, 1, columns - 1, rows - 1)
  for (let i = 0; i < surface.attributes.position.count; i++) {
    const x = (i % columns) * stride + offset
    const z = Math.floor(i / columns) * stride + offset
    const index = z * width + x
    vector.fromBufferAttribute(position, index)
    surface.attributes.position.setXYZ(i, vector.x, vector.y, vector.z)
  }
  return { mesh, surface, grains: scatter(mesh, width, height, art) }
}

function scatter(mesh, width, height, art) {
  let seed = art.seed
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const position = mesh.attributes.position
  const tone = mesh.attributes.tone
  const grains = [], lines = [], dust = []
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
  const max = art.quality.at(-1).grains
  while (grains.length < max * 6) {
    const x = Math.floor(random() * (width - 1)), z = Math.floor(random() * (height - 1))
    const index = z * width + x
    const light = tone.getX(index)
    const density = THREE.MathUtils.smoothstep(position.getY(index), -250, 100)
    if (random() > light * (0.12 + 1.4 * density)) continue
    a.fromBufferAttribute(position, index)
    b.fromBufferAttribute(position, index + 1)
    c.fromBufferAttribute(position, index + width)
    let u = random(), v = random()
    if (u + v > 1) {
      u = 1 - u
      v = 1 - v
      a.fromBufferAttribute(position, index + width + 1)
    }
    const grain = a.clone().multiplyScalar(1 - u - v).addScaledVector(b, u).addScaledVector(c, v)
    grain.y += 1 + random() * 3
    grains.push(...grain, light * (0.48 + random()), random(), random())
    if (random() < 0.075 && x < width - 5 && z < height - 5) {
      const phase = random(), loose = random()
      const brightness = 0.45 + random() * 0.55
      const step = random() < 0.65 ? 1 : width
      const length = 1 + Math.floor(random() * 4)
      for (let j = 0; j < length; j++) {
        const site = index + j * step
        const next = site + (j === 0 && random() < .4 ? (step === 1 ? width : 1) : step)
        for (const k of [site, next]) {
          lines.push(position.getX(k), position.getY(k) + 2, position.getZ(k), tone.getX(k) * brightness, phase, loose)
        }
      }
    }
    if (random() < 0.04 && grain.length() > 470) {
      grain.y += 6 + random() ** 2 * 65
      dust.push(...grain, light * 0.65, random(), 1)
    }
  }
  return { grains: geometry(grains), lines: geometry(lines), dust: geometry(dust) }
}

function geometry(values) {
  const buffer = new THREE.InterleavedBuffer(new Float32Array(values), 6)
  const result = new THREE.BufferGeometry()
  result.setAttribute('position', new THREE.InterleavedBufferAttribute(buffer, 3, 0))
  result.setAttribute('tone', new THREE.InterleavedBufferAttribute(buffer, 1, 3))
  result.setAttribute('grain', new THREE.InterleavedBufferAttribute(buffer, 2, 4))
  return result
}
