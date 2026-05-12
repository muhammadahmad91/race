import { LANES } from "./lanes"

export function randomLane() {
  return LANES[Math.floor(Math.random() * LANES.length)]
}

export function randomId() {
  return Math.random()
}