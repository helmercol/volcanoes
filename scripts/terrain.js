import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const source = JSON.parse(readFileSync('assets/terrain/la-corona-source.json', 'utf8'))
const file = readFileSync('assets/terrain/' + source.raw_file)
const hash = data => createHash('sha256').update(data).digest('hex')
assert.equal(hash(file), source.sha256)
assert.equal(file.readUInt32LE(0), 0x002a4949)

// Only the checked, uncompressed little-endian TIFF supplied with this project.
const directory = file.readUInt32LE(4)
const tags = new Map()
for (let i = 0; i < file.readUInt16LE(directory); i++) {
  const offset = directory + 2 + i * 12
  const type = file.readUInt16LE(offset + 2)
  const count = file.readUInt32LE(offset + 4)
  const size = { 3: 2, 4: 4, 12: 8 }[type]
  if (!size) continue
  const start = count * size <= 4 ? offset + 8 : file.readUInt32LE(offset + 8)
  const read = { 3: 'readUInt16LE', 4: 'readUInt32LE', 12: 'readDoubleLE' }[type]
  tags.set(file.readUInt16LE(offset), Array.from({ length: count }, (_, j) => file[read](start + j * size)))
}
const scalar = key => tags.get(key)[0]
for (const [key, value] of [[256, source.width], [257, source.height], [258, 16], [259, 1], [277, 1], [339, 2]]) {
  assert.equal(scalar(key), value)
}
const keys = tags.get(34735)
assert.equal(keys[keys.indexOf(2048) + 3], 4326)
assert.equal(keys[keys.indexOf(1025) + 3], 1)
assert.ok(!tags.has(42113))
const [dx, dy] = tags.get(33550)
const [col, row, , west, north] = tags.get(33922)
assert.deepEqual([col, row, west, north], [0, 0, source.tiepoint.longitude, source.tiepoint.latitude])
const bounds = source.bounds_edges_lon_lat
assert.ok(Math.abs(west + dx * source.width - bounds.east) < 1e-9)
assert.ok(Math.abs(north - dy * source.height - bounds.south) < 1e-9)

const raster = Buffer.concat(tags.get(273).map((offset, i) => file.subarray(offset, offset + tags.get(279)[i])))
assert.equal(raster.length, source.width * source.height * 2)
function stats(buffer, width) {
  let min = Infinity, max = -Infinity, zeros = 0, peak
  for (let i = 0; i < buffer.length / 2; i++) {
    const value = buffer.readInt16LE(2 * i)
    min = Math.min(min, value)
    if (value === 0) zeros++
    if (value > max) {
      max = value
      peak = [i % width, Math.floor(i / width)]
    }
  }
  return { min, max, zeros, peak }
}
const original = stats(raster, source.width)
assert.deepEqual([original.min, original.max], [source.minimum_elevation, source.maximum_elevation])
const width = source.width / 3, height = source.height / 3
const data = Buffer.alloc(width * height * 2)
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const index = (y * 3 + 1) * source.width + x * 3 + 1
    data.writeInt16LE(raster.readInt16LE(2 * index), 2 * (y * width + x))
  }
}
const sampled = stats(data, width)
assert.ok(sampled.zeros > 0 && sampled.max > 590)
assert.ok(sampled.peak.every((v, i) => Math.abs(3 * v + 1 - original.peak[i]) < 10))
const latitude = (north + bounds.south) * Math.PI / 360
const radius = 6378137, eccentricity = 0.00669437999014
const factor = Math.sqrt(1 - eccentricity * Math.sin(latitude) ** 2)
const stepEast = 3 * dx * Math.PI / 180 * radius * Math.cos(latitude) / factor
const stepSouth = 3 * dy * Math.PI / 180 * radius * (1 - eccentricity) / factor ** 3
const metadata = {
  width, height, stepEast, stepSouth, bounds, crs: source.crs_from_geotiff,
  axes: 'x east, y up, z south; row-major north to south, west to east',
  format: 'Int16 LE metres, centre of each 3x3 block, NoData absent, zeros retained',
  original, sampled, sha256: hash(data), sourceSha256: source.sha256,
  provider: source.provider, request: source.request_url, license: source.license,
  downloaded: source.download_date, captured: source.capture_date, treatment: 'Galvis Editorial'
}
mkdirSync('public/terrain', { recursive: true })
writeFileSync('public/terrain/corona.bin', data)
writeFileSync('public/terrain/corona.json', JSON.stringify(metadata, null, 2) + '\n')
console.log(metadata)
