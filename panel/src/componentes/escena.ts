// Dibujo isométrico en píxeles: sin suavizado, rellenando fila a fila.
import { type Agent } from '../datos/data'
import { pixeles, type Pose } from './sprite'

export const LOSA = 12 // media anchura de una baldosa, en píxeles de la escena
export const SUELO = { x: 28, y: 22 }
export const MUNDO = { w: (SUELO.x + SUELO.y) * LOSA + 8, h: (SUELO.x + SUELO.y) * LOSA / 2 + 78 }
export type P = { x: number; y: number }
export type Vista = { ox: number; oy: number }
export const proyectar = (v: Vista, x: number, y: number, z = 0): [number, number] => [v.ox + (x - y) * LOSA, v.oy + (x + y) * LOSA / 2 - z]

/** Áreas de cada departamento, con la silla de cada uno de sus agentes. La mesa queda justo delante. */
export const AREAS: { t: string; dept: 'mk' | 'co'; x: number; y: number; w: number; h: number; sillas: [string, number, number][] }[] = [
  { t: 'Ideas', dept: 'mk', x: .6, y: .6, w: 6.6, h: 5.9, sillas: [['tendencias', 2.2, 1.9], ['referentes', 5.4, 1.9], ['metricas', 2.2, 4.5], ['ideas', 5.4, 4.5]] },
  { t: 'Contenido', dept: 'mk', x: 7.8, y: .6, w: 6.6, h: 5.9, sillas: [['redactora', 9.4, 1.9], ['imagen', 12.6, 1.9], ['clips', 9.4, 4.5], ['video', 12.6, 4.5]] },
  { t: 'Redes', dept: 'mk', x: .6, y: 7.1, w: 6.6, h: 5.7, sillas: [['instagram', 2.2, 8.4], ['linkedin', 5.4, 8.4], ['tiktok', 3.8, 11]] },
  { t: 'Revisión', dept: 'mk', x: 7.8, y: 7.1, w: 6.6, h: 5.7, sillas: [['revisora', 9.4, 9.4], ['jefa', 12.6, 9.4]] },
  { t: 'Búsqueda', dept: 'co', x: 17, y: .6, w: 10.4, h: 3.6, sillas: [['buscador', 18.7, 1.9], ['filtro', 22, 1.9], ['comprobador', 25.3, 1.9]] },
  { t: 'Análisis', dept: 'co', x: 17, y: 4.9, w: 10.4, h: 3.6, sillas: [['presencia', 20.4, 6.2], ['oportunidad', 23.8, 6.2]] },
  { t: 'Propuestas', dept: 'co', x: 17, y: 9.2, w: 10.4, h: 3.6, sillas: [['propuestas', 18.7, 10.5], ['verificador', 22, 10.5], ['jefe', 25.3, 10.5]] },
]
/** Silla de cada agente. */
export const MESAS: Record<string, P> = Object.fromEntries([
  ...AREAS.flatMap(z => z.sillas.map(([id, x, y]) => [id, { x, y }] as const)),
  ['directora', { x: 24, y: 17.4 }],
])
export const DESCANSO: P[] = [{ x: 3, y: 16.2 }, { x: 5.4, y: 15.8 }, { x: 2.2, y: 18.4 }, { x: 4.4, y: 18 }, { x: 6.8, y: 17.4 }, { x: 3.4, y: 20.2 }, { x: 6, y: 20 }, { x: 7.6, y: 15.4 }]
/** Cola delante de tu mesa, en horizontal en pantalla: al avanzar x, retrocede y. */
export const cola = (i: number): P => i < 5 ? { x: 11.8 + i * 1.6, y: 21 - i * 1.6 } : { x: 10.8 + (i - 5) * 1.6, y: 19 - (i - 5) * 1.6 }
export const ZONAS = [
  { t: 'Marketing', x: .2, y: .2, w: 14.6, h: 13, c: '#5170ff' },
  { t: 'Comercial', x: 16.6, y: .2, w: 11.2, h: 13, c: '#ffb45c' },
  { t: 'Descanso', x: .4, y: 14.4, w: 8.4, h: 7.2, c: '#a3a3ad' },
  { t: 'Tu mesa', x: 9.6, y: 14.4, w: 11, h: 7.2, c: '#fd5943' },
  { t: 'Dirección', x: 21.4, y: 14.4, w: 6.2, h: 7.2, c: '#f5f3ef' },
]

