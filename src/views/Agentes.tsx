import { useState } from 'react'
import { AGENTS, DEPTS, type Dept } from '../data'
import { status, useStore } from '../store'
import { Face } from '../ui'

const K = { need: 'Te necesita', work: 'Trabajando', idle: 'En espera', off: 'En pausa' }
export default function Agentes({ open }: { open: (k: string) => void }) {
  const { s } = useStore(), [f, set] = useState('')
  const all = AGENTS.map(a => ({ a, st: status(s, a.id) }))
  return <><h1>Tu equipo</h1><div className="chips">{(['', 'need', 'work', 'idle', 'off'] as const).map(k => <button key={k} aria-pressed={f === k} onClick={() => set(k)}>{k ? K[k] : 'Todos'} {k ? all.filter(x => x.st.k === k).length : all.length}</button>)}</div>
    {(Object.keys(DEPTS) as Dept[]).map(d => { const l = all.filter(x => x.a.dept === d && (!f || x.st.k === f)); return l.length > 0 && <section key={d} className="dept"><h2>{DEPTS[d]}</h2><div className="team">{l.map(({ a, st }) =>
      <button key={a.id} className={'ag ' + st.k} onClick={() => open('a:' + a.id)}><Face a={a} size={60} /><span><b>{a.name}</b><em>{K[st.k]}</em><small>{st.k === 'idle' || st.k === 'off' ? a.job : st.t}</small></span></button>)}</div></section> })}</>
}
export function AgentDetail({ id, close }: { id: string; close: () => void }) {
  const { s, go } = useStore(), a = AGENTS.find(x => x.id === id)!, st = status(s, id), [t, set] = useState(''), log = s.log.filter(x => x.who === a.name)
  return <div className="det"><div className="who"><Face a={a} size={84} /><div><h2>{a.name}</h2><p className="mut">{a.job}</p></div></div><p><b>{K[st.k]}.</b> {st.t}</p>
    <p className="mut">{a.code ? 'Es código, sin IA: no gasta tokens.' : 'Usa un modelo de IA.'} Departamento: {DEPTS[a.dept].toLowerCase()}.</p>
    <div className="acts">{st.k === 'need' && <button className="pri" onClick={() => { location.hash = 'hoy'; close() }}>Ver qué necesita</button>}<button disabled={s.allPaused} onClick={() => go({ type: 'pause', id })}>{s.paused[id] ? 'Reanudar' : 'Pausar'}</button></div>
    <form className="note" onSubmit={e => { e.preventDefault(); if (t.trim()) { go({ type: 'tell', id, text: t.trim() }); set('') } }}><label>Darle una instrucción permanente<input value={t} onChange={e => set(e.target.value)} placeholder="Por ejemplo: no uses exclamaciones" /></label><button disabled={!t.trim()}>Guardar</button></form>
    {s.notes[id] && <><h3>Tus instrucciones</h3><ul className="proof">{s.notes[id].map((n, i) => <li key={i}>{n}</li>)}</ul></>}
    <h3>Actividad reciente</h3>{log.length ? <ol className="hist">{log.map((x, i) => <li key={i}><span className="mut">{x.at}</span><span>{x.what}</span></li>)}</ol> : <p className="mut">Hoy no ha terminado ninguna tarea.</p>}</div>
}
