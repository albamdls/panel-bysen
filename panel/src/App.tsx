import { Undo2, X } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Dialog } from 'radix-ui'
import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { useStore } from './datos/store'
import { Boton, muelle } from './componentes/base'
import { DoubtDetail, LeadDetail, PostDetail } from './componentes/detalle'
import Menu from './componentes/Menu'
import { useEstrecho } from './componentes/pagina'
import Salas from './pantallas/Salas'
import Acceso from './pantallas/Acceso'
import Agentes, { AgentDetail } from './pantallas/Agentes'
import Hoy from './pantallas/Hoy'
import Oficina from './pantallas/Oficina'
import Resumen from './pantallas/Resumen'
import { Avisos, Metricas } from './pantallas/Metricas'
import { Clientes, Publicaciones } from './pantallas/Tableros'

/** Con el cajón abierto se pinta dentro de él, para que se pueda usar con teclado y lector. */
function Aviso({ dentro }: { dentro?: boolean }) {
  const { s, go } = useStore()
  return <div className={`pointer-events-none inset-x-0 bottom-5 z-40 flex justify-center px-4 ${dentro ? 'absolute' : 'fixed'}`} role="status">
    <AnimatePresence>{s.toast && <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={muelle}
      className="panel-flotante pointer-events-auto flex items-center gap-4 py-2 pr-2 pl-5 text-tinta">
      <span className="font-medium">{s.toast}</span>
      {s.prev && <Boton onClick={() => go({ type: 'undo' })}><Undo2 size={18} />Deshacer</Boton>}
    </motion.div>}</AnimatePresence>
  </div>
}

// Solo recuerda que se ha pasado la pantalla de acceso; no protege nada hasta que haya servidor.
export default function Puerta() {
  const [dentro, set] = useState(() => localStorage.getItem('bysen-sesion') === '1')
  const cambiar = (v: boolean) => { if (v) localStorage.setItem('bysen-sesion', '1'); else localStorage.removeItem('bysen-sesion'); set(v) }
  return dentro ? <App salir={() => cambiar(false)} /> : <Acceso entrar={() => cambiar(true)} />
}

function App({ salir }: { salir: () => void }) {
  const { s, go } = useStore(), [open, setOpen] = useState(''), { pathname } = useLocation(), estrecho = useEstrecho()
  const [k, id] = open.split(':'), post = k === 'p' ? s.posts.find(p => p.id === +id) : undefined, lead = k === 'l' ? s.leads.find(l => l.id === +id) : undefined
  const duda = k === 'd' ? s.doubts.find(d => d.id === +id) : undefined
  const shown = k === 'a' || !!post || !!lead || !!duda
  useEffect(() => { if (!s.toast) return; const t = setTimeout(() => go({ type: 'closeToast' }), 8000); return () => clearTimeout(t) }, [s.toast, s.prev, go])
  useEffect(() => { scrollTo(0, 0) }, [pathname])
  useEffect(() => { if (open && !shown) setOpen('') }, [open, shown])
  const pend = s.doubts.length + s.posts.filter(p => p.st === 4).length + s.leads.filter(l => l.st === 2).length

  return <MotionConfig reducedMotion="user">
    <div className="min-[1000px]:grid min-[1000px]:grid-cols-[186px_minmax(0,1fr)]">
      <Menu pendientes={pend} salir={salir} />
      <main className="min-w-0 p-2 pb-24 min-[1000px]:py-3 min-[1000px]:pr-3">
        <motion.div key={pathname} initial={{ y: 12 }} animate={{ y: 0 }} transition={muelle}>
          <Routes>
            <Route path="/" element={estrecho ? <Salas open={setOpen} /> : <Oficina open={setOpen} />} />
            <Route path="/hoy" element={<Hoy />} />
            <Route path="/resumen" element={<Resumen />} />
            <Route path="/agentes" element={<Agentes open={setOpen} />} />
            <Route path="/publicaciones" element={<Publicaciones open={setOpen} />} />
            <Route path="/clientes" element={<Clientes open={setOpen} />} />
            <Route path="/metricas" element={<Metricas />} />
            <Route path="/avisos" element={<Avisos />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.div>
      </main>
    </div>

    <Dialog.Root open={shown} onOpenChange={o => !o && setOpen('')}>
      <AnimatePresence>{shown && <Dialog.Portal forceMount>
        <Dialog.Overlay forceMount asChild><motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-20 bg-black/35" /></Dialog.Overlay>
        <Dialog.Content forceMount asChild aria-describedby={undefined}>
          <motion.div initial={{ x: '105%' }} animate={{ x: 0 }} exit={{ x: '105%' }} transition={muelle} className="panel-flotante fixed top-2 right-2 bottom-2 z-30 flex w-[min(580px,calc(100vw-16px))] flex-col text-tinta">
            <div className="min-h-0 flex-1 overflow-y-auto p-5 pb-28 sm:p-6 sm:pb-28">
            <Dialog.Title className="sr-only">Detalle</Dialog.Title>
            <div className="mb-2 flex justify-end"><Dialog.Close asChild><Boton tipo="suave" aria-label="Cerrar"><X size={20} />Cerrar</Boton></Dialog.Close></div>
            {k === 'a' && <AgentDetail key={id} id={id} close={() => setOpen('')} />}
            {duda && <DoubtDetail key={open} d={duda} />}{post && <PostDetail key={open + post.st} p={post} />}{lead && <LeadDetail key={open + lead.st} l={lead} />}
            </div>
            <Aviso dentro />
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>}</AnimatePresence>
    </Dialog.Root>
    {!shown && <Aviso />}
  </MotionConfig>
}
