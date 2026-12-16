import { Check, ChevronDown } from 'lucide-react'
import { motion, useIsPresent, type HTMLMotionProps } from 'motion/react'
import { Select } from 'radix-ui'

export const muelle = { type: 'spring', stiffness: 420, damping: 34 } as const

export function Boton({ tipo, className = '', ...p }: HTMLMotionProps<'button'> & { tipo?: 'primario' | 'suave' }) {
  return <motion.button type="button" whileHover={p.disabled ? undefined : { y: -2 }} whileTap={p.disabled ? undefined : { scale: .97 }} transition={muelle}
    className={`boton ${tipo ? 'boton-' + tipo : ''} ${className}`} {...p} />
}

/** Cada tarjeta se funde por sí misma: animar la opacidad de un padre rompe el desenfoque. */
export const aparecer = { fuera: { opacity: 0, y: 14 }, dentro: { opacity: 1, y: 0, transition: muelle } }
export function Tarjeta({ className = '', ...p }: HTMLMotionProps<'section'>) {
  return <motion.section variants={aparecer} className={`panel-tarjeta ${className}`} {...p} />
}

/** Lo que está saliendo ya no se puede pulsar ni recibe el foco. */
export function Saliente(p: HTMLMotionProps<'div'>) {
  return <motion.div inert={!useIsPresent()} {...p} />
}

const TODOS = '__todos'
export function Selector({ etiqueta, value, onChange, opciones, className = '' }: { etiqueta: string; value: string; onChange: (v: string) => void; opciones: [string, string][]; className?: string }) {
  return <Select.Root value={value || TODOS} onValueChange={v => onChange(v === TODOS ? '' : v)}>
    <Select.Trigger aria-label={etiqueta} className={`boton justify-between font-medium ${className}`}>
      <Select.Value /><Select.Icon><ChevronDown size={18} /></Select.Icon>
    </Select.Trigger>
    <Select.Portal>
      <Select.Content position="popper" sideOffset={6} className="panel-flotante z-50 min-w-(--radix-select-trigger-width) p-1.5 text-tinta">
        <Select.Viewport>{opciones.map(([v, t]) => <Select.Item key={v} value={v || TODOS} className="flex min-h-11 cursor-pointer items-center justify-between gap-6  px-3 outline-none data-highlighted:bg-(--relleno-alto) data-[state=checked]:font-semibold">
          <Select.ItemText>{t}</Select.ItemText><Select.ItemIndicator><Check size={18} className="text-azul-texto" /></Select.ItemIndicator>
        </Select.Item>)}</Select.Viewport>
      </Select.Content>
    </Select.Portal>
  </Select.Root>
}
