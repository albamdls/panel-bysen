import { CalendarDays, CircleCheck, Send } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { AGENTS, DEPTS, agent } from '../datos/data'
import { useStore } from '../datos/store'
import { Saliente, Selector, Tarjeta, aparecer, muelle } from '../componentes/base'
import { DoubtDetail, LeadDetail, PostDetail } from '../componentes/detalle'
import Retrato from '../componentes/Retrato'

let listaVista = false // la entrada escalonada solo la primera vez
const fecha = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })

export default function Hoy() {
  const { s } = useStore(), [sel, set] = useState({ k: 'd1', i: 0 }), [f, setF] = useState('')
  const [primera] = useState(() => !listaVista)
  useEffect(() => { listaVista = true }, [])
  const items = [
    ...s.doubts.map(d => ({ k: 'd' + d.id, g: 'Dudas', t: d.q, sub: agent(d.agent).name, a: d.agent })),
    ...s.posts.filter(p => p.st === 4).map(p => ({ k: 'p' + p.id, g: 'Publicaciones por aprobar', t: p.title, sub: `${p.net}, ${p.format.toLowerCase()}`, a: 'jefa' })),
    ...s.leads.filter(l => l.st === 2).map(l => ({ k: 'l' + l.id, g: 'Propuestas por aprobar', t: l.name, sub: `${l.sector}, ${l.zone}`, a: 'jefe' })),
  ]
  // Al resolver una petición, entra la que ocupa su hueco.
  const cur = items.find(i => i.k === sel.k) ?? items[Math.min(sel.i, items.length - 1)], id = cur ? +cur.k.slice(1) : 0
  useEffect(() => { if (cur && cur.k !== sel.k) set({ k: cur.k, i: items.indexOf(cur) }) })
  const next = s.leads.filter(l => l.next && l.st > 0)
  const agenda = [...s.posts.filter(p => p.st === 5).map(p => ({ k: 'p' + p.id, cuando: p.when!, que: `Se publica «${p.title}»`, I: Send })), ...next.map(l => ({ k: 'l' + l.id, cuando: l.next!, que: l.name, I: CalendarDays }))]
  const elegir = (k: string) => {
    set({ k, i: items.findIndex(i => i.k === k) })
    if (innerWidth < 1100) document.getElementById('detalle')?.scrollIntoView({ behavior: 'smooth' })
  }

  return <motion.div initial="fuera" animate="dentro" transition={{ staggerChildren: .06 }} className="grid gap-5">
    <motion.header variants={aparecer} className="px-1">
      <p className="font-medium text-mudo first-letter:uppercase">{fecha.format(new Date())}</p>
      <h1 className="text-[26px]">{items.length ? <><span className="text-coral-texto">{items.length}</span> {items.length === 1 ? 'cosa espera' : 'cosas esperan'} <em>tu decisión</em></> : 'No tienes nada pendiente'}</h1>
    </motion.header>

    <div className={`grid items-start gap-5 ${cur ? 'min-[1100px]:grid-cols-[minmax(0,370px)_minmax(0,1fr)]' : ''}`}>
      {cur && <Tarjeta className="p-3 min-[1100px]:sticky min-[1100px]:top-3 min-[1100px]:max-h-[calc(100dvh-24px)] min-[1100px]:overflow-y-auto">
        <nav aria-label="Pendientes" className="relative grid gap-4">
          <AnimatePresence mode="popLayout" initial={primera}>
            {items.map((i, n) => <motion.div key={i.k} layout="position" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { ...muelle, delay: primera ? .1 + n * .035 : 0 } }}
              exit={{ opacity: 0, x: 48, scale: .95, pointerEvents: 'none', transition: { duration: .22 } }} transition={muelle} className={items[n - 1]?.g === i.g ? '-mt-2' : ''}>
              {items[n - 1]?.g !== i.g && <h3 className="px-2 pt-1 pb-2 text-lg text-mudo">{i.g}</h3>}
              <motion.button type="button" whileHover={{ y: -2 }} whileTap={{ scale: .98 }} transition={muelle} aria-pressed={i.k === cur.k} onClick={() => elegir(i.k)}
                className="relative flex w-full items-center gap-3  border border-transparent bg-(--relleno) p-2.5 text-left transition-colors hover:bg-(--relleno-alto) aria-pressed:bg-(--relleno-alto)">
                {i.k === cur.k && <motion.span layoutId="elegida" transition={muelle} className="absolute inset-0  border-2 border-coral" />}
                <Retrato a={agent(i.a)} size={34} pulso={false} />
                <span className="min-w-0"><b className="block leading-tight font-semibold">{i.t}</b><small className="text-sm text-mudo">{i.sub}</small></span>
              </motion.button>
            </motion.div>)}
          </AnimatePresence>
        </nav>
      </Tarjeta>}
      <div className="grid min-w-0 gap-5">
        {cur ? <Tarjeta id="detalle" layout="position" className="relative min-w-0 overflow-hidden p-5 sm:p-7">
          <AnimatePresence mode="popLayout" initial={false}>
            <Saliente key={cur.k} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={muelle}>
              {cur.k[0] === 'd' ? <DoubtDetail d={s.doubts.find(d => d.id === id)!} /> : cur.k[0] === 'p' ? <PostDetail p={s.posts.find(p => p.id === id)!} /> : <LeadDetail l={s.leads.find(l => l.id === id)!} />}
            </Saliente>
          </AnimatePresence>
        </Tarjeta> : <Tarjeta className="flex items-center gap-4 p-7"><CircleCheck size={32} className="flex-none text-azul-texto" /><p>El equipo sigue trabajando. Cuando algo necesite tu decisión, aparecerá aquí.</p></Tarjeta>}
        <Tarjeta className="p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[18px]">Qué está pasando</h2>
            <Selector etiqueta="Departamento" value={f} onChange={setF} opciones={[['', 'Todo el equipo'], ...Object.entries(DEPTS)]} />
          </div>
          <ol className="relative">
            <AnimatePresence mode="popLayout" initial={false}>
              {s.log.filter(x => !f || x.dept === f).slice(0, 9).map(x => {
                const a = AGENTS.find(a => a.name === x.who)
                return <motion.li key={x.id} layout="position" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={muelle}
                  className="grid grid-cols-[44px_36px_minmax(0,1fr)] items-center gap-3 border-t border-linea py-2.5">
                  <span className="text-sm text-mudo tabular-nums">{x.at}</span>
                  {a ? <Retrato a={a} size={36} /> : <span className="grid size-9 place-items-center  bg-(--azul-boton) text-sm font-semibold text-white">Tú</span>}
                  <span className="leading-snug"><b className="font-semibold">{x.who}</b> {x.what}</span>
                </motion.li>
              })}
            </AnimatePresence>
          </ol>
        </Tarjeta>
        <Tarjeta className="p-5">
          <h2 className="mb-3 text-[18px]">Tu agenda</h2>
          <ul className="grid gap-2">{agenda.map(({ k, cuando, que, I }) => <motion.li key={k} layout="position" transition={muelle} className="relleno flex gap-3 p-3">
            <I size={20} className="mt-0.5 flex-none text-azul-texto" /><span className="leading-snug"><b className="block font-titulo text-xl">{cuando}</b>{que}</span>
          </motion.li>)}</ul>
        </Tarjeta>
      </div>
    </div>
  </motion.div>
}