/** Por los pasillos: se sale de la mesa, se baja hasta el corredor central y se va al destino. */
export function ruta(de: P, a: P): P[] {
  const salida = (p: P): P[] => p.y < 13.4 ? [{ x: p.x - 1.5, y: p.y }, { x: p.x - 1.5, y: 13.5 }] : [{ x: p.x, y: 13.5 }]
  if (de.y >= 13.4 && a.y >= 13.4) return [a]
  return [...salida(de), ...salida(a).reverse(), a]
}

type C = CanvasRenderingContext2D
function poligono(g: C, pts: [number, number][], color: string) {
  g.fillStyle = color
  const ys = pts.map(p => p[1])
  for (let y = Math.floor(Math.min(...ys)); y < Math.ceil(Math.max(...ys)); y++) {
    const cortes: number[] = []
    pts.forEach(([x1, y1], i) => { const [x2, y2] = pts[(i + 1) % pts.length], m = y + .5; if ((y1 <= m && y2 > m) || (y2 <= m && y1 > m)) cortes.push(x1 + (m - y1) / (y2 - y1) * (x2 - x1)) })
    cortes.sort((a, b) => a - b)
    for (let i = 0; i + 1 < cortes.length; i += 2) g.fillRect(Math.round(cortes[i]), y, Math.round(cortes[i + 1]) - Math.round(cortes[i]), 1)
  }
}
function linea(g: C, [x0, y0]: [number, number], [x1, y1]: [number, number], color: string) {
  g.fillStyle = color
  const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))))
  for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1)
}
/** Bloque con tapa, dos caras visibles y contorno. */
function caja(g: C, v: Vista, x: number, y: number, w: number, d: number, z: number, h: number, tapa: string, izq: string, der: string) {
  const p = (a: number, b: number, c: number) => proyectar(v, a, b, c)
  const A = p(x, y, z + h), B = p(x + w, y, z + h), Cc = p(x + w, y + d, z + h), D = p(x, y + d, z + h), Bb = p(x + w, y, z), Cb = p(x + w, y + d, z), Db = p(x, y + d, z)
  poligono(g, [D, Cc, Cb, Db], izq); poligono(g, [B, Cc, Cb, Bb], der); poligono(g, [A, B, Cc, D], tapa)
  for (const [a, b] of [[A, B], [B, Cc], [Cc, D], [D, A], [D, Db], [Db, Cb], [Cb, Bb], [Bb, B], [Cc, Cb]]) linea(g, a, b, '#14111f')
}

