// Um alvo a 60 cm ocupa o setor de 45° a 65°, inclusive.
export function subscribeToSimulation(onReading) {
  let angle = 0
  let step = 5

  function emitReading() {
    const detected = angle >= 45 && angle <= 65
    onReading({ angle, distance: detected ? 60 : null, detected })

    if (angle === 180) step = -5
    if (angle === 0) step = 5
    angle += step
  }

  emitReading()
  const timer = setInterval(emitReading, 250)
  return () => clearInterval(timer)
}
