import { laCorona } from './la-corona.js'

const profiles = new Map([['la-corona', laCorona]])

export function selectProfile(id) {
  return profiles.get(id) ?? laCorona
}
