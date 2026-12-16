import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import { Store, useStore } from './store'
import { LeadDetail, PostDetail } from './ui'
import Hoy from './views/Hoy'
import Agentes, { AgentDetail } from './views/Agentes'
import { Clientes, Publicaciones } from './views/Tableros'
import { Avisos, Metricas } from './views/Metricas'

const NAV = [['hoy', 'Hoy'], ['agentes', 'Agentes'], ['publicaciones', 'Publicaciones'], ['clientes', 'Clientes'], ['metricas', 'Métricas'], ['avisos', 'Avisos']]
const route = () => NAV.find(n => n[0] === location.hash.slice(1))?.[0] ?? 'hoy'

function App() {
  const { s, go } = useStore(), [v, setV] = useState(route), [open, setOpen] = useState(''), dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => { const f = () => { setV(route()); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const [k, id] = open.split(':'), post = k === 'p' ? s.posts.find(p => p.id === +id) : undefined, lead = k === 'l' ? s.leads.find(l => l.id === +id) : undefined
  const shown = k === 'a' || !!post || !!lead
  useEffect(() => { const d = dlg.current!; if (shown && !d.open) d.showModal(); if (!shown && d.open) d.close() }, [shown, open])
  useEffect(() => { if (!s.toast) return; const t = setTimeout(() => go({ type: 'closeToast' }), 8000); return () => clearTimeout(t) }, [s.toast, s.prev])
  const pend = s.doubts.length + s.posts.filter(p => p.st === 4).length + s.leads.filter(l => l.st === 2).length
  return <div className="app"><aside><a className="logo" href="#hoy">BySen</a><nav aria-label="Secciones">{NAV.map(([h, t]) => <a key={h} href={'#' + h} aria-current={v === h ? 'page' : undefined}>{t}{h === 'hoy' && pend > 0 && <span>{pend}</span>}</a>)}</nav>
    <div className="foot"><button onClick={() => go({ type: 'pauseAll' })}>{s.allPaused ? 'Reanudar el equipo' : 'Detener todo'}</button><p>Prototipo con datos de ejemplo. No publica ni contacta con nadie.</p></div></aside>
    <main>{v === 'hoy' && <Hoy />}{v === 'agentes' && <Agentes open={setOpen} />}{v === 'publicaciones' && <Publicaciones open={setOpen} />}{v === 'clientes' && <Clientes open={setOpen} />}{v === 'metricas' && <Metricas />}{v === 'avisos' && <Avisos />}</main>
    <dialog ref={dlg} onClose={() => setOpen('')} onClick={e => { if (e.target === dlg.current) dlg.current!.close() }} aria-label="Detalle"><div className="sheet"><button className="x" onClick={() => dlg.current!.close()}>Cerrar</button>
      {k === 'a' && <AgentDetail key={id} id={id} close={() => dlg.current!.close()} />}{post && <PostDetail key={open + post.st} p={post} />}{lead && <LeadDetail key={open + lead.st} l={lead} />}</div></dialog>
    {s.toast && <div className="toast" role="status" popover="manual" ref={e => { try { e?.showPopover() } catch { /* ya visible */ } }}><span>{s.toast}</span><button onClick={() => go({ type: 'undo' })}>Deshacer</button></div>}</div>
}
createRoot(document.getElementById('root')!).render(<StrictMode><Store><App /></Store></StrictMode>)
