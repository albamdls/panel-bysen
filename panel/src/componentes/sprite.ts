import { AGENTS, type Agent } from '../datos/data'

// Muñeco de 14x16 píxeles. k contorno, h pelo, s piel, i piel en sombra, e ojo, t ropa, p pantalón.
const CUERPO = [
  '....kkkkkk....', '..kkhhhhhhkk..', '.khhhhhhhhhhk.', '.khhhhhhhhhhk.', '.khhsssssshhk.', '.khssssssssik.', '.kssessssessk.', '.kssessssessk.',
  '..ksssssssik..', '...kkssssikk..', '..kttkkkkttk..', '.kttttttttttk.', '.ksttttttttsk.', '.kkttttttttkk.', '...kppkkppk...', '...kkk..kkk...',
]
const ROPA = ['#5170ff', '#8b6cf6', '#ffb020', '#22b59a', '#3aa0d8', '#f0619b', '#e8804a', '#4b47a8', '#e0483a', '#6fbf4a', '#b85cc8']
const PELO: Record<string, string> = { '#000': '#2b1d22', '#ff4328': '#b4532a', '#5170ff': '#2c3566' }
const GAFAS = new Set(['jefe', 'revisora', 'verificador', 'metricas', 'linkedin'])

export type Pose = 'quieto' | 'paso1' | 'paso2' | 'teclea'
export type Pixel = [x: number, y: number, color: string]

/** Coordenadas: el muñeco ocupa de x=0 a 13 y de y=0 a 15; el moño y los rizos sobresalen por arriba. */
export function pixeles(a: Agent, pose: Pose = 'quieto'): Pixel[] {
  const [peinado, piel, crudo] = a.face, pelo = PELO[crudo] ?? crudo, ropa = ROPA[AGENTS.findIndex(x => x.id === a.id) % ROPA.length]
  const color: Record<string, string> = { k: '#14111f', h: pelo, s: piel, i: `color-mix(in srgb, ${piel} 80%, #3a1020)`, e: '#14111f', t: ropa, p: '#2d2b4a' }
  const filas = [...CUERPO]
  if (pose === 'paso1') filas[15] = '...kkk........'
  if (pose === 'paso2') filas[15] = '........kkk...'
  if (pose === 'teclea') filas[12] = '.kttsttttsttk.'
  const px: Pixel[] = []
  filas.forEach((f, y) => [...f].forEach((c, x) => color[c] && px.push([x, y, color[c]])))
  const bloque = (x: number, y: number, w: number, h: number, c: string) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) px.push([x + i, y + j, c]) }
  if (peinado === 'long' || peinado === 'bob') { const l = peinado === 'long' ? 8 : 6; bloque(1, 4, 2, l, pelo); bloque(11, 4, 2, l, pelo); bloque(0, 5, 1, l - 1, '#14111f'); bloque(13, 5, 1, l - 1, '#14111f') }
  if (peinado === 'bun') { bloque(5, -3, 4, 3, pelo); bloque(4, -2, 1, 2, '#14111f'); bloque(9, -2, 1, 2, '#14111f'); bloque(5, -4, 4, 1, '#14111f') }
  if (peinado === 'curl') for (const [x, y] of [[1, 1], [3, -1], [6, -2], [9, -1], [11, 1], [0, 3], [12, 3]]) bloque(x, y, 3, 3, pelo)
  if (peinado === 'cap') { const gorra = a.dept === 'co' ? '#e0483a' : '#1f2a5c'; bloque(2, 0, 10, 4, gorra); bloque(9, 3, 7, 2, gorra); bloque(3, 1, 3, 1, '#ffffff55') }
  if (GAFAS.has(a.id)) { for (const x of [3, 9]) { bloque(x, 5, 3, 1, '#14111f'); bloque(x, 8, 3, 1, '#14111f') } bloque(6, 6, 2, 1, '#14111f') }
  return px
}
