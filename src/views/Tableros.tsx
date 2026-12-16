import { useState, type ReactNode } from 'react'
import { LEAD_ST, POST_ST } from '../data'
import { useStore } from '../store'

function Board({ cols, ask, cards }: { cols: string[]; ask: number; cards: (i: number) => ReactNode[] }) {
  return <div className="board" tabIndex={0} role="region" aria-label="Tablero">{cols.map((c, i) => { const l = cards(i); return <section key={c} className={i === ask ? 'ask' : ''}><h3>{c} <span>{l.length}</span></h3>{l}</section> })}</div>
}
export function Publicaciones({ open }: { open: (k: string) => void }) {
  const { s, go } = useStore(), [net, set] = useState(''), [t, setT] = useState(''), [k, setK] = useState('Instagram|Carrusel')
  return <><h1>Publicaciones</h1><form className="idea" onSubmit={e => { e.preventDefault(); if (!t.trim()) return; const [n, f] = k.split('|'); go({ type: 'idea', text: t.trim(), net: n, format: f }); setT('') }}>
    <input id="idea" aria-label="Tu idea" placeholder="Dale una idea al equipo" value={t} onChange={e => setT(e.target.value)} maxLength={90} /><select id="formato" aria-label="Red y formato" value={k} onChange={e => setK(e.target.value)}>{['Instagram|Carrusel', 'Instagram|Reel', 'LinkedIn|Texto', 'TikTok|Vídeo'].map(x => <option key={x} value={x}>{x.replace('|', ', ')}</option>)}</select><button className="pri">Enviar</button></form>
    <div className="chips">{['', 'Instagram', 'LinkedIn', 'TikTok'].map(n => <button key={n} aria-pressed={net === n} onClick={() => set(n)}>{n || 'Todas las redes'}</button>)}</div>
    <Board cols={POST_ST} ask={4} cards={i => s.posts.filter(p => p.st === i && (!net || p.net === net)).map(p => <button key={p.id} className="card" onClick={() => open('p:' + p.id)}><b>{p.title}</b><small>{p.net}, {p.format.toLowerCase()}</small>{p.when && <small>{p.when}</small>}{s.doubts.some(d => d.ref?.kind === 'post' && d.ref.id === p.id) && <em>Espera tu respuesta</em>}</button>)} /></>
}
export function Clientes({ open }: { open: (k: string) => void }) {
  const { s } = useStore(), [q, set] = useState(''), out = s.leads.filter(l => l.st < 0), m = (x: string) => x.toLowerCase().includes(q.toLowerCase())
  return <><h1>Clientes potenciales</h1><p className="lead">Los agentes preparan la propuesta. El contacto lo haces tú y lo anotas aquí. Los negocios son inventados.</p><input id="buscar" className="search" type="search" aria-label="Buscar" placeholder="Buscar por nombre, sector o zona" value={q} onChange={e => set(e.target.value)} />
    <Board cols={LEAD_ST} ask={2} cards={i => s.leads.filter(l => l.st === i && m(l.name + ' ' + l.sector + ' ' + l.zone)).map(l => <button key={l.id} className="card" onClick={() => open('l:' + l.id)}><b>{l.name}</b><small>{l.sector}, {l.zone}</small><small>{l.stars} estrellas, {l.reviews} reseñas</small>{l.next && <small><strong>{l.next}</strong></small>}{s.doubts.some(d => d.ref?.kind === 'lead' && d.ref.id === l.id) && <em>Espera tu respuesta</em>}</button>)} />
    {out.length > 0 && <p className="mut">Descartados, no volverán a aparecer: {out.map(l => l.name).join(', ')}.</p>}</>
}
