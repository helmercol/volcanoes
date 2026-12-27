import { createScene } from './render.js'
import { selectProfile } from './profiles/index.js'
import { createOrbit } from './orbit.js'

const profile = selectProfile(new URLSearchParams(location.search).get('perfil'))
const { art, name, views } = profile
const path = import.meta.env.BASE_URL + 'terrain/'
document.title = name + ' · Lanzarote, materia digital — Galvis Editorial'
document.querySelector('#title').lastChild.textContent = ' ' + name
document.querySelector('.coordinates').textContent = profile.coordinates
const image = document.querySelector('#description')
image.alt = profile.description
document.querySelector('picture source').srcset = path + views.portrait
image.src = path + views.landscape

const canvas = document.querySelector('canvas')
canvas.setAttribute('aria-label', 'Explorar ' + name)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const context = canvas.getContext('webgl2')
if (context) {
  try {
    start(await createScene(canvas, context, profile))
  } catch (error) {
    console.error(name + ' · vista estática', error)
  }
}

function start(scene) {
  const { uniforms } = scene
  const listeners = new AbortController()
  function on(target, event, handler) {
    target.addEventListener(event, handler, { signal: listeners.signal })
  }
  let frame = 0, last = 0, visible = true, lost = false
  let dirty = true, pointer, previous, speed = 0, slowTime = 0
  let lastDraw = 0
  let quality = innerWidth < 720 ? 1 : 2
  function invalidate() {
    dirty = true
    schedule()
  }
  function resize() {
    scene.resize(art.quality[quality])
    slowTime = 0
    invalidate()
  }

  function schedule() {
    if (!frame && visible && !lost && !document.hidden && (dirty || orbit.moving || active())) {
      frame = requestAnimationFrame(render)
    }
  }
  function active() {
    return !reduced.matches
  }
  function render(now) {
    frame = 0
    const elapsed = last ? (now - last) / 1000 : 0
    const dt = Math.min(elapsed, .08)
    last = now
    const turning = orbit.moving
    orbit.step(dt)
    if (active()) {
      const moving = turning || pointer || speed || uniforms.energy.value || uniforms.pulse.value < 1
      if (!dirty && !moving && now - lastDraw < 125) {
        schedule()
        return
      }
      if (pointer) {
        const point = scene.pick(pointer.x, pointer.y)
        if (point) uniforms.cursor.value.copy(point)
        else speed = 0
        if (!orbit.moving) pointer = null
      }
      uniforms.energy.value += (speed - uniforms.energy.value) * (1 - Math.exp(-dt / .045))
      speed *= Math.exp(-dt / art.decay)
      if (uniforms.energy.value < .004 && speed < .004) uniforms.energy.value = 0
      uniforms.time.value += dt
      uniforms.pulse.value = Math.min(1, uniforms.pulse.value + dt / art.pulseDuration)
      if (moving) slowTime = elapsed > .042 ? slowTime + dt : Math.max(0, slowTime - dt)
      if (slowTime > 2 && quality > 0) {
        quality--
        resize()
      }
    }
    lastDraw = now
    scene.draw()
    dirty = false
    schedule()
  }
  function stop() {
    cancelAnimationFrame(frame)
    frame = last = 0
    previous = pointer = null
    speed = 0
    if (orbit.moving) dirty = true
    orbit.stop()
  }
  function update() {
    stop()
    uniforms.energy.value = uniforms.time.value = 0
    uniforms.pulse.value = 1
    dirty = true
    schedule()
  }

  function suspend() {
    previous = pointer = null
    speed = uniforms.energy.value = 0
    uniforms.pulse.value = 1
    invalidate()
  }
  function hover(event, position) {
    if (!active()) return
    if (previous) {
      const dt = Math.max(1, event.timeStamp - previous.timeStamp)
      const distance = Math.hypot(event.clientX - previous.clientX, event.clientY - previous.clientY)
      speed = Math.min(1, distance / dt / 0.9)
    }
    previous = event
    pointer = position
  }
  on(canvas, 'pointerleave', () => {
    previous = pointer = null
    speed = 0
  })
  function pulse(x, y) {
    if (!active() || orbit.moving || orbit.dragging) return
    const point = scene.pick(x, y)
    if (!point) return
    uniforms.origin.value.copy(point)
    uniforms.pulse.value = 0
  }
  const orbit = createOrbit(art.view, canvas, on, scene.aim, invalidate, suspend, pulse, hover, () => !active())
  on(reduced, 'change', update)
  on(window, 'resize', resize)
  on(document, 'visibilitychange', () => {
    if (document.hidden) stop()
    else schedule()
  })
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) schedule()
    else stop()
  })
  observer.observe(canvas)
  on(canvas, 'webglcontextlost', event => {
    event.preventDefault()
    lost = true
    canvas.hidden = true
    update()
  })
  on(canvas, 'webglcontextrestored', () => {
    lost = false
    canvas.hidden = false
    resize()
    update()
  })
  on(window, 'pagehide', event => {
    stop()
    if (!event.persisted) {
      observer.disconnect()
      listeners.abort()
      scene.dispose()
    }
  })
  on(window, 'pageshow', schedule)
  canvas.hidden = false
  resize()
  update()
}
