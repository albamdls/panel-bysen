import { Check, Pause, Play } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { AGENTS, DEPTS, type Dept } from '../datos/data'
import { status, useStore } from '../datos/store'
import { Boton, Tarjeta, muelle } from '../componentes/base'
import { Cabecera, Fichas } from '../componentes/pagina'
import Retrato from '../componentes/Retrato'

const K = { need: 'Te necesita', work: 'Trabajando', idle: 'En espera', off: 'En pausa' }
const COLOR = { need: 'text-coral-texto', work: 'text-azul-texto', idle: 'text-mudo', off: 'text-mudo' }

export default function Agentes({ open }: { open: (k: string) => void }) {
  const { s } = useStore(), [f, set] = useState('')
  const todos = AGENTS.map(a => ({ a, st: status(s, a.id) }))
  return <div className="grid gap-4">
    <Cabecera t="Tu" em="equipo" />
    <Fichas etiqueta="Estado" value={f} onChange={set} opciones={(['', 'need', 'work', 'idle', 'off'] as const).map(k => [k, `${k ? K[k] : 'Todos'} ${k ? todos.filter(x => x.st.k === k).length : todos.length}`])} />
    {(Object.keys(DEPTS) as Dept[]).map(d => {
      const lista = todos.filter(x => x.a.dept === d && (!f || x.st.k === f))
      return lista.length > 0 && <Tarjeta key={d} className="p-4">
        <h2 className="mb-3 text-[18px]">{DEPTS[d]}</h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-2">
          {lista.map(({ a, st }) => <motion.button layout="position" type="button" key={a.id} onClick={() => open('a:' + a.id)} whileHover={{ y: -2 }} whileTap={{ scale: .98 }} transition={muelle}
            className={`relleno flex items-center gap-3 p-3 text-left hover:bg-(--relleno-alto) ${st.k === 'need' ? '!border-coral' : st.k === 'work' ? '!border-azul' : ''}`}>
            <Retrato a={a} size={52} />
            <span className="min-w-0 leading-snug"><b className="block font-semibold">{a.name}</b><span className={`block text-sm font-semibold ${COLOR[st.k]}`}>{K[st.k]}</span><span className="block text-sm text-mudo">{st.k === 'idle' || st.k === 'off' ? a.job : st.t}</span></span>
          </motion.button>)}
        </div>
      </Tarjeta>
    })}
    {!todos.some(x => !f || x.st.k === f) && <p className="px-1 text-mudo">Nadie está así ahora mismo.</p>}
  </div>
}

export function AgentDetail({ id, close }: { id: string; close: () => void }) {
  const navigate = useNavigate()
  const { s, go } = useStore(), a = AGENTS.find(x => x.id === id)!, st = status(s, id), [t, set] = useState(''), log = s.log.filter(x => x.who === a.name)
  return <div className="grid gap-4">
    <header className="flex items-center gap-4"><Retrato a={a} size={68} /><div><h2 className="text-[22px]">{a.name}</h2><p className="text-mudo">{a.job}</p></div></header>
    <p className="relleno p-3"><b className={COLOR[st.k]}>{K[st.k]}.</b> {st.t}</p>
    <p className="text-sm text-mudo">{a.code ? 'Es código, sin IA: no gasta tokens.' : 'Usa un modelo de IA.'} Departamento: {DEPTS[a.dept].toLowerCase()}.</p>
    <div className="flex flex-wrap gap-2">
      {st.k === 'need' && <Boton tipo="primario" onClick={() => { navigate('/hoy'); close() }}>Ver qué necesita</Boton>}
      <Boton disabled={s.allPaused} onClick={() => go({ type: 'pause', id })}>{s.paused[id] ? <><Play size={15} />Reanudar</> : <><Pause size={15} />Pausar</>}</Boton>
    </div>
    <form className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end" onSubmit={e => { e.preventDefault(); if (t.trim()) { go({ type: 'tell', id, text: t.trim() }); set('') } }}>
      <label className="rotulo">Darle una instrucción permanente<input className="campo" value={t} onChange={e => set(e.target.value)} placeholder="Por ejemplo: no uses exclamaciones" /></label>
      <Boton type="submit" tipo="primario" disabled={!t.trim()}>Guardar</Boton>
    </form>
    {s.notes[id] && <><h3 className="text-[17px]">Tus instrucciones</h3><ul className="grid gap-2">{s.notes[id].map((n, i) => <li key={i} className="relleno flex items-center gap-3 px-3 py-2"><Check size={16} className="flex-none text-azul-texto" />{n}</li>)}</ul></>}
    <h3 className="text-[17px]">Actividad reciente</h3>
    {log.length ? <ol>{log.map(x => <li key={x.id} className="grid grid-cols-[52px_minmax(0,1fr)] gap-3 border-t border-linea py-2"><span className="text-sm text-mudo tabular-nums">{x.at}</span><span>{x.what}</span></li>)}</ol> : <p className="text-mudo">Hoy no ha terminado ninguna tarea.</p>}
  </div>
}
