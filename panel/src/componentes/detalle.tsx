import { CalendarClock, Check, Pencil, Star, Trash2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { agent, type Doubt, type Lead, type Post, type Step } from '../datos/data'
import { useStore } from '../datos/store'
import { Boton, Selector, muelle } from './base'
import Retrato from './Retrato'

const Sub = ({ children }: { children: string }) => <h3 className="mt-2 text-[17px]">{children}</h3>

export function Recorrido({ h }: { h: Step[] }) {
  return <ol className="relative grid gap-3 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-px before:bg-linea">
    {h.map((x, i) => <li key={i} className="relative grid gap-x-3 pl-6 sm:grid-cols-[104px_minmax(0,1fr)]">
      <span className={`absolute top-[7px] left-0 size-[11px]  border-2 ${i === h.length - 1 ? 'border-azul bg-azul' : 'border-(--borde-control) bg-(--fondo)'}`} />
      <span className="text-sm text-mudo">{x.at}</span><span><b className="font-semibold">{x.who}</b> {x.what}</span>
    </li>)}
  </ol>
}

function Nota({ label, send, onSend }: { label: string; send: string; onSend: (t: string) => void }) {
  const [t, set] = useState('')
  return <form className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end" onSubmit={e => { e.preventDefault(); if (t.trim()) onSend(t.trim()) }}>
    <label className="rotulo">{label}<input className="campo" value={t} onChange={e => set(e.target.value)} /></label>
    <Boton type="submit" tipo="primario" disabled={!t.trim()}>{send}</Boton>
  </form>
}

function Decidir({ back, setBack, ok, drop, send }: { back: boolean; setBack: (v: boolean) => void; ok: () => void; drop: () => void; send: (t: string) => void }) {
  return <>
    <div className="flex flex-wrap gap-2">
      <Boton tipo="primario" onClick={ok}><Check size={18} />Aprobar</Boton>
      <Boton onClick={() => setBack(!back)} aria-expanded={back}><Pencil size={18} />Pedir cambios</Boton>
      <Boton tipo="suave" onClick={drop}><Trash2 size={18} />Descartar</Boton>
    </div>
    <AnimatePresence>{back && <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={muelle}>
      <Nota label="¿Qué cambiarías?" send="Devolver" onSend={send} /></motion.div>}</AnimatePresence>
  </>
}

export function PostDetail({ p }: { p: Post }) {
  const { go } = useStore(), [copy, set] = useState(p.copy), [back, setBack] = useState(false), ask = p.st === 4
  return <div className="grid gap-4">
    <header className="grid gap-1"><p className="text-sm font-medium text-mudo">{p.net}, {p.format.toLowerCase()}{p.when && `. ${p.st === 6 ? 'Publicada' : 'Programada'}: ${p.when}`}</p><h2 className="text-[22px]">{p.title}</h2></header>
    <div className="grid items-start gap-4 md:grid-cols-[220px_minmax(0,1fr)]">
      {/* Portada con los colores de las publicaciones */}
      <figure className="flex aspect-4/5 w-full max-w-[220px] flex-col justify-between  bg-[#f0eff6] p-5 text-black shadow-[0_18px_40px_-20px_rgb(20_10_80/.5)]" aria-label="Vista de la portada">
        <span className="h-2 w-12  bg-[#5170ff]" />
        <span className="font-titulo text-[22px] leading-[1.02] font-bold">{p.title}</span>
        <span className="font-titulo text-lg font-bold">BySen</span>
      </figure>
      {ask ? <label className="rotulo h-full grid-rows-[auto_1fr]">Texto, puedes editarlo<textarea className="campo min-h-48" value={copy} onChange={e => set(e.target.value)} /></label>
        : <p className="relleno p-4 whitespace-pre-wrap">{p.copy}</p>}
    </div>
    {ask && <Decidir back={back} setBack={setBack} ok={() => go({ type: 'okPost', id: p.id, text: copy })} drop={() => go({ type: 'dropPost', id: p.id })} send={t => go({ type: 'backPost', id: p.id, text: t })} />}
    <Sub>Recorrido</Sub><Recorrido h={p.hist} />
  </div>
}

export function LeadDetail({ l }: { l: Lead }) {
  const { go } = useStore(), [txt, set] = useState(l.proposal), [back, setBack] = useState(false)
  const [how, setHow] = useState('Visita'), [res, setRes] = useState('Sin respuesta'), [note, setNote] = useState(''), [next, setNext] = useState('')
  const ask = l.st === 2
  return <div className="grid gap-4">
    <header className="grid gap-1">
      <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium text-mudo">{l.sector}, {l.zone}<span className="inline-flex items-center gap-1"><Star size={15} className="fill-current" />{l.stars}</span>{l.reviews} reseñas</p>
      <h2 className="text-[22px]">{l.name}</h2><p className="max-w-[62ch]">{l.why}</p>
    </header>
    <Sub>Pruebas</Sub>
    <ul className="grid gap-2">{l.proof.map(x => <li key={x} className="relleno flex items-center gap-3 px-3 py-2.5"><Check size={18} className="flex-none text-azul-texto" />{x}</li>)}</ul>
    <p><span className="text-mudo">Pack:</span> <b className="font-semibold">{l.pack}</b></p>
    {ask ? <label className="rotulo">Propuesta, puedes editarla<textarea className="campo" rows={6} value={txt} onChange={e => set(e.target.value)} /></label> : <p className="relleno p-4 whitespace-pre-wrap">{l.proposal}</p>}
    {ask && <Decidir back={back} setBack={setBack} ok={() => go({ type: 'okLead', id: l.id, text: txt })} drop={() => go({ type: 'dropLead', id: l.id })} send={t => go({ type: 'backLead', id: l.id, text: t })} />}
    {l.st >= 3 && l.st < 6 && <form className="relleno grid gap-3 p-4" onSubmit={e => { e.preventDefault(); go({ type: 'contact', id: l.id, how, result: res, text: note.trim(), next: next.trim() }); setNote(''); setNext('') }}>
      <h3 className="flex items-center gap-2 text-[17px]"><CalendarClock size={20} />Anotar un contacto</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rotulo">Cómo<Selector etiqueta="Cómo" value={how} onChange={setHow} opciones={['Visita', 'Llamada', 'Conocido en común', 'Nos escribió'].map(x => [x, x])} /></div>
        <div className="rotulo">Resultado<Selector etiqueta="Resultado" value={res} onChange={setRes} opciones={['Sin respuesta', 'Le interesa', 'No quiere'].map(x => [x, x])} /></div>
      </div>
      <label className="rotulo">Nota<input className="campo" value={note} onChange={e => setNote(e.target.value)} /></label>
      <label className="rotulo">Siguiente paso<input className="campo" placeholder="sáb 19, volver a pasar" value={next} onChange={e => setNext(e.target.value)} /></label>
      <div className="flex flex-wrap gap-2"><Boton type="submit" tipo="primario">Guardar</Boton>{l.st === 5 && <Boton onClick={() => go({ type: 'client', id: l.id })}>Ya es cliente</Boton>}</div>
    </form>}
    <Sub>Recorrido</Sub><Recorrido h={l.hist} />
  </div>
}

export function DoubtDetail({ d }: { d: Doubt }) {
  const { go } = useStore(), a = agent(d.agent)
  return <div className="grid gap-5">
    <div className="flex items-center gap-4"><Retrato a={a} size={52} /><div><b className="font-titulo text-2xl">{a.name}</b><p className="text-sm text-mudo">{a.job}</p></div></div>
    <header className="grid gap-2"><h2 className="text-[22px] text-balance">{d.q}</h2><p className="max-w-[62ch]">{d.why}</p></header>
    <div className="flex flex-wrap gap-2">{d.opts.map((o, i) => <Boton key={o} tipo={i ? undefined : 'primario'} onClick={() => go({ type: 'answer', id: d.id, text: o })}>{o}</Boton>)}</div>
    <Nota label="O respóndele con tus palabras" send="Responder" onSend={t => go({ type: 'answer', id: d.id, text: t })} />
  </div>
}