/** Suelo y paredes: se pinta una vez. Cada sala tiene su propio pavimento. */
export function fondo(g: C, v: Vista, claro: boolean) {
  const rombo = (x: number, y: number, w: number, h: number) => [proyectar(v, x, y), proyectar(v, x + w, y), proyectar(v, x + w, y + h), proyectar(v, x, y + h)] as [number, number][]
  const tramo = (x0: number, y0: number, x1: number, y1: number, color: string) => linea(g, proyectar(v, x0, y0), proyectar(v, x1, y1), color)
  const H = 52, TINTA = '#14111f'
  const pasillo = claro ? ['#d9d5cc', '#d2cec4'] : ['#15151b', '#131318']
  caja(g, v, 0, 0, SUELO.x, SUELO.y, -12, 12, pasillo[0], claro ? '#a9a59c' : '#0f0f13', claro ? '#97938a' : '#0a0a0d')
  for (let i = 0; i < SUELO.x; i++) for (let j = 0; j < SUELO.y; j++) if ((i + j) % 2) poligono(g, rombo(i, j, 1, 1), pasillo[1])

  const SUELOS: Record<string, string> = claro
    ? { Marketing: '#b9c4f7', Comercial: '#efd3a8', Descanso: '#cfe4d3', 'Tu mesa': '#ffcfc7', 'Dirección': '#ded8f6' }
    : { Marketing: '#1b2246', Comercial: '#35261a', Descanso: '#1f3a32', 'Tu mesa': '#4a2226', 'Dirección': '#2e2750' }
  for (const z of ZONAS) {
    poligono(g, rombo(z.x, z.y, z.w, z.h), SUELOS[z.t])
    // borde doble: el departamento se lee de un vistazo
    for (const m of [0, .12]) { const r = rombo(z.x + m, z.y + m, z.w - 2 * m, z.h - 2 * m); r.forEach((p, i) => linea(g, p, r[(i + 1) % 4], z.c)) }
  }
  for (const a of AREAS) {
    const [tapa, izq, der] = a.dept === 'mk' ? (claro ? ['#dbe1ff', '#9aa6e0', '#8692d0'] : ['#2b3670', '#161c3c', '#121731']) : (claro ? ['#fbe8c8', '#cba86f', '#b9965f'] : ['#57402a', '#2a1e14', '#231910'])
    caja(g, v, a.x, a.y, a.w, a.h, -3, 3, tapa, izq, der)
  }
  // alfombras
  const alfombra = (x: number, y: number, w: number, h: number, c: string, borde: string) => { poligono(g, rombo(x, y, w, h), borde); poligono(g, rombo(x + .3, y + .3, w - .6, h - .6), c) }
  alfombra(2, 16.4, 4.6, 3.6, claro ? '#7f96f5' : '#2f3f99', '#8ea0ff')
  alfombra(10.6, 15.4, 9, 5.6, claro ? '#ff9a8c' : '#6e2a2c', '#fd5943')

  // paredes: zócalo, friso y rodapié. La de la izquierda, algo más oscura.
  const muro = (p: (t: number, z: number) => [number, number], largo: number, c: string, zocalo: string) => {
    const franja = (z0: number, z1: number, color: string) => poligono(g, [p(0, z1), p(largo, z1), p(largo, z0), p(0, z0)], color)
    franja(0, H, c); franja(0, 12, zocalo); franja(12, 14, claro ? '#ffffff' : '#44445a'); franja(H - 3, H, claro ? '#8d897f' : '#0f0f13')
    linea(g, p(0, H), p(largo, H), TINTA); linea(g, p(0, 0), p(largo, 0), TINTA)
  }
  const fondoMuro = (t: number, z: number) => proyectar(v, t, 0, z), ladoMuro = (t: number, z: number) => proyectar(v, 0, t, z)
  muro(fondoMuro, SUELO.x, claro ? '#e9e5dc' : '#2c2c3a', claro ? '#cbc6bb' : '#23232f')
  muro(ladoMuro, SUELO.y, claro ? '#dcd7cc' : '#242431', claro ? '#beb9ad' : '#1c1c26')
  linea(g, proyectar(v, 0, 0, H), proyectar(v, 0, 0), TINTA)

  type M = typeof fondoMuro
  const panel = (p: M, t0: number, t1: number, z0: number, z1: number, c: string) => {
    const q = [p(t0, z1), p(t1, z1), p(t1, z0), p(t0, z0)]
    poligono(g, q, c); q.forEach((a, i) => linea(g, a, q[(i + 1) % 4], TINTA))
  }
  // ventanas con la ciudad: cielo y tejados
  const ventana = (p: M, t: number) => {
    panel(p, t, t + 2.4, 18, 44, claro ? '#aebcff' : '#141a3c')
    ;[[.1, 9], [.55, 14], [1.05, 7], [1.5, 12], [1.95, 8]].forEach(([d, alto], i) => {
      poligono(g, [p(t + d, 18 + alto), p(t + d + .4, 18 + alto), p(t + d + .4, 19), p(t + d, 19)], claro ? '#6b7fd9' : '#2b3570')
      const [x, y] = p(t + d + .15, 15 + alto); g.fillStyle = claro ? '#eef1ff' : i % 2 ? '#ffd98a' : '#fd5943'; g.fillRect(Math.round(x), Math.round(y), 2, 2)
    })
    linea(g, p(t + 1.2, 44), p(t + 1.2, 18), '#e6e3f4'); linea(g, p(t, 32), p(t + 2.4, 32), '#e6e3f4')
    panel(p, t - .15, t + 2.55, 16, 18, claro ? '#ffffff' : '#55556e')
  }
  ventana(fondoMuro, 1.4); ventana(fondoMuro, 5.2); ventana(fondoMuro, 17.2); ventana(fondoMuro, 21.4)
  ventana(ladoMuro, 1.6); ventana(ladoMuro, 6.2); ventana(ladoMuro, 16.4)
  // pizarra de contenidos en marketing
  panel(fondoMuro, 9, 14, 17, 45, claro ? '#ffffff' : '#e6e3f4')
  ;['#5170ff', '#fd5943', '#ffd23f', '#3fbf6b'].forEach((c, i) => { for (let j = 0; j < (i % 2 ? 2 : 3); j++) panel(fondoMuro, 9.4 + i * 1.15, 10.2 + i * 1.15, 35 - j * 8, 41 - j * 8, c) })
  // plano de Madrid para comercial, sobre la pared izquierda
  panel(ladoMuro, 10.4, 14, 18, 44, claro ? '#f5f3ef' : '#d9d5cc')
  linea(g, ladoMuro(10.6, 24), ladoMuro(13.8, 38), '#97938a'); linea(g, ladoMuro(11.4, 42), ladoMuro(13, 20), '#97938a'); linea(g, ladoMuro(10.6, 33), ladoMuro(13.8, 28), '#8ea0ff')
  for (const [t, z] of [[11, 36], [12.2, 30], [13, 39], [11.8, 24], [13.3, 26]]) { const [x, y] = ladoMuro(t, z); g.fillStyle = '#fd5943'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3) }
}

