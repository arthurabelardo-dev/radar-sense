import { connect } from 'mqtt'

const broker = import.meta.env.VITE_RADAR_MQTT_URL || 'wss://test.mosquitto.org:8081/mqtt'
const topic = import.meta.env.VITE_RADAR_MQTT_TOPIC || 'radar-sense/demo-7a2cf9e1/reading'

export function subscribeToWokwi(onReading, onStatus) {
  onStatus('waiting')
  const client = connect(broker, { connectTimeout: 8000, reconnectPeriod: 2000 })
  let timeout

  function disconnected() {
    clearTimeout(timeout)
    onStatus('disconnected')
  }

  client.on('connect', () => {
    onStatus('waiting')
    client.subscribe(topic, error => {
      if (error) disconnected()
    })
  })

  client.on('message', (messageTopic, payload, packet) => {
    if (messageTopic !== topic || packet.retain || payload.length > 256) return
    let reading
    try {
      reading = JSON.parse(payload.toString())
    } catch {
      return
    }
    if (!reading || !Number.isFinite(reading.angle) || reading.angle < 0 || reading.angle > 180) return
    if (reading.detected === true) {
      if (!Number.isFinite(reading.distance) || reading.distance <= 0 || reading.distance > 100) return
    } else if (reading.detected !== false || reading.distance !== null) {
      return
    }
    onReading(reading)
    onStatus('live')
    clearTimeout(timeout)
    timeout = setTimeout(disconnected, 5000)
  })

  client.on('offline', disconnected)
  client.on('error', disconnected)

  return () => {
    clearTimeout(timeout)
    client.removeAllListeners()
    client.end(true)
  }
}
