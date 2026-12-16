import { useState, type ReactNode } from 'react'
import { agent, type Agent, type Doubt, type Hair, type Lead, type Post, type Step } from './data'
import { useStore } from './store'

const back: Partial<Record<Hair, ReactNode>> = { bob: <path d="M11 44Q8 12 32 12Q56 12 53 44Z" />, long: <path d="M9 64Q10 11 32 11Q54 11 55 64Z" /> }
const front: Record<Hair, ReactNode> = {
  bun: <><circle cx="32" cy="9" r="8" /><path d="M14 33Q12 14 32 14Q52 14 50 33Q46 22 32 22Q18 22 14 33Z" /></>,
  bob: <path d="M14 33Q13 13 32 13Q51 13 50 32Q42 21 29 21Q20 23 14 33Z" />, long: <path d="M14 33Q13 13 32 13Q51 13 50 33Q43 20 30 20Q20 23 14 33Z" />,
  curl: <>{[[16, 26, 8], [22, 17, 9], [34, 14, 9], [45, 20, 8], [50, 30, 6]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</>,
  short: <path d="M14 31Q11 12 33 12Q53 12 50 31Q45 20 26 22Q18 23 14 31Z" />, cap: <path d="M13 28Q14 11 32 11Q50 11 51 28ZM44 23h17v5H44z" />,
}
export function Face({ a, size = 44 }: { a: Agent; size?: number }) {
  const [h, skin, hair] = a.face
  return <svg width={size} height={size} viewBox="0 0 64 64" className={'face ' + a.dept} aria-hidden="true"><g fill={hair}>{back[h]}</g><path d="M10 64q0-15 22-15t22 15z" fill="#fff" /><rect x="27" y="42" width="10" height="11" fill={skin} /><ellipse cx="32" cy="33" rx="17" ry="18" fill={skin} /><g fill={hair}>{front[h]}</g><circle cx="26" cy="34" r="2" /><circle cx="39" cy="34" r="2" /><path d="M28 42q4 3 8 0" fill="none" stroke="#000" strokeWidth="1.8" strokeLinecap="round" /></svg>
}
export const Hist = ({ h }: { h: Step[] }) => <ol className="hist">{h.map((x, i) => <li key={i}><span className="mut">{x.at}</span><span><b>{x.who}</b> {x.what}</span></li>)}</ol>
export const Bar = ({ v, max, red }: { v: number; max: number; red?: boolean }) => <div className="bar"><i className={red ? 'red' : ''} style={{ width: `${v / max * 100}%` }} /></div>

function Note({ label, send, onSend }: { label: string; send: string; onSend: (t: string) => void }) {
  const [t, set] = useState('')
  return <form className="note" onSubmit={e => { e.preventDefault(); if (t.trim()) onSend(t.trim()) }}><label>{label}<input value={t} onChange={e => set(e.target.value)} /></label><button className="pri" disabled={!t.trim()}>{send}</button></form>
}
export function PostDetail({ p }: { p: Post }) {
  const { go } = useStore(), [copy, set] = useState(p.copy), [back, setBack] = useState(false), ask = p.st === 4
  return <div className="det"><p className="mut">{p.net}, {p.format.toLowerCase()}{p.when && `. ${p.st === 6 ? 'Publicada' : 'Programada'}: ${p.when}`}</p><h2>{p.title}</h2><div className="cover">{p.title}</div>
    {ask ? <><label>Texto, puedes editarlo<textarea rows={6} value={copy} onChange={e => set(e.target.value)} /></label>
      <div className="acts"><button className="pri" onClick={() => go({ type: 'okPost', id: p.id, text: copy })}>Aprobar</button><button onClick={() => setBack(!back)}>Pedir cambios</button><button onClick={() => go({ type: 'dropPost', id: p.id })}>Descartar</button></div>
      {back && <Note label="¿Qué cambiarías?" send="Devolver" onSend={t => go({ type: 'backPost', id: p.id, text: t })} />}</> : <p className="pre">{p.copy}</p>}
    <h3>Recorrido</h3><Hist h={p.hist} /></div>
}
export function LeadDetail({ l }: { l: Lead }) {
  const { go } = useStore(), [txt, set] = useState(l.proposal), [back, setBack] = useState(false)
  const [how, setHow] = useState('Visita'), [res, setRes] = useState('Sin respuesta'), [note, setNote] = useState(''), [next, setNext] = useState('')
  const ask = l.st === 2
  return <div className="det"><p className="mut">{l.sector}, {l.zone}. {l.stars} estrellas, {l.reviews} reseñas</p><h2>{l.name}</h2><p>{l.why}</p>
    <h3>Pruebas</h3><ul className="proof">{l.proof.map(x => <li key={x}>{x}</li>)}</ul><p><b>Pack:</b> {l.pack}</p>
    {ask ? <><label>Propuesta, puedes editarla<textarea rows={6} value={txt} onChange={e => set(e.target.value)} /></label>
      <div className="acts"><button className="pri" onClick={() => go({ type: 'okLead', id: l.id, text: txt })}>Aprobar</button><button onClick={() => setBack(!back)}>Pedir cambios</button><button onClick={() => go({ type: 'dropLead', id: l.id })}>Descartar</button></div>
      {back && <Note label="¿Qué cambiarías?" send="Devolver" onSend={t => go({ type: 'backLead', id: l.id, text: t })} />}</> : <p className="pre">{l.proposal}</p>}
    {l.st >= 3 && l.st < 6 && <form className="contact" onSubmit={e => { e.preventDefault(); go({ type: 'contact', id: l.id, how, result: res, text: note.trim(), next: next.trim() }); setNote(''); setNext('') }}>
      <h3>Anotar un contacto</h3><div className="two"><label>Cómo<select value={how} onChange={e => setHow(e.target.value)}><option>Visita</option><option>Llamada</option><option>Conocido en común</option><option>Nos escribió</option></select></label>
        <label>Resultado<select value={res} onChange={e => setRes(e.target.value)}><option>Sin respuesta</option><option>Le interesa</option><option>No quiere</option></select></label></div>
      <label>Nota<input value={note} onChange={e => setNote(e.target.value)} /></label><label>Siguiente paso<input placeholder="sáb 19, volver a pasar" value={next} onChange={e => setNext(e.target.value)} /></label>
      <div className="acts"><button className="pri">Guardar</button>{l.st === 5 && <button type="button" onClick={() => go({ type: 'client', id: l.id })}>Ya es cliente</button>}</div></form>}
    <h3>Recorrido</h3><Hist h={l.hist} /></div>
}
export function DoubtDetail({ d }: { d: Doubt }) {
  const { go } = useStore(), a = agent(d.agent)
  return <div className="det"><div className="who"><Face a={a} size={64} /><div><b>{a.name}</b><p className="mut">{a.job}</p></div></div><h2>{d.q}</h2><p>{d.why}</p>
    <div className="acts">{d.opts.map((o, i) => <button key={o} className={i ? '' : 'pri'} onClick={() => go({ type: 'answer', id: d.id, text: o })}>{o}</button>)}</div>
    <Note label="O respóndele con tus palabras" send="Responder" onSend={t => go({ type: 'answer', id: d.id, text: t })} /></div>
}
