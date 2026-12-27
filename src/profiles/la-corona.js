const art = {
  background: '#111310',
  stone: '#e8e2d3',
  cactus: '#8fae73',
  focus: [233, 151, 500],
  view: {
    azimuth: 32, elevation: 48, width: 1790, distance: 4200,
    elevationLimits: [28, 76], zoomLimits: [0.8, 1.6], zoomStep: 0.2,
    dragThreshold: 6, degreesPerPixel: 0.24, damping: 0.065
  },
  mobileWidth: 1250,
  seed: 1637,
  quality: [
    { grains: 15000, ratio: 1 },
    { grains: 35000, ratio: 1.25 },
    { grains: 60000, ratio: 1.5 }
  ],
  tremor: 5, spread: 31, radius: 300, decay: 0.24, pulseDuration: 1.15
}

export const laCorona = {
  art,
  terrain: { manifest: 'corona.json', heights: 'corona.bin' },
  views: { landscape: 'corona.webp', portrait: 'vertical.webp' },
  impacts: { stride: 3, offset: 1 },
  name: 'La Corona',
  coordinates: '29.1845° N · 13.4834° O',
  description: 'Relieve de La Corona en puntos y fragmentos de retícula, con el cráter visto en oblicuo.'
}
