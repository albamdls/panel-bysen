import { Send, Star } from 'lucide-react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { LEAD_ST, POST_ST } from '../datos/data'
import { useStore } from '../datos/store'
import { Boton, Selector, muelle } from '../componentes/base'
import { Cabecera, Fichas } from '../componentes/pagina'

type Carta = { id: number; abrir: () => void; espera: boolean; cuerpo: ReactNode }

/** En pantallas anchas, columnas; en el móvil, las fases con algo dentro, una debajo de otra. */
function Tablero({ nombre, cols, pide, cartas }: { nombre: string; cols: string[]; pide: number; cartas: (i: number) => Carta[] }) {
  return <LayoutGroup id={nombre}>
    <div className="flex flex-col gap-3 min-[700px]:grid min-[700px]:auto-cols-[minmax(164px,1fr)] min-[700px]:grid-flow-col min-[700px]:overflow-x-auto min-[700px]:pr-1 min-[700px]:pb-3" tabIndex={0} role="region" aria-label="Tablero">
      {cols.map((c, i) => {
        const lista = cartas(i)
        return <section key={c} className={`panel-base flex flex-col gap-2 p-2 min-[700px]:min-h-[340px] ${i === pide ? '!border-coral' : ''} ${lista.length ? '' : 'max-[699px]:hidden'}`}>
          <h2 className="flex justify-between gap-2 px-1 text-[14px]"><span className={i === pide ? 'text-coral-texto' : ''}>{c}</span><span className="text-mudo tabular-nums">{lista.length}</span></h2>
          <AnimatePresence initial={false}>
            {lista.map(x => <motion.button key={x.id} layoutId={String(x.id)} type="button" onClick={x.abrir} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} whileHover={{ y: -2 }} whileTap={{ scale: .98 }} transition={muelle}
              className="relleno grid content-start gap-1 p-2.5 text-left leading-snug hover:bg-(--relleno-alto)">
              {x.cuerpo}{x.espera && <span className="justify-self-start border-2 border-black bg-coral px-1.5 text-sm font-semibold text-black">Espera tu respuesta</span>}
            </motion.button>)}
          </AnimatePresence>
        </section>
      })}
    </div>
  </LayoutGroup>
}

const FORMATOS: [string, string][] = ['Instagram|Carrusel', 'Instagram|Reel', 'LinkedIn|Texto', 'TikTok|Vídeo'].map(x => [x, x.replace('|', ', ')])

export function Publicaciones({ open }: { open: (k: string) => void }) {
  const { s, go } = useStore(), [net, set] = useState(''), [t, setT] = useState(''), [k, setK] = useState('Instagram|Carrusel')
  return <div className="grid gap-4">
    <Cabecera t="Tus" em="publicaciones" />
    <form className="panel-base grid gap-2 p-3 sm:grid-cols-[minmax(0,1fr)_200px_auto]" onSubmit={e => { e.preventDefault(); if (!t.trim()) return; const [n, f] = k.split('|'); go({ type: 'idea', text: t.trim(), net: n, format: f }); setT('') }}>
      <input className="campo" aria-label="Tu idea" placeholder="Dale una idea al equipo" value={t} onChange={e => setT(e.target.value)} maxLength={90} />
      <Selector etiqueta="Red y formato" value={k} onChange={setK} opciones={FORMATOS} />
      <Boton type="submit" tipo="primario"><Send size={15} />Enviar</Boton>
    </form>
    <Fichas etiqueta="Red" value={net} onChange={set} opciones={[['', 'Todas las redes'], ['Instagram', 'Instagram'], ['LinkedIn', 'LinkedIn'], ['TikTok', 'TikTok']]} />
    <Tablero nombre="publicaciones" cols={POST_ST} pide={4} cartas={i => s.posts.filter(p => p.st === i && (!net || p.net === net)).map(p => ({
      id: p.id, abrir: () => open('p:' + p.id), espera: s.doubts.some(d => d.ref?.kind === 'post' && d.ref.id === p.id),
      cuerpo: <><b className="font-semibold">{p.title}</b><span className="text-sm text-mudo">{p.net}, {p.format.toLowerCase()}</span>{p.when && <span className="text-sm font-semibold">{p.when}</span>}</>,
    }))} />
  </div>
}

export function Clientes({ open }: { open: (k: string) => void }) {
  const { s } = useStore(), [q, set] = useState(''), fuera = s.leads.filter(l => l.st < 0), m = (x: string) => x.toLowerCase().includes(q.toLowerCase())
  return <div className="grid gap-4">
    <Cabecera t="Clientes" em="potenciales">Los agentes preparan la propuesta. El contacto lo haces tú y lo anotas aquí. Los negocios son inventados.</Cabecera>
    <input className="campo max-w-[420px]" type="search" aria-label="Buscar" placeholder="Buscar por nombre, sector o zona" value={q} onChange={e => set(e.target.value)} />
    <Tablero nombre="clientes" cols={LEAD_ST} pide={2} cartas={i => s.leads.filter(l => l.st === i && m(l.name + ' ' + l.sector + ' ' + l.zone)).map(l => ({
      id: l.id, abrir: () => open('l:' + l.id), espera: s.doubts.some(d => d.ref?.kind === 'lead' && d.ref.id === l.id),
      cuerpo: <><b className="font-semibold">{l.name}</b><span className="text-sm text-mudo">{l.sector}, {l.zone}</span><span className="flex items-center gap-1 text-sm text-mudo"><Star size={13} className="fill-current" />{l.stars}, {l.reviews} reseñas</span>{l.next && <span className="text-sm font-semibold">{l.next}</span>}</>,
    }))} />
    {fuera.length > 0 && <p className="px-1 text-sm text-mudo">Descartados, no volverán a aparecer: {fuera.map(l => l.name).join(', ')}.</p>}
  </div>
}
