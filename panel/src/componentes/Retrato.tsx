import { useMemo } from 'react'
import { type Agent } from '../datos/data'
import { status, useStore } from '../datos/store'
import { pixeles } from './sprite'

const FONDO = { dir: '#3b2fd0', mk: '#b9c5ff', co: '#ffc4ba' }
const MARCO = { need: 'var(--coral)', work: 'var(--azul)', idle: 'var(--contorno)', off: 'var(--contorno)' }

export default function Retrato({ a, size = 36, pulso = true }: { a: Agent; size?: number; pulso?: boolean }) {
  const { s } = useStore(), k = status(s, a.id).k, px = useMemo(() => pixeles(a), [a])
  const lado = Math.max(2, Math.round((size - 4) / 16)) * 16 + 4 // píxeles enteros
  return <svg width={lado} height={lado} viewBox="-1 -4 16 16" shapeRendering="crispEdges" aria-hidden="true"
    className={`block flex-none border-2 ${k === 'need' && pulso ? 'parpadea' : ''} ${k === 'off' ? 'opacity-45 grayscale' : ''}`} style={{ borderColor: MARCO[k], background: FONDO[a.dept] }}>
    {px.map(([x, y, c], i) => <rect key={i} x={x} y={y} width="1" height="1" style={{ fill: c }} />)}
  </svg>
}
