// La oficina en el móvil: el plano no se lee, así que se ve por salas.
import { Link } from 'react-router'
import { AREAS } from '../componentes/escena'
import { AGENTS, type Agent } from '../datos/data'
import { status, useStore } from '../datos/store'
import { Tarjeta } from '../componentes/base'
import Retrato from '../componentes/Retrato'

const VERBO = { need: 'te necesita', work: 'trabajando', idle: 'en espera', off: 'en pausa' }

export default function Salas({ open }: { open: (k: string) => void }) {
  const { s } = useStore()
  const abrir = (a: Agent) => () => {
    const duda = s.doubts.find(d => d.agent === a.id), post = a.id === 'jefa' && s.posts.find(p => p.st === 4), lead = a.id === 'jefe' && s.leads.find(l => l.st === 2)
    open(status(s, a.id).k !== 'need' ? 'a:' + a.id : duda ? 'd:' + duda.id : post ? 'p:' + post.id : lead ? 'l:' + lead.id : 'a:' + a.id)
  }
  const ficha = (a: Agent) => {
    const k = status(s, a.id).k
    return <button key={a.id} type="button" onClick={abrir(a)} aria-label={`${a.name}, ${VERBO[k]}`} className="grid min-w-0 justify-items-center gap-1 py-1 text-center text-[12px] leading-tight">
      <Retrato a={a} size={52} /><span>{a.name}</span>
    </button>
  }
  const sala = (t: string, ids: string[], borde = '') => <Tarjeta key={t} className={`p-3 ${borde}`}>
    <h2 className="mb-2 font-pixel text-[19px] !font-normal !tracking-normal">{t}</h2>
    <div className="grid grid-cols-4 gap-1">{ids.map(id => ficha(AGENTS.find(a => a.id === id)!))}</div>
  </Tarjeta>
  const necesitan = AGENTS.filter(a => status(s, a.id).k === 'need').map(a => a.id)

  return <div className="grid gap-3">
    <header className="flex flex-wrap items-center justify-between gap-2 px-1">
      <h1 className="font-pixel text-[28px] !font-normal !tracking-normal">La oficina de <span className="text-acento">BySen</span></h1>
      <Link to="/hoy" className="boton boton-primario">Ver Hoy</Link>
    </header>
    {necesitan.length > 0 && sala('Tu mesa', necesitan, '!border-coral')}
    {(['mk', 'co'] as const).map(d => <div key={d} className="grid gap-3">
      <h2 className={`border-b-4 px-1 text-[18px] ${d === 'mk' ? 'border-azul' : 'border-[#ffb45c]'}`}>{d === 'mk' ? 'Marketing' : 'Comercial'}</h2>
      {AREAS.filter(z => z.dept === d).map(z => sala(z.t, z.sillas.map(x => x[0]).filter(id => !necesitan.includes(id))))}
    </div>)}
    {!necesitan.includes('directora') && sala('Dirección', ['directora'])}
  </div>
}