/** Lo que tiene altura se ordena de atrás hacia delante por `orden`. */
export type Cosa = { orden: number; pintar: (g: C) => void }

export function muebles(v: Vista, encendidas: Set<string>, claro: boolean): Cosa[] {
  type T = [string, string, string]
  const bloque = (x: number, y: number, w: number, d: number, z: number, h: number, c: T, orden = x + w / 2 + y + d / 2): Cosa => ({ orden, pintar: g => caja(g, v, x, y, w, d, z, h, ...c) })
  const MADERA: T = ['#e6b374', '#a76c3f', '#8d5832'], METAL: T = ['#6b6974', '#4a4852', '#3a3942'], AZUL: T = ['#5170ff', '#3a57e8', '#2b41b8'], CORAL: T = ['#fd5943', '#c93a27', '#a52d1d']
  const BLANCO: T = ['#f5f3ef', '#cfccc4', '#b5b2aa'], HOJA: T = ['#63d98a', '#3fbf6b', '#2f9a55']
  const planta = (x: number, y: number): Cosa[] => [bloque(x, y, .7, .7, 0, 7, ['#d9704f', '#c9603f', '#a84c31']), bloque(x - .1, y - .1, .9, .9, 7, 8, HOJA, x + y + .8), bloque(x + .1, y + .1, .5, .5, 15, 6, HOJA, x + y + .9)]
  // mampara baja entre salas
  const mampara = (x: number, y: number, w: number, d: number): Cosa[] => Array.from({ length: Math.round(Math.max(w, d) / 1.6) }, (_, i) => {
    const px = w > d ? x + i * 1.6 : x, py = w > d ? y : y + i * 1.6
    return bloque(px, py, w > d ? 1.5 : .16, w > d ? .16 : 1.5, 0, 8, claro ? ['#ffffff', '#d8d5ee', '#c6c3e0'] : ['#8a8aa6', '#4c4c66', '#3d3d55'])
  })
  return [
    ...Object.entries(MESAS).flatMap(([id, m], i) => {
      const x = m.x - .85, y = m.y + .45, on = encendidas.has(id), o = m.x + m.y
      const silla: T = id === 'directora' ? CORAL : ['#3a3a4c', '#2b2b3a', '#22222e']
      return [
        bloque(m.x - .35, m.y - .5, .7, .22, 4, 10, silla, o - .4), // respaldo
        bloque(x, y, .2, .8, 0, 7, METAL, o + .7), bloque(x + 1.55, y, .2, .8, 0, 7, METAL, o + .75),
        bloque(x - .05, y - .05, 1.85, .9, 7, 2, MADERA, o + .9),
        bloque(x + 1.4, y + .3, .45, .16, 9, 6, ['#55535c', on ? '#9fe8ff' : '#3a3a46', '#26252d'], o + 1),
        bloque(x + .25, y + .3, .55, .28, 9, 1, BLANCO, o + 1.1), // teclado
        ...(i % 3 === 0 ? [bloque(x + .02, y + .1, .2, .2, 9, 4, CORAL, o + 1.15)] : i % 3 === 1 ? [bloque(x + .02, y + .1, .24, .24, 9, 3, BLANCO, o + 1.15), bloque(x + .02, y + .1, .24, .24, 12, 4, HOJA, o + 1.16)] : []),
      ]
    }),
    ...mampara(15, .4, .16, 12.8), ...mampara(16.3, .4, .16, 12.8), ...mampara(.4, 14, 8, .16), ...mampara(21.4, 14, 6.4, .16),
    // tu mesa
    bloque(16.9, 20.1, .25, .9, 0, 8, METAL, 37.4), bloque(19.9, 20.1, .25, .9, 0, 8, METAL, 40.4),
    bloque(16.8, 20, 3.5, 1, 8, 3, CORAL, 40.5), bloque(18.3, 20.3, .7, .18, 11, 9, ['#55535c', '#8ea0ff', '#26252d'], 40.6), bloque(17.2, 20.4, .5, .4, 11, 2, BLANCO, 40.7),
    // descanso: sofá, mesa baja, cafetera, nevera y estantería
    bloque(1, 15, 3, 1, 0, 6, AZUL), bloque(1, 14.7, 3, .35, 0, 13, AZUL), bloque(.75, 14.7, .3, 1.3, 0, 9, AZUL), bloque(3.95, 14.7, .3, 1.3, 0, 9, AZUL),
    bloque(3.2, 17.5, 1.6, 1, 2, 3, MADERA),
    bloque(.6, 18.8, 1, 1, 0, 18, BLANCO), bloque(.6, 20.2, 1, 1, 0, 9, METAL), bloque(.75, 20.35, .6, .6, 9, 8, ['#3a3a46', '#26252d', '#1c1b22']), bloque(1, 20.95, .2, .08, 12, 2, CORAL, 23),
    bloque(6.4, 14.5, 1.8, .5, 0, 16, MADERA), bloque(6.6, 14.6, .3, .3, 16, 6, AZUL, 22), bloque(7, 14.6, .3, .3, 16, 8, CORAL, 22.1), bloque(7.4, 14.6, .3, .3, 16, 5, HOJA, 22.2),
    // archivadores de dirección
    bloque(26.6, 14.8, .8, 1.6, 0, 14, METAL),
    ...planta(15.3, .4), ...planta(27.1, 13), ...planta(26.6, 20.6), ...planta(22, 20.6), ...planta(7.8, 20.6), ...planta(.3, 13),
  ]
}

