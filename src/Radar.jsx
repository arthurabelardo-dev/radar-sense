const RANGE_CM = 100
const RADIUS = 200
const rings = [20, 40, 60, 80, 100]
const bearings = [0, 30, 60, 90, 120, 150, 180]

export default function Radar({ reading }) {
  return (
    <svg className="radar" viewBox="-240 -233 480 263" role="img" aria-label="Radar semicircular de 0 a 180 graus, com alcance de 100 centímetros">
      <g className="grid" fill="none">
        {rings.map(cm => {
          const r = RADIUS * cm / RANGE_CM
          return <path key={cm} d={`M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0`} />
        })}
        {bearings.map(angle => (
          <line key={angle} x2={RADIUS} transform={`rotate(${-angle})`} />
        ))}
      </g>
      <g className="scale" textAnchor="middle">
        {bearings.map(angle => {
          const radians = angle * Math.PI / 180
          return <text key={angle} x={219 * Math.cos(radians)} y={-219 * Math.sin(radians) + 4}>{angle}°</text>
        })}
        {rings.map(cm => <text key={cm} x={-RADIUS * cm / RANGE_CM} y="17">{cm}</text>)}
        <text x="-222" y="17">cm</text>
      </g>
      {reading && (
        <g className="sweep" transform={`rotate(${-reading.angle})`}>
          <line x2={RADIUS} stroke="#7df8ae" strokeWidth="2" />
          {reading.detected && Number.isFinite(reading.distance) && reading.distance >= 0 && reading.distance <= RANGE_CM && (
            <g transform={`translate(${RADIUS * reading.distance / RANGE_CM} 0)`}>
              <circle className="echo-ring" r="9" />
              <circle className="echo" r="5" />
            </g>
          )}
        </g>
      )}
    </svg>
  )
}
