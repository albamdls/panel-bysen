// Piezas comunes de las pantallas de gestión.
import { motion } from 'motion/react'
import { ToggleGroup } from 'radix-ui'
import { useEffect, useState, type ReactNode } from 'react'
import { muelle } from './base'

export function Cabecera({ t, em, children }: { t: string; em: string; children?: ReactNode }) {
  return <header className="grid gap-1 px-1"><h1 className="text-[26px]">{t} <em>{em}</em></h1>{children && <p className="max-w-[72ch] text-mudo">{children}</p>}</header>
}

/** Filtro de una sola opción: siempre hay una marcada. */
export function Fichas({ etiqueta, value, onChange, opciones }: { etiqueta: string; value: string; onChange: (v: string) => void; opciones: [string, string][] }) {
  return <ToggleGroup.Root type="single" value={value || '*'} onValueChange={v => v && onChange(v === '*' ? '' : v)} aria-label={etiqueta} className="flex flex-wrap gap-2">
    {opciones.map(([v, t]) => <ToggleGroup.Item key={v} value={v || '*'} className="boton font-medium data-[state=on]:!bg-(--azul-boton) data-[state=on]:!text-white">{t}</ToggleGroup.Item>)}
  </ToggleGroup.Root>
}

export function Barra({ v, max, coral }: { v: number; max: number; coral?: boolean }) {
  return <span className="block h-2.5 overflow-hidden bg-(--linea)"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: v / max }} transition={muelle} className={`block h-full origin-left ${coral ? 'bg-coral' : 'bg-azul'}`} /></span>
}

export function useEstrecho(ancho = 700) {
  const consulta = `(max-width: ${ancho - 1}px)`
  const [si, set] = useState(() => matchMedia(consulta).matches)
  useEffect(() => { const m = matchMedia(consulta), f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [consulta])
  return si
}
