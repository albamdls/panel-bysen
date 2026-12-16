import { Eye, EyeOff, LogIn } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { AGENTS } from '../datos/data'
import { Boton, muelle } from '../componentes/base'
import Retrato from '../componentes/Retrato'
import logoClaro from '../marca/logo-claro.webp'
import logo from '../marca/logo.webp'

/** Maqueta: todavía no comprueba nada. La autenticación real llega con el servidor (fase 1). */
export default function Acceso({ entrar }: { entrar: () => void }) {
  const [ver, setVer] = useState(false)
  return <main className="grid min-h-dvh place-items-center p-4">
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={muelle} className="grid w-full max-w-[380px] gap-5 text-center">
      <img src={logo} alt="BySen" width="220" height="147" className="logo-oscuro h-auto w-52 justify-self-center" />
      <img src={logoClaro} alt="BySen" width="220" height="147" className="logo-claro h-auto w-52 justify-self-center" />
      <h1 className="sr-only">Entrar en el panel de BySen</h1>
      <form className="panel-tarjeta grid gap-4 p-6 text-left" onSubmit={e => { e.preventDefault(); entrar() }}>
        <label className="rotulo">Email<input className="campo" type="email" name="email" autoComplete="username" required /></label>
        <label className="rotulo">Contraseña
          <span className="flex gap-2">
            <input className="campo" type={ver ? 'text' : 'password'} name="password" autoComplete="current-password" required />
            <Boton onClick={() => setVer(!ver)} aria-label={ver ? 'Ocultar la contraseña' : 'Mostrar la contraseña'} aria-pressed={ver}>{ver ? <EyeOff size={16} /> : <Eye size={16} />}</Boton>
          </span>
        </label>
        <Boton type="submit" tipo="primario"><LogIn size={16} />Entrar en la oficina</Boton>
        <p className="text-sm text-mudo">Maqueta: entra con cualquier email y contraseña. No se guardan ni se envían.</p>
      </form>
      <div className="flex justify-center gap-2" aria-hidden="true">{['directora', 'jefa', 'redactora', 'ideas', 'jefe', 'buscador'].map(id => <Retrato key={id} a={AGENTS.find(a => a.id === id)!} pulso={false} />)}</div>
    </motion.div>
  </main>
}