export function persona(g: C, v: Vista, a: Agent, p: P, pose: Pose, apagado: boolean, salto: number) {
  const [sx, sy] = proyectar(v, p.x, p.y), x = Math.round(sx) - 7, y = Math.round(sy) - 16 - salto, px = pixeles(a, pose)
  g.fillStyle = 'rgba(10,8,25,.35)'; g.fillRect(x + 2, Math.round(sy) - 1, 11, 2); g.fillRect(x + 4, Math.round(sy) + 1, 7, 1)
  g.globalAlpha = apagado ? .42 : 1
  // canto lateral: la misma silueta, oscura y desplazada, da el volumen
  g.fillStyle = '#14111f'
  for (const [i, j] of px) g.fillRect(x + i + 2, y + j - 1, 1, 1)
  for (const [i, j, c] of px) { g.fillStyle = c; g.fillRect(x + i + 1, y + j, 1, 1); g.fillRect(x + i, y + j, 1, 1) }
  g.globalAlpha = 1
}

export function aviso(g: C, x: number, y: number, salto: number) {
  const t = y - salto
  g.fillStyle = '#14111f'; g.fillRect(x - 5, t, 11, 12); g.fillRect(x - 1, t + 12, 3, 2)
  g.fillStyle = '#fd5943'; g.fillRect(x - 4, t + 1, 9, 10)
  g.fillStyle = '#ffffff'; g.fillRect(x, t + 2, 2, 5); g.fillRect(x, t + 8, 2, 2)
}
export function zeta(g: C, x: number, y: number) {
  g.fillStyle = '#fff'
  for (const [i, j] of [[0, 0], [1, 0], [2, 0], [3, 0], [2, 1], [1, 2], [0, 3], [1, 3], [2, 3], [3, 3]]) g.fillRect(x + i, y + j, 1, 1)
}
