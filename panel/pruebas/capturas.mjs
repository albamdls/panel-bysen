// Comprueba las acciones del prototipo y guarda capturas. Requiere `npm run dev`.
//   node pruebas/capturas.mjs
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

const URL = 'http://localhost:5173', DIR = '../docs/capturas'
mkdirSync(DIR, { recursive: true })
const navegador = await chromium.launch({ channel: 'msedge' })
const errores = [], fallos = []
let paso = ''

async function pagina(tema, ancho = 1440, alto = 900, ruta = '/hoy') {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: alto }, colorScheme: tema, timezoneId: 'Europe/Madrid' })
  const p = await ctx.newPage()
  p.on('pageerror', e => errores.push(e.message))
  p.on('console', m => m.type() === 'error' && errores.push(m.text()))
  p.setDefaultTimeout(5000)
  await ctx.addInitScript(t => { localStorage.setItem('tema', t); localStorage.setItem('bysen-sesion', '1') }, tema)
  await p.goto(URL + ruta)
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(1200)
  return p
}

for (const tema of ['light', 'dark']) {
  const nombre = tema === 'light' ? 'claro' : 'oscuro', p = await pagina(tema)
  await p.screenshot({ path: `${DIR}/hoy-${nombre}.png` })
  await p.setViewportSize({ width: 1440, height: 1500 })
  await p.waitForTimeout(500)
  await p.screenshot({ path: `${DIR}/hoy-${nombre}-entera.png` })
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.getByRole('button', { name: /5 señales/ }).click()
  await p.waitForTimeout(700)
  await p.screenshot({ path: `${DIR}/hoy-${nombre}-publicacion.png` })
  await p.getByRole('button', { name: /Taller Lucero/ }).click()
  await p.getByRole('button', { name: 'Aprobar' }).and(p.locator(':not([inert] *)')).click()
  await p.waitForTimeout(700)
  await p.screenshot({ path: `${DIR}/hoy-${nombre}-aviso.png` })
  await p.context().close()
}

for (const [tema, nombre] of [['dark', 'oscuro'], ['light', 'claro']]) {
  const p = await pagina(tema, 1440, 900, '/')
  await p.evaluate(t => { document.documentElement.dataset.theme = t }, tema)
  await p.waitForTimeout(6000)
  await p.screenshot({ path: `${DIR}/oficina-${nombre}.png` })
  await p.getByRole('navigation', { name: 'Secciones' }).getByRole('link', { name: 'Resumen' }).click()
  await p.waitForTimeout(900)
  await p.screenshot({ path: `${DIR}/resumen-${nombre}.png` })
  await p.context().close()
}

for (const [tema, nombre] of [['dark', 'oscuro'], ['light', 'claro']]) {
  const p = await pagina(tema, 1440, 900, '/agentes')
  for (const [ruta, n] of [['Agentes', 'agentes'], ['Publicaciones', 'publicaciones'], ['Clientes', 'clientes'], ['Métricas', 'metricas'], ['Avisos', 'avisos']]) {
    await p.getByRole('navigation', { name: 'Secciones' }).getByRole('link', { name: ruta }).click()
    await p.waitForTimeout(900)
    await p.screenshot({ path: `${DIR}/${n}-${nombre}.png` })
  }
  await p.context().close()
}

for (const [ruta, n] of [['/', 'oficina'], ['/hoy', 'hoy'], ['/agentes', 'agentes'], ['/publicaciones', 'publicaciones'], ['/clientes', 'clientes'], ['/metricas', 'metricas'], ['/avisos', 'avisos']]) {
  const m = await pagina('dark', 390, 844, ruta)
  await m.screenshot({ path: `${DIR}/${n}-movil.png` })
  const sobra = await m.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  if (sobra > 0) fallos.push(`móvil ${ruta}: se desborda ${sobra} px a lo ancho`)
  await m.context().close()
}

for (const tema of ['dark', 'light']) {
  const ctx = await navegador.newContext({ viewport: { width: 1440, height: 900 } })
  await ctx.addInitScript(t => localStorage.setItem('tema', t), tema)
  const a = await ctx.newPage()
  a.on('pageerror', e => errores.push(e.message))
  await a.goto(URL); await a.evaluate(() => document.fonts.ready); await a.waitForTimeout(900)
  await a.screenshot({ path: `${DIR}/acceso-${tema === 'dark' ? 'oscuro' : 'claro'}.png` })
  await a.getByRole('button', { name: 'Entrar en la oficina' }).click()
  if (await a.getByRole('navigation', { name: 'Secciones' }).count()) fallos.push('acceso: deja entrar con los campos vacíos')
  await a.getByLabel('Email').fill('prueba@ejemplo.test'); await a.locator('input[name=password]').fill('prueba'); await a.getByRole('button', { name: 'Entrar en la oficina' }).click()
  await a.getByRole('button', { name: 'Cerrar sesión' }).click()
  if (!(await a.getByLabel('Email').count())) fallos.push('acceso: cerrar sesión no vuelve a la entrada')
  await ctx.close()
}

