import * as THREE from 'three'
import { loadTerrain } from './terrain.js'

const vertexShader = `
attribute float tone;
attribute vec2 grain;
uniform float time, scale, radius, tremor, spread, intensity, dispersion;
uniform vec3 cursor, origin;
uniform float energy, pulse;
varying float brightness, accent;
void main() {
  vec3 p = position;
  float distanceToCursor = length(p - cursor);
  float nearCursor = 1. - smoothstep(0., radius, distanceToCursor);
  float d = length(p - origin);
  float offset = (d - pulse * radius) / 80.;
  float wave = exp(-offset * offset);
  float impulse = wave * sin(3.14159 * pulse) * (1. - smoothstep(0., radius, d));
  float force = intensity * (nearCursor * energy + impulse);
  float phase = grain.x * 6.283 + time * 14.;
  p.y += tremor * force * sin(phase + distanceToCursor * .055);
  #ifdef FRAGMENT
    float loose = smoothstep(.72, .98, grain.y);
    vec3 direction = vec3(cos(phase - time * 14.), .55, sin(phase - time * 14.));
    float lift = nearCursor * energy + impulse * .8;
    p += direction * loose * spread * dispersion * intensity * lift;
    #ifdef DUST
      p += 1.5 * vec3(sin(phase * .06), cos(phase * .04), 0.);
    #endif
  #endif
  vec4 view = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * view;
  float fade = 1. - smoothstep(.26, .68, length(gl_Position.xy * vec2(.43, .6)));
  brightness = tone * fade;
  accent = min(.65, force * .7);
  gl_PointSize = scale * (1. + grain.x * 1.7);
}`

const fragmentShader = `
uniform vec3 background, stone, cactus;
varying float brightness, accent;
void main() {
  float level = brightness;
  #ifdef ROCK
    float noise = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005837))));
    level *= .14 + noise * .29;
  #endif
  #ifdef POINTS
    vec2 g = gl_PointCoord - .5;
    if (dot(g,g) > .25) discard;
  #endif
  vec3 pigment = mix(stone, cactus, accent);
  gl_FragColor = vec4(mix(background, pigment, clamp(level,0.,1.)), 1.);
}`

export async function createScene(canvas, context, profile) {
  const { art } = profile
  const { mesh, surface, grains } = await loadTerrain(profile)
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: false })
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 10000)
  const scene = new THREE.Scene()
  const color = value => new THREE.Color(value).convertLinearToSRGB()
  const uniforms = {}
  for (const [name, value] of Object.entries({
    background: color(art.background), stone: color(art.stone), cactus: color(art.cactus),
    tremor: art.tremor, spread: art.spread, radius: art.radius,
    scale: 1, time: 0, pulse: 1, energy: 0, intensity: 1, dispersion: 1,
    cursor: new THREE.Vector3(), origin: new THREE.Vector3()
  })) uniforms[name] = { value }
  renderer.setClearColor(art.background)
  function material(defines) {
    return new THREE.ShaderMaterial({ uniforms, defines, vertexShader, fragmentShader })
  }
  const rock = new THREE.Mesh(mesh, material({ ROCK: 1 }))
  const sparse = new THREE.BufferGeometry()
  sparse.setAttribute('position', mesh.attributes.position)
  sparse.setAttribute('tone', mesh.attributes.tone)
  const triangles = []
  const width = mesh.parameters.widthSegments + 1
  const height = mesh.parameters.heightSegments + 1
  for (let z = 0; z < height - 2; z += 2) {
    for (let x = 0; x < width - 2; x += 2) {
      const i = z * width + x
      const next = i + 2 * width
      triangles.push(i, next, i + 2, next, next + 2, i + 2)
    }
  }
  sparse.setIndex(triangles)
  scene.add(
    rock,
    new THREE.Points(grains.grains, material({ FRAGMENT: 1, POINTS: 1 })),
    new THREE.LineSegments(grains.lines, material({ FRAGMENT: 1 })),
    new THREE.Points(grains.dust, material({ FRAGMENT: 1, POINTS: 1, DUST: 1 }))
  )
  const proxy = new THREE.Mesh(surface, rock.material)
  const ray = new THREE.Raycaster()
  const screen = new THREE.Vector2()
  function pick(x, y) {
    screen.set(x * 2 - 1, 1 - y * 2)
    ray.setFromCamera(screen, camera)
    return ray.intersectObject(proxy)[0]?.point
  }
  function aim({ azimuth, elevation, zoom }) {
    const angle = THREE.MathUtils.degToRad(azimuth)
    const tilt = THREE.MathUtils.degToRad(elevation)
    camera.position.setFromSphericalCoords(art.view.distance, Math.PI / 2 - tilt, angle)
    camera.lookAt(0, 0, 0)
    camera.zoom = zoom
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function resize(quality) {
    const w = canvas.clientWidth, h = canvas.clientHeight
    const view = art.view
    const span = w < h ? art.mobileWidth : Math.max(view.width, w / h * 1060)
    camera.left = -span / 2
    camera.right = span / 2
    camera.top = span * h / w / 2
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    rock.geometry = quality === art.quality[2] ? mesh : sparse
    const ratio = Math.min(devicePixelRatio, quality.ratio)
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    uniforms.scale.value = ratio * Math.min(1.35, Math.max(.78, w / 1150))
    const fraction = quality.grains / art.quality.at(-1).grains
    for (const geometry of Object.values(grains)) {
      geometry.setDrawRange(0, Math.floor(geometry.attributes.position.count * fraction / 2) * 2)
    }
  }
  return {
    uniforms, pick, resize, aim,
    draw: () => renderer.render(scene, camera),
    dispose() {
      for (const object of scene.children) {
        if (object !== rock) object.geometry.dispose()
        object.material.dispose()
      }
      mesh.dispose()
      sparse.dispose()
      surface.dispose()
      renderer.dispose()
    }
  }
}
