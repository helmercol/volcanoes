import { art } from './config.js'

const view = art.view
const clamp = (value, [min, max]) => Math.max(min, Math.min(max, value))
const initial = { azimuth: view.azimuth, elevation: view.elevation, zoom: 1 }

export function createOrbit(canvas, on, aim, invalidate, suspend, pulse, hover, immediate) {
  const current = { ...initial }
  const target = { ...initial }
  let gesture
  let moving = false

  function settle() {
    Object.assign(current, target)
    aim(current)
    moving = false
  }

  function change(azimuth, elevation, zoom) {
    suspend()
    target.azimuth = azimuth
    target.elevation = clamp(elevation, view.elevationLimits)
    target.zoom = clamp(zoom, view.zoomLimits)
    moving = true
    if (immediate()) settle()
    invalidate()
  }

  function step(dt) {
    if (!moving) return
    const fraction = 1 - Math.exp(-dt / view.damping)
    for (const key of ['azimuth', 'elevation', 'zoom']) {
      current[key] += (target[key] - current[key]) * fraction
    }
    if (Math.abs(current.azimuth - target.azimuth) < .02 &&
        Math.abs(current.elevation - target.elevation) < .02 &&
        Math.abs(current.zoom - target.zoom) < .0002) {
      settle()
    } else {
      aim(current)
    }
  }

  function zoom(direction) {
    const next = target.zoom + direction * view.zoomStep
    change(target.azimuth, target.elevation, Math.round(next * 100) / 100)
  }
  function reset() {
    const turn = Math.round((current.azimuth - initial.azimuth) / 360)
    change(initial.azimuth + 360 * turn, initial.elevation, initial.zoom)
  }
  on(canvas, 'keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const { azimuth, elevation, zoom: scale } = target
    switch (event.key) {
      case 'ArrowLeft': change(azimuth + 8, elevation, scale); break
      case 'ArrowRight': change(azimuth - 8, elevation, scale); break
      case 'ArrowUp': change(azimuth, elevation + 5, scale); break
      case 'ArrowDown': change(azimuth, elevation - 5, scale); break
      case '+': case '=': zoom(1); break
      case '-': zoom(-1); break
      case 'Home': reset(); break
      case 'Enter': case ' ': pulse(.5, .5); break
      default: return
    }
    event.preventDefault()
  })

  on(canvas, 'pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || gesture) return
    // A new press anchors the gesture to the currently visible view.
    if (moving) {
      change(current.azimuth, current.elevation, current.zoom)
      settle()
    } else {
      suspend()
    }
    gesture = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      azimuth: current.azimuth, elevation: current.elevation, dragged: false
    }
    canvas.setPointerCapture(event.pointerId)
  })

  function drag(event) {
    const dx = event.clientX - gesture.x
    const dy = event.clientY - gesture.y
    if (!gesture.dragged) {
      if (Math.hypot(dx, dy) < view.dragThreshold) return
      gesture.dragged = true
      gesture.scrolling = event.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)
      if (!gesture.scrolling) canvas.classList.add('dragging')
    }
    if (gesture.scrolling) return
    const azimuth = gesture.azimuth - dx * view.degreesPerPixel
    const elevation = clamp(gesture.elevation + dy * view.degreesPerPixel, view.elevationLimits)
    if (azimuth !== target.azimuth || elevation !== target.elevation) {
      change(azimuth, elevation, target.zoom)
    }
  }

  on(canvas, 'pointermove', event => {
    if (gesture) {
      if (event.pointerId === gesture.id) drag(event)
    } else if (event.pointerType !== 'touch') {
      hover(event, hit(event))
    }
  })

  function cancel() {
    if (!gesture) return
    const { id } = gesture
    gesture = null
    canvas.classList.remove('dragging')
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id)
  }
  function hit(event) {
    const rect = canvas.getBoundingClientRect()
    return { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height }
  }
  on(canvas, 'pointerup', event => {
    if (gesture?.id !== event.pointerId) return
    drag(event)
    const tap = !gesture.dragged
    cancel()
    if (tap) {
      const { x, y } = hit(event)
      pulse(x, y)
    }
  })
  for (const type of ['pointercancel', 'lostpointercapture']) {
    on(canvas, type, event => {
      if (gesture?.id === event.pointerId) cancel()
    })
  }
  settle()
  return {
    step,
    get moving() { return moving },
    get dragging() { return gesture?.dragged },
    stop() {
      cancel()
      settle()
    }
  }
}
