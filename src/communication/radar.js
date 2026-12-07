import { subscribeToSimulation } from './simulator.js'
import { subscribeToWokwi } from './wokwi.js'

export function subscribeToReadings(source, onReading, onStatus) {
  if (source === 'simulator') return subscribeToSimulation(onReading)
  if (source === 'wokwi') return subscribeToWokwi(onReading, onStatus)
}