// Acciones
const p = await pagina('light')
const cuerpo = () => p.locator('body').innerText()
const esperar = async (texto, veo = true) => {
  await p.waitForTimeout(450)
  if ((await cuerpo()).includes(texto) !== veo) fallos.push(`${paso}: ${veo ? 'falta' : 'sobra'} «${texto}»`)
}
const boton = n => p.getByRole('button', { name: n, exact: typeof n === 'string' }).and(p.locator(':not([inert] *)')).first()
const seccion = n => p.getByRole('navigation', { name: 'Secciones' }).getByRole('link', { name: n }).click()

paso = 'responder duda'; await boton('No es suya, sigue').click(); await esperar('6 cosas esperan')
paso = 'deshacer'; await boton('Deshacer').click(); await esperar('7 cosas esperan')
paso = 'responder libre'; await p.getByLabel('O respóndele con tus palabras').fill('Sigue adelante'); await boton('Responder').click(); await esperar('Sigue adelante')
paso = 'devolver publicación'; await boton(/De la reserva al calendario/).click(); await boton('Pedir cambios').click(); await p.getByLabel('¿Qué cambiarías?').fill('Más corto'); await boton('Devolver').click(); await esperar('Devuelta a Redactora')
paso = 'editar y aprobar'; await boton(/5 señales/).click(); await p.getByLabel('Texto, puedes editarlo').fill('Texto cambiado'); await boton('Aprobar').click(); await esperar('Programada para el')
paso = 'descartar propuesta'; await boton(/Floristería Amapola/).click(); await boton('Descartar').click(); await esperar('Descartado: no volverá a aparecer')
paso = 'filtro registro'; await p.getByRole('combobox', { name: 'Departamento' }).click(); await p.getByRole('option', { name: 'Comercial' }).click(); await esperar('Comercial')
paso = 'detener todo'; await boton('Detener todo').click(); await esperar('Reanudar'); await boton('Reanudar').click(); await esperar('Detener todo')

paso = 'oficina: responder desde el muñeco'; await seccion('Oficina'); await p.waitForTimeout(3500)
await p.getByRole('button', { name: /^Ideas, te necesita/ }).click(); await boton('Un negocio inventado').click(); await esperar('Ideas sigue con tu respuesta'); await boton('Deshacer').click(); await esperar('Ideas sigue con tu respuesta', false)
paso = 'agentes: instruir'; await seccion('Agentes'); await p.getByRole('button', { name: /Redactora/ }).first().click(); await p.getByLabel('Darle una instrucción permanente').fill('Sin exclamaciones'); await boton('Guardar').click(); await esperar('Tus instrucciones')
paso = 'agentes: pausar'; await boton('Pausar').click(); await esperar('En pausa'); await boton('Reanudar').click(); await boton(/Cerrar/).click()
paso = 'enviar idea'; await seccion('Publicaciones'); await p.getByLabel('Tu idea').fill('Idea de prueba'); await boton('Enviar').click(); await esperar('Idea de prueba')
paso = 'anotar contacto'; await seccion('Clientes'); await p.getByRole('button', { name: /Café Tres Tazas/ }).click(); await p.getByRole('combobox', { name: 'Resultado' }).click(); await p.getByRole('option', { name: 'No quiere' }).click(); await boton('Guardar').click(); await esperar('Anotado: no volverá a aparecer')
paso = 'deshacer desde el cajón'; await boton('Deshacer').click(); await esperar('Anotado: no volverá a aparecer', false); await p.keyboard.press('Escape')
paso = 'cambiar aviso'; await seccion('Avisos'); await p.getByRole('combobox', { name: 'Un agente termina un paso' }).click(); await p.getByRole('option', { name: 'Informe de las 8:00' }).click(); await esperar('Informe de las 8:00')
paso = 'análisis'; await seccion('Métricas'); await boton('Aplicar').click(); await esperar('Aceptada')
await p.context().close()
await navegador.close()

// Fluidez, solo si se pide (FPS=1): abre una ventana visible para usar la tarjeta gráfica
let fps = 'sin medir'
if (process.env.FPS) {
  const visible = await chromium.launch({ channel: 'msedge', headless: false })
  const v = await (await visible.newContext({ viewport: { width: 1440, height: 820 } })).newPage()
  await v.addInitScript(() => localStorage.setItem('bysen-sesion', '1'))
  await v.goto(URL); await v.waitForTimeout(6000)
  fps = await v.evaluate(() => new Promise(r => {
    let n = 0; const t0 = performance.now()
    const f = t => { n++; t - t0 < 4000 ? requestAnimationFrame(f) : r(Math.round(n / ((t - t0) / 1000))) }
    requestAnimationFrame(f)
  }))
  await visible.close()
}

console.log(JSON.stringify({ fps, fallos, errores }, null, 1))
