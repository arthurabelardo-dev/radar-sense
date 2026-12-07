import { useEffect, useState } from 'react'
import Radar from './Radar.jsx'
import { subscribeToReadings } from './communication/radar.js'

const HISTORY_LIMIT = 10
const clock = new Intl.DateTimeFormat('pt-BR', { timeStyle: 'medium' })

function Monitor({ source }) {
  const simulated = source === 'simulator'
  const [connection, setConnection] = useState('waiting')
  const live = connection === 'live'
  const status = simulated ? 'Simulação ativa' : {
    waiting: 'Aguardando leituras do Wokwi',
    live: 'Wokwi conectado',
    disconnected: 'Wokwi desconectado',
  }[connection]
  const active = simulated || live
  const [latest, setReading] = useState(null)
  const reading = active ? latest : null
  const [history, setHistory] = useState([])

  useEffect(() => {
    let sequence = 0
    return subscribeToReadings(source, next => {
      setReading(next)
      if (next.detected) {
        const entry = { ...next, id: ++sequence, time: clock.format(new Date()) }
        setHistory(previous => [entry, ...previous].slice(0, HISTORY_LIMIT))
      }
    }, setConnection)
  }, [source])

  return (
    <>
      <section className="instrument" aria-label="Monitor de varredura">
        <header className="panel-header">
          <h2>Varredura</h2>
          <span role="status" className={active ? 'status active' : 'status'}>
            {source === 'hardware' ? 'Hardware desconectado' : status}
          </span>
        </header>
        <div className="monitor">
          <div className="radar-display">
            <Radar reading={reading} />
          </div>
          <dl>
            <div className="metric">
              <dt>Ângulo</dt>
              <dd className="metric-value">{reading ? `${reading.angle}°` : '—'}</dd>
            </div>
            <div className="metric">
              <dt>Distância</dt>
              <dd className="metric-value">
                {reading?.detected ? <>{reading.distance} <small>cm</small></> : '—'}
              </dd>
            </div>
            <div className={reading?.detected ? 'metric detection detected' : 'metric detection'}>
              <dt>Detecção</dt>
              <dd>{reading ? (reading.detected ? 'Objeto detectado' : 'Setor vazio') : 'Sem leitura'}</dd>
            </div>
          </dl>
        </div>
        <p className="note">{simulated ? 'Alvo simulado a 60 cm, entre 45° e 65°.' : source === 'wokwi' ? 'Leituras do ESP32 virtual por MQTT.' : 'Aguardando dados do ESP32.'}</p>
      </section>
      <section className="history" aria-label="Histórico de detecções">
        <header className="panel-header">
          <h2>Histórico de detecções</h2>
          <span>Últimas {HISTORY_LIMIT}</span>
        </header>
        {history.length ? (
          <table>
            <thead><tr><th>Hora</th><th>Ângulo</th><th>Distância</th></tr></thead>
            <tbody>{history.map(entry => (
              <tr key={entry.id}><td>{entry.time}</td><td>{entry.angle}°</td><td>{entry.distance} cm</td></tr>
            ))}</tbody>
          </table>
        ) : <p className="note">Nenhuma detecção nesta sessão.</p>}
      </section>
    </>
  )
}

export default function App() {
  const [source, setSource] = useState('simulator')
  return (
    <main>
      <header className="masthead">
        <div>
          <h1>Radar Sense</h1>
          <p>Radar de mesa interativo · Ideathon UFPE</p>
        </div>
        <label className="source-picker">Origem dos dados
          <select value={source} onChange={event => setSource(event.target.value)}>
            <option value="simulator">Simulador</option>
            <option value="wokwi">Wokwi · ESP32 virtual</option>
            <option value="hardware">Hardware · ESP32</option>
          </select>
        </label>
      </header>
      <Monitor key={source} source={source} />
    </main>
  )
}
