import { Bell, Building2, ChartColumn, LayoutDashboard, Inbox, LogOut, Megaphone, Monitor, Moon, OctagonPause, Play, Store, Sun, Users } from 'lucide-react'
import { motion } from 'motion/react'
import { ToggleGroup } from 'radix-ui'
import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { useStore } from '../datos/store'
import logoClaro from '../marca/logo-claro.webp'
import logo from '../marca/logo.webp'
import { Boton, muelle } from './base'
import { useEstrecho } from './pagina'

export const NAV = [['/', 'Oficina', Building2], ['/hoy', 'Hoy', Inbox], ['/resumen', 'Resumen', LayoutDashboard], ['/agentes', 'Agentes', Users], ['/publicaciones', 'Publicaciones', Megaphone], ['/clientes', 'Clientes', Store], ['/metricas', 'Métricas', ChartColumn], ['/avisos', 'Avisos', Bell]] as const
const TEMAS = [['system', 'Tema del sistema', Monitor], ['light', 'Tema claro', Sun], ['dark', 'Tema oscuro', Moon]] as const

function Tema() {
  const estrecho = useEstrecho(560)
  const [t, set] = useState(() => localStorage.getItem('tema') ?? 'dark')
  useEffect(() => {
    localStorage.setItem('tema', t)
    if (t === 'system') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t
  }, [t])
  // En el móvil no caben las tres opciones: un solo botón pasa de una a otra.
  const i = TEMAS.findIndex(x => x[0] === t), [, nombre, Icono] = TEMAS[i]
  if (estrecho) return <Boton tipo="suave" onClick={() => set(TEMAS[(i + 1) % 3][0])} aria-label={`${nombre}. Cambiar de tema`} className="!px-2"><Icono size={18} /></Boton>
  return <ToggleGroup.Root type="single" value={t} onValueChange={v => v && set(v)} aria-label="Tema" className="relleno flex gap-1 p-1">
    {TEMAS.map(([v, nombre, I]) => <ToggleGroup.Item key={v} value={v} aria-label={nombre} title={nombre} className="grid min-h-8 min-w-8 flex-1 place-items-center  text-mudo transition-colors data-[state=on]:bg-(--relleno-alto) data-[state=on]:text-tinta data-[state=on]:shadow-sm"><I size={18} /></ToggleGroup.Item>)}
  </ToggleGroup.Root>
}

export default function Menu({ pendientes, salir }: { pendientes: number; salir: () => void }) {
  const { s, go } = useStore(), { pathname } = useLocation(), nav = useRef<HTMLElement>(null)
  // La sección abierta siempre a la vista cuando el menú se desliza a lo ancho.
  useEffect(() => { const n = nav.current!, a = n.querySelector<HTMLElement>('[aria-current=page]'); if (a) n.scrollLeft = a.offsetLeft - n.offsetLeft - (n.clientWidth - a.offsetWidth) / 2 }, [pathname])
  return <aside className="panel-base z-10 m-2 flex flex-wrap items-center justify-between gap-2 p-2 min-[1000px]:flex-col min-[1000px]:flex-nowrap min-[1000px]:items-stretch min-[1000px]:justify-start min-[1000px]:sticky min-[1000px]:top-2 min-[1000px]:h-[calc(100dvh-16px)] min-[1000px]:gap-4 min-[1000px]:overflow-y-auto">
    <NavLink to="/" aria-label="BySen, ir a la oficina" className="min-[1000px]:self-center">
      <img src={logo} alt="BySen" width="128" height="86" className="logo-oscuro h-auto w-16 min-[1000px]:w-24" />
      <img src={logoClaro} alt="BySen" width="128" height="86" className="logo-claro h-auto w-16 min-[1000px]:w-24" />
    </NavLink>
    <nav ref={nav} aria-label="Secciones" className="order-last flex w-full gap-1 overflow-x-auto p-0.5 min-[1000px]:order-none min-[1000px]:w-auto min-[1000px]:flex-col">
      {NAV.map(([to, t, I]) => <NavLink key={to} to={to} end className="relative flex min-h-9 flex-none items-center gap-2 px-2 font-medium hover:bg-(--relleno) aria-[current=page]:font-semibold aria-[current=page]:text-white">
        {({ isActive }) => <>
          {isActive && <motion.span layoutId="marcador" transition={muelle} className="absolute inset-0 border-2 border-black bg-(--azul-boton)" />}
          <I size={16} className="relative" /><span className="relative flex-1">{t}</span>
          {to === '/hoy' && pendientes > 0 && <span aria-label={`${pendientes} pendientes`} className="relative min-w-5 border-2 border-black bg-coral px-1 text-center text-sm leading-4 font-bold text-black">{pendientes}</span>}
        </>}
      </NavLink>)}
    </nav>
    <div className="flex gap-2 min-[1000px]:mt-auto min-[1000px]:flex-col">
      <Tema />
      <Boton tipo={s.allPaused ? 'primario' : undefined} onClick={() => go({ type: 'pauseAll' })} className="!px-2 whitespace-nowrap">
        {s.allPaused ? <><Play size={15} />Reanudar</> : <><OctagonPause size={15} />Detener todo</>}
      </Boton>
      <Boton tipo="suave" onClick={salir} className="!px-1 whitespace-nowrap" aria-label="Cerrar sesión"><LogOut size={15} /><span className="max-[999px]:hidden">Cerrar sesión</span></Boton>
      <p className="hidden px-2 text-sm leading-snug text-mudo min-[1000px]:block">Datos de ejemplo. No publica ni contacta con nadie.</p>
    </div>
  </aside>
}
