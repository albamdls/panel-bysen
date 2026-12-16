import { motion } from 'motion/react'
import { type ReactNode } from 'react'
import { Link } from 'react-router'
import { AGENTS, COSTS, DEPTS, LEAD_ST, POST_ST, WEEKS, agent, type Dept } from '../datos/data'
import { status, useStore } from '../datos/store'
import { Tarjeta, aparecer } from '../componentes/base'
import Retrato from '../componentes/Retrato'

const num = (v: number) => v.toLocaleString('es-ES', { useGrouping: true })
const eur = (v: number) => v.toFixed(2).replace('.', ',') + ' €'

function Bloque({ t, a, ruta, className = '', children }: { t: string; a: string; ruta: string; className?: string; children: ReactNode }) {
  return <Tarjeta className={`flex flex-col gap-3 p-5 ${className}`}>
    <div className="flex items-center justify-between gap-3"><h2 className="text-[22px]">{t}</h2><Link to={ruta} className="boton boton-suave !px-3 text-sm">{a}</Link></div>
    {children}
  </Tarjeta>
}

function Fases({ nombres, cuantos, decide }: { nombres: string[]; cuantos: number[]; decide: number }) {
  const max = Math.max(1, ...cuantos)
  return <ul className="grid gap-1.5">{nombres.map((n, i) => <li key={n} className="grid grid-cols-[150px_minmax(0,1fr)_24px] items-center gap-3">
    <span className="text-sm text-mudo">{n}</span>
    <span className="h-2.5 overflow-hidden  bg-(--linea)"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: cuantos[i] / max }} className={`block h-full origin-left  ${i === decide ? 'bg-coral' : 'bg-azul'}`} /></span>
    <b className="text-right tabular-nums">{cuantos[i]}</b>
  </li>)}</ul>
}

export default function Resumen() {
  const { s } = useStore()
  const estados = AGENTS.map(a => ({ a, k: status(s, a.id).k }))
  const porDecidir = [['Dudas', s.doubts.length], ['Publicaciones', s.posts.filter(p => p.st === 4).length], ['Propuestas', s.leads.filter(l => l.st === 2).length]] as const
  const alcance = WEEKS.reduce((t, w) => t + w[1], 0), gasto = COSTS.reduce((t, c) => t + c[1], 0)
  const agenda = [...s.posts.filter(p => p.st === 5).map(p => ({ k: 'p' + p.id, cuando: p.when!, que: `Se publica «${p.title}»` })), ...s.leads.filter(l => l.next && l.st > 0).map(l => ({ k: 'l' + l.id, cuando: l.next!, que: l.name }))]

  return <motion.div initial="fuera" animate="dentro" transition={{ staggerChildren: .05 }} className="grid gap-4">
    <motion.header variants={aparecer} className="px-1"><h1 className="text-[26px]">Todo, <em>de un vistazo</em></h1></motion.header>
    <div className="grid gap-4 md:grid-cols-2 min-[1300px]:grid-cols-3">
      <Bloque t="Esperan tu decisión" a="Decidir" ruta="/hoy">
        <div className="grid grid-cols-3 gap-2">{porDecidir.map(([t, v]) => <div key={t} className="relleno p-3"><b className="block text-[28px] leading-tight font-semibold text-coral-texto tabular-nums">{v}</b><span className="text-sm text-mudo">{t}</span></div>)}</div>
      </Bloque>
      <Bloque t="Tu equipo" a="Ver oficina" ruta="/">
        {(Object.keys(DEPTS) as Dept[]).map(d => <div key={d} className="flex items-start gap-3"><span className="w-24 flex-none pt-1 text-sm text-mudo">{DEPTS[d]}</span>
          <span className="flex flex-wrap gap-1.5">{estados.filter(e => e.a.dept === d).map(e => <span key={e.a.id} title={e.a.name}><Retrato a={e.a} size={30} pulso={false} /></span>)}</span></div>)}
      </Bloque>
      <Bloque t="Cifras" a="Métricas" ruta="/metricas">
        <div className="grid grid-cols-2 gap-2">
          {[[num(alcance), 'personas alcanzadas, 4 semanas'], [eur(gasto), 'de 20 € en IA'], ['3 de 8', 'negocios han respondido'], [String(s.leads.filter(l => l.st === 6).length), 'clientes en el tablero']].map(([v, t]) => <div key={t} className="relleno p-3"><b className="block text-[22px] font-semibold tabular-nums">{v}</b><span className="text-sm leading-tight text-mudo">{t}</span></div>)}
        </div>
        <p className="text-sm text-mudo">Cifras de ejemplo.</p>
      </Bloque>
      <Bloque t="Publicaciones" a="Tablero" ruta="/publicaciones"><Fases nombres={POST_ST} decide={4} cuantos={POST_ST.map((_, i) => s.posts.filter(p => p.st === i).length)} /></Bloque>
      <Bloque t="Clientes" a="Tablero" ruta="/clientes"><Fases nombres={LEAD_ST} decide={2} cuantos={LEAD_ST.map((_, i) => s.leads.filter(l => l.st === i).length)} /></Bloque>
      <Bloque t="Tu agenda" a="Hoy" ruta="/hoy">
        <ul className="grid gap-2">{agenda.map(x => <li key={x.k} className="relleno px-3 py-2 leading-snug"><b className="block">{x.cuando}</b><span className="text-sm text-mudo">{x.que}</span></li>)}</ul>
      </Bloque>
      <Bloque t="Última actividad" a="Ver más" ruta="/hoy" className="md:col-span-2 min-[1300px]:col-span-3">
        <ol className="grid gap-x-6 min-[1100px]:grid-cols-2">{s.log.slice(0, 8).map(x => {
          const a = AGENTS.find(y => y.name === x.who)
          return <li key={x.id} className="grid grid-cols-[44px_32px_minmax(0,1fr)] items-center gap-3 border-t border-linea py-2">
            <span className="text-sm text-mudo tabular-nums">{x.at}</span>
            {a ? <Retrato a={agent(a.id)} size={32} pulso={false} /> : <span className="grid size-8 place-items-center  bg-(--azul-boton) text-sm font-semibold text-white">Tú</span>}
            <span className="leading-snug"><b className="font-semibold">{x.who}</b> {x.what}</span>
          </li>
        })}</ol>
      </Bloque>
    </div>
  </motion.div>
}
