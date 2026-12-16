import { useState } from 'react'
import { DEPTS, agent } from '../data'
import { useStore } from '../store'
import { DoubtDetail, Face, LeadDetail, PostDetail } from '../ui'

export default function Hoy() {
  const { s } = useStore(), [sel, set] = useState('d1'), [f, setF] = useState('')
  const items = [
    ...s.doubts.map(d => ({ k: 'd' + d.id, g: 'Dudas', t: d.q, sub: agent(d.agent).name, a: d.agent })),
    ...s.posts.filter(p => p.st === 4).map(p => ({ k: 'p' + p.id, g: 'Publicaciones por aprobar', t: p.title, sub: `${p.net}, ${p.format.toLowerCase()}`, a: 'jefa' })),
    ...s.leads.filter(l => l.st === 2).map(l => ({ k: 'l' + l.id, g: 'Propuestas por aprobar', t: l.name, sub: `${l.sector}, ${l.zone}`, a: 'jefe' })),
  ]
  const cur = items.find(i => i.k === sel) ?? items[0], id = cur ? +cur.k.slice(1) : 0
  const next = s.leads.filter(l => l.next && l.st > 0)
  return <>
    <h1>{items.length ? `${items.length} cosas esperan tu decisión` : 'No tienes nada pendiente'}</h1>
    {cur && <div className="inbox"><nav aria-label="Pendientes">{[...new Set(items.map(i => i.g))].map(g => <section key={g}><h3>{g}</h3>{items.filter(i => i.g === g).map(i =>
      <button key={i.k} className="item" aria-pressed={i.k === cur.k} onClick={() => { set(i.k); if (innerWidth < 900) document.getElementById('detalle')?.scrollIntoView({ behavior: 'smooth' }) }}><Face a={agent(i.a)} /><span><b>{i.t}</b><small>{i.sub}</small></span></button>)}</section>)}</nav>
      <div id="detalle" className="panel">{cur.k[0] === 'd' ? <DoubtDetail key={cur.k} d={s.doubts.find(d => d.id === id)!} /> : cur.k[0] === 'p' ? <PostDetail key={cur.k} p={s.posts.find(p => p.id === id)!} /> : <LeadDetail key={cur.k} l={s.leads.find(l => l.id === id)!} />}</div></div>}
    <div className="cols"><section><div className="head"><h2>Qué está pasando</h2><select id="filtro-registro" aria-label="Departamento" value={f} onChange={e => setF(e.target.value)}><option value="">Todo el equipo</option>{Object.entries(DEPTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <ol className="hist">{s.log.filter(x => !f || x.dept === f).slice(0, 12).map((x, i) => <li key={s.log.length + x.at + x.what + i}><span className="mut">{x.at}</span><span><b>{x.who}</b> {x.what}</span></li>)}</ol></section>
      <section><h2>Tu agenda</h2><ul className="agenda">{s.posts.filter(p => p.st === 5).map(p => <li key={'p' + p.id}><b>{p.when}</b><span>Se publica «{p.title}»</span></li>)}{next.map(l => <li key={l.id}><b>{l.next}</b><span>{l.name}</span></li>)}</ul></section></div>
  </>
}
