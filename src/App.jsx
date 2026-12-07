import Radar from './Radar.jsx'
import { useEffect, useState } from 'react'
import { subscribeToReadings } from './communication/radar.js'

export default function App() {
  const [reading, setReading] = useState(null)
  useEffect(() => subscribeToReadings(setReading), [])

  return (
    <main>
      <h1>Radar Sense</h1>
      <p>Radar de mesa interativo · Ideathon UFPE</p>
      <section>
        <h2>Varredura simulada</h2>
        <p>Alvo de teste a 60 cm, entre 45° e 65°.</p>
        <div className="monitor">
          <Radar reading={reading} />
          {reading && (
            <dl>
              <dt>Ângulo</dt>
              <dd>{reading.angle}°</dd>
              <dt>Distância</dt>
              <dd>{reading.detected ? `${reading.distance} cm` : '—'}</dd>
              <dt>Detecção</dt>
              <dd>{reading.detected ? 'Objeto detectado' : 'Setor vazio'}</dd>
            </dl>
          )}
        </div>
      </section>
    </main>
  )
}
