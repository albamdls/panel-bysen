import { useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { AGENTS, type Agent, POST_ST } from '../datos/data'
import { status, useStore } from '../datos/store'
import { AREAS, DESCANSO, LOSA, MESAS, MUNDO, SUELO, ZONAS, aviso, cola, fondo, muebles, persona, proyectar, ruta, zeta, type Cosa, type P, type Vista } from '../componentes/escena'

const VERBO = { need: 'te necesita', work: 'trabajando', idle: 'en espera', off: 'en pausa' }
type Estado = 'need' | 'work' | 'idle' | 'off'
type Actor = { pos: P; meta: P; camino: P[] }

export default function Oficina({ open }: { open: (k: string) => void }) {
  const { s } = useStore(), quieto = useReducedMotion()
  const marco = useRef<HTMLDivElement>(null), lienzo = useRef<HTMLCanvasElement>(null), botones = useRef<Record<string, HTMLButtonElement | null>>({}), actores = useRef<Record<string, Actor>>({})
  const [talla, setTalla] = useState({ w: 600, h: 360, k: 2 })
  const [paseo, setPaseo] = useState<Record<string, number>>({}), [dicho, setDicho] = useState<{ who: string; what: string }>()

  // La escena se dibuja en pequeño y se amplía en múltiplos enteros para que el píxel quede limpio.
  useLayoutEffect(() => {
    const ajustar = () => {
      const m = marco.current!, ancho = m.clientWidth, alto = innerWidth >= 1000 ? innerHeight - m.getBoundingClientRect().top - scrollY - 16 : MUNDO.h * 2
      const k = Math.max(2, Math.floor(Math.min(ancho / MUNDO.w, alto / MUNDO.h)))
      setTalla({ w: Math.max(MUNDO.w, Math.floor(ancho / k)), h: Math.max(MUNDO.h, Math.floor(alto / k)), k })
    }
    ajustar()
    const o = new ResizeObserver(ajustar); o.observe(marco.current!); addEventListener('resize', ajustar)
    return () => { o.disconnect(); removeEventListener('resize', ajustar) }
  }, [])
  const vista: Vista = { ox: Math.round(talla.w / 2 - (SUELO.x - SUELO.y) * LOSA / 2), oy: Math.round((talla.h - MUNDO.h) / 2) + 60 }

  const estados = Object.fromEntries(AGENTS.map(a => [a.id, status(s, a.id)]))
  const necesitan = AGENTS.filter(a => estados[a.id].k === 'need')
  const destino = (a: Agent): P => {
    const k = estados[a.id].k
    return k === 'need' ? cola(necesitan.indexOf(a)) : k === 'idle' && a.id in paseo ? DESCANSO[paseo[a.id]] : MESAS[a.id]
  }
  const libres = AGENTS.filter(a => estados[a.id].k === 'idle' && a.id !== 'directora').map(a => a.id).join()

  // Quien no tiene tarea se levanta a descansar y vuelve.
  useEffect(() => {
    if (quieto) return
    const ids = libres ? libres.split(',') : []
    const mover = () => setPaseo(p => {
      const n = Object.fromEntries(Object.entries(p).filter(([id]) => ids.includes(id))), id = ids[Math.floor(Math.random() * ids.length)]
      if (!id) return n
      if (id in n) delete n[id]
      else if (Object.keys(n).length < 3) { // como mucho tres: las áreas no deben verse vacías
        const usados = new Set(Object.values(n)), sitios = DESCANSO.map((_, i) => i).filter(i => !usados.has(i))
        if (sitios.length) n[id] = sitios[Math.floor(Math.random() * sitios.length)]
      }
      return n
    })
    const primeros = [setTimeout(mover, 500), setTimeout(mover, 1100), setTimeout(mover, 1700)], t = setInterval(mover, 2800)
    return () => { primeros.forEach(clearTimeout); clearInterval(t) }
  }, [libres, quieto])

  // Cada paso nuevo del registro sale como bocadillo sobre quien lo ha hecho.
  const ultimo = s.log[0], visto = useRef(ultimo.id)
  useEffect(() => {
    if (ultimo.id === visto.current) return
    visto.current = ultimo.id
    setDicho(ultimo)
    const t = setTimeout(() => setDicho(undefined), 4500)
    return () => clearTimeout(t)
  }, [ultimo])

  // El bucle de dibujo lee siempre lo último sin reiniciarse.
  const enFila = (id: string) => necesitan.findIndex(a => a.id === id)
  const escena = useRef({ estados, destino, vista, k: talla.k, enFila })
  escena.current = { estados, destino, vista, k: talla.k, enFila }

  useEffect(() => {
    const g = lienzo.current!.getContext('2d')!, base = document.createElement('canvas')
    base.width = talla.w; base.height = talla.h
    const claro = () => document.documentElement.dataset.theme === 'light' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: light)').matches)
    let tema: boolean | undefined, raf = 0, antes = 0
    const cuadro = (t: number) => {
      raf = requestAnimationFrame(cuadro)
      if (t - antes < 66) return // 15 cuadros por segundo: es píxel
      const paso = Math.min(.2, (t - antes) / 1000); antes = t
      const { estados, destino, vista, k, enFila } = escena.current
      if (claro() !== tema) { tema = claro(); const b = base.getContext('2d')!; b.clearRect(0, 0, base.width, base.height); fondo(b, vista, tema) }
      g.clearRect(0, 0, talla.w, talla.h); g.drawImage(base, 0, 0)
      const tic = quieto ? 0 : Math.floor(t / 280), encendidas = new Set<string>(), gente: Cosa[] = [], encima: (() => void)[] = []
      AGENTS.forEach((a, i) => {
        const meta = destino(a), est: Estado = estados[a.id].k
        let ac = actores.current[a.id]
        if (!ac || quieto) ac = actores.current[a.id] = { pos: { ...meta }, meta, camino: [] }
        else if (ac.meta.x !== meta.x || ac.meta.y !== meta.y) { ac.camino = ruta(ac.pos, meta); ac.meta = meta }
        let queda = 4.5 * paso
        while (ac.camino.length && queda > 0) {
          const q = ac.camino[0], dx = q.x - ac.pos.x, dy = q.y - ac.pos.y, d = Math.hypot(dx, dy)
          if (d <= queda) { ac.pos = { ...q }; ac.camino.shift(); queda -= d } else { ac.pos = { x: ac.pos.x + dx / d * queda, y: ac.pos.y + dy / d * queda }; queda = 0 }
        }
        const anda = ac.camino.length > 0, sentado = !anda && ac.pos.x === MESAS[a.id].x && ac.pos.y === MESAS[a.id].y
        if (est === 'work' && sentado) encendidas.add(a.id)
        const pose = anda ? (tic % 2 ? 'paso1' : 'paso2') : est === 'work' && tic % 2 ? 'teclea' : 'quieto'
        const salto = !quieto && !anda && est === 'idle' && (tic + i) % 9 === 0 ? 1 : 0
        const [sx, sy] = proyectar(vista, ac.pos.x, ac.pos.y), pos = ac.pos
        gente.push({ orden: pos.x + pos.y, pintar: c => persona(c, vista, a, pos, pose, est === 'off', salto) })
        if (est === 'need') encima.push(() => aviso(g, Math.round(sx), Math.round(sy) - 36, quieto ? 0 : tic % 2))
        if (est === 'off') encima.push(() => zeta(g, Math.round(sx) + 5, Math.round(sy) - 24))
        const boton = botones.current[a.id]
        if (boton) boton.dataset.bajo = est === 'need' && !anda && enFila(a.id) % 2 ? '1' : ''
        if (boton) boton.style.transform = `translate(${Math.round(sx) * k}px, ${Math.round(sy) * k}px)`
      })
      for (const c of [...muebles(vista, encendidas, tema), ...gente].sort((a, b) => a.orden - b.orden)) c.pintar(g)
      encima.forEach(f => f())
    }
    raf = requestAnimationFrame(cuadro)
    return () => cancelAnimationFrame(raf)
  }, [talla, quieto])

  const cuenta = (k: Estado) => AGENTS.filter(a => estados[a.id].k === k).length
  const abrir = (a: Agent) => () => {
    const duda = s.doubts.find(d => d.agent === a.id), post = a.id === 'jefa' && s.posts.find(p => p.st === 4), lead = a.id === 'jefe' && s.leads.find(l => l.st === 2)
    open(estados[a.id].k !== 'need' ? 'a:' + a.id : duda ? 'd:' + duda.id : post ? 'p:' + post.id : lead ? 'l:' + lead.id : 'a:' + a.id)
  }
  const pendientes = s.doubts.length + s.posts.filter(p => p.st === 4).length + s.leads.filter(l => l.st === 2).length
  const resueltas = s.log.filter(x => x.who === 'Tú' && /^(respondes|apruebas|devuelves|descartas)/.test(x.what)).length

  // En pantallas grandes, las esquinas libres del plano muestran lo que pasa.
  const conPaneles = talla.w * talla.k >= 1100 && talla.h * talla.k >= 680
  const porDecidir = [
    ...s.doubts.map(d => ({ k: 'd:' + d.id, t: d.q })),
    ...s.posts.filter(p => p.st === 4).map(p => ({ k: 'p:' + p.id, t: p.title })),
    ...s.leads.filter(l => l.st === 2).map(l => ({ k: 'l:' + l.id, t: 'Propuesta para ' + l.name })),
  ]
  const agenda = [...s.posts.filter(p => p.st === 5).map(p => ({ k: 'p:' + p.id, cuando: p.when!, t: p.title })), ...s.leads.filter(l => l.next && l.st > 0).map(l => ({ k: 'l:' + l.id, cuando: l.next!, t: l.name }))]
  const fila = 'block w-full truncate py-0.5 text-left text-[13px] leading-5'

  return <div className="grid gap-3">
    <header className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <h1 className="font-pixel text-[30px] !font-normal !tracking-normal [&_em]:!font-pixel [&_em]:!text-[1em] [&_em]:!not-italic">La oficina de <em>BySen</em></h1>
      <p className="flex flex-wrap gap-x-4 font-pixel text-[18px]">
        {(['need', 'work', 'idle', 'off'] as const).map(k => <span key={k} className="flex items-center gap-1.5">
          <i className={`size-2.5 ${{ need: 'bg-coral', work: 'bg-azul', idle: 'bg-mudo', off: 'border-2 border-mudo' }[k]}`} />
          <b className="tabular-nums">{cuenta(k)}</b> <span className="text-mudo">{k === 'need' && cuenta(k) !== 1 ? 'te necesitan' : VERBO[k]}</span></span>)}
      </p>
      <div className="ml-auto flex flex-wrap items-center gap-3">
        <span className="flex items-center gap-2 font-pixel text-[18px] text-mudo">Resueltas hoy
          <span role="progressbar" aria-label="Decisiones resueltas hoy" aria-valuemin={0} aria-valuemax={resueltas + pendientes} aria-valuenow={resueltas} className="h-3 w-24 border-2 border-tinta">
            <i className="block h-full bg-azul" style={{ width: `${resueltas + pendientes ? resueltas / (resueltas + pendientes) * 100 : 100}%` }} /></span>
          <b className="text-tinta tabular-nums">{resueltas}/{resueltas + pendientes}</b></span>
        <Link to="/hoy" className="boton boton-primario !font-pixel !text-[18px] !font-normal">{pendientes ? `Decidir ${pendientes} ${pendientes === 1 ? 'cosa' : 'cosas'}` : 'Ver Hoy'}</Link>
      </div>
    </header>

    <div ref={marco} className="panel-tarjeta overflow-x-auto" tabIndex={0} role="region" aria-label="Plano de la oficina">
      <div className="relative mx-auto" style={{ width: talla.w * talla.k, height: talla.h * talla.k }}>
        <canvas ref={lienzo} width={talla.w} height={talla.h} className="block [image-rendering:pixelated]" style={{ width: talla.w * talla.k, height: talla.h * talla.k }} aria-hidden="true" />
        {ZONAS.map(z => { const delante = z.y > 10, [x, y] = delante ? proyectar(vista, z.x + z.w, z.y + z.h) : proyectar(vista, z.x, z.y); return <h2 key={z.t} className={`pointer-events-none absolute -translate-x-1/2 border-2 border-[#14111f] font-pixel font-normal whitespace-nowrap text-[#14111f] ${delante ? 'px-2 text-[17px] leading-[18px]' : 'px-3 text-[24px] leading-[25px]'}`}
          style={{ left: x * talla.k, top: y * talla.k - (delante ? 14 : 38), background: z.c === '#5170ff' ? '#b9c5ff' : z.c === '#fd5943' ? '#ff9a8c' : z.c }}>{z.t}</h2> })}
        {AREAS.map(a => { const [x, y] = proyectar(vista, a.x, a.y); return <h3 key={a.t} className={`pointer-events-none absolute -translate-x-1/2 border-2 bg-[#14111f] px-1.5 font-pixel text-[16px] leading-[16px] font-normal tracking-wide whitespace-nowrap uppercase ${a.dept === 'mk' ? 'border-[#8ea0ff] text-[#c9d2ff]' : 'border-[#ffb45c] text-[#ffd9a8]'}`}
          style={{ left: x * talla.k, top: y * talla.k - 6 }}>{a.t}</h3> })}
        {AGENTS.map(a => {
          const est = estados[a.id], dice = dicho?.who === a.name && est.k !== 'need'
          return <button key={a.id} ref={el => { botones.current[a.id] = el }} type="button" onClick={abrir(a)} title={est.t} aria-label={`${a.name}, ${VERBO[est.k]}. ${est.t}`}
            className="group absolute top-0 left-0 w-[44px] outline-none" style={{ marginLeft: -22, marginTop: -18 * talla.k, height: 18 * talla.k + 6 }}>
            <span className="absolute inset-0 group-hover:bg-white/10 group-focus-visible:outline-3 group-focus-visible:outline-acento" />
            <span className="rotulo-agente absolute left-1/2 -translate-x-1/2" style={{ top: 18 * talla.k + 5 }}>{a.name}</span>
            {dice && <span className="absolute bottom-full left-1/2 z-10 w-max max-w-[220px] -translate-x-1/2 border-2 border-[#14111f] bg-white px-2 py-1 text-sm leading-tight font-medium text-[#14111f]">{dicho.what}</span>}
          </button>
        })}
        {conPaneles && <>
          <Esquina t="Te esperan" donde="top-3 left-3">
            {porDecidir.slice(0, 4).map(x => <li key={x.k}><button type="button" className={`${fila} hover:bg-(--relleno)`} onClick={() => open(x.k)}>{x.t}</button></li>)}
            {porDecidir.length > 4 && <li><Link to="/hoy" className={`${fila} font-semibold text-azul-texto`}>y {porDecidir.length - 4} más</Link></li>}
            {!porDecidir.length && <li className={`${fila} text-mudo`}>Nada pendiente</li>}
          </Esquina>
          <Esquina t="Ahora mismo" donde="top-3 right-3">
            {s.log.slice(0, 4).map(x => <li key={x.id} className={fila} title={`${x.who} ${x.what}`}><span className="text-mudo tabular-nums">{x.at}</span> <b className="font-semibold">{x.who}</b> {x.what}</li>)}
          </Esquina>
          <Esquina t="Publicaciones" donde="bottom-3 left-3">
            {POST_ST.map((n, i) => [n, s.posts.filter(p => p.st === i).length] as const).filter(x => x[1]).slice(-4).map(([n, c]) => <li key={n} className={`${fila} flex justify-between gap-3`}><span className="truncate">{n}</span><b className="tabular-nums">{c}</b></li>)}
          </Esquina>
          <Esquina t="Tu agenda" donde="right-3 bottom-3">
            {agenda.slice(0, 4).map(x => <li key={x.k}><button type="button" className={`${fila} hover:bg-(--relleno)`} title={x.t} onClick={() => open(x.k)}><b className="font-semibold">{x.cuando}</b> <span className="text-mudo">{x.t}</span></button></li>)}
          </Esquina>
        </>}
      </div>
    </div>
  </div>
}

function Esquina({ t, donde, children }: { t: string; donde: string; children: ReactNode }) {
  return <section className={`panel-base absolute z-[5] w-[236px] px-3 py-2 ${donde}`}>
    <h2 className="font-pixel text-[18px] !font-normal !tracking-normal">{t}</h2>
    <ul>{children}</ul>
  </section>
}
