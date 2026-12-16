import { Check } from 'lucide-react'
import { motion } from 'motion/react'
import { type ReactNode } from 'react'
import { COSTS, FORMATS, FUNNEL, RULES, RULE_OPTS, WEEKS, agent } from '../datos/data'
import { useStore } from '../datos/store'
import { Boton, Selector, Tarjeta, muelle } from '../componentes/base'
import { Barra, Cabecera } from '../componentes/pagina'
import Retrato from '../componentes/Retrato'

const n = (v: number) => v.toLocaleString('es-ES', { useGrouping: true }), eur = (v: number) => v.toFixed(2).replace('.', ',') + ' €'

function Grafica({ t, sub, children }: { t: string; sub: string; children: ReactNode }) {
  return <Tarjeta className="flex flex-col gap-3 p-5"><div><h2 className="text-[18px]">{t}</h2><p className="text-sm text-mudo">{sub}</p></div>{children}</Tarjeta>
}
function Fila({ t, v, max, ver, coral }: { t: string; v: number; max: number; ver?: string; coral?: boolean }) {
  return <div className="grid grid-cols-[minmax(0,132px)_minmax(0,1fr)_56px] items-center gap-3"><span className="text-sm leading-tight text-mudo">{t}</span><Barra v={v} max={max} coral={coral} /><b className="text-right tabular-nums">{ver ?? n(v)}</b></div>
}

export function Metricas() {
  const { s, go } = useStore(), alcance = WEEKS.reduce((a, w) => a + w[1], 0), coste = COSTS.reduce((a, c) => a + c[1], 0), guardados = FORMATS.reduce((a, f) => a + f[1] * f[3], 0)
  return <div className="grid gap-4">
    <Cabecera t="Métricas" em="y análisis">Últimas cuatro semanas. Cifras de ejemplo.</Cabecera>
    <dl className="grid grid-cols-2 gap-3 min-[900px]:grid-cols-4">{[[n(alcance), 'personas alcanzadas'], [n(guardados), 'veces guardado'], ['3 de 8', 'negocios han respondido'], [eur(coste), 'gastados de 20 € en IA']].map(([v, t]) =>
      <div key={t} className="panel-base flex flex-col-reverse justify-end p-4"><dt className="text-sm leading-tight text-mudo">{t}</dt><dd className="text-[28px] leading-tight font-semibold tabular-nums">{v}</dd></div>)}</dl>

    <h2 className="px-1 text-[18px]">Qué proponen los agentes</h2>
    <div className="grid gap-3 min-[900px]:grid-cols-2">{s.findings.map(f => <Tarjeta key={f.id} className="flex gap-4 p-4">
      <Retrato a={agent(f.agent)} size={52} />
      <div className="grid min-w-0 content-start gap-2"><h3 className="text-[16px]">{f.title}</h3><p>{f.data}</p><p><b>Propuesta:</b> {f.action}.</p>
        {f.state ? <p className="flex items-center gap-2 text-sm text-mudo">{f.state === 'ok' && <Check size={16} className="text-azul-texto" />}{f.state === 'ok' ? 'Aceptada. La Directora la aplicará en el próximo plan.' : 'Rechazada.'}</p>
          : <div className="flex flex-wrap gap-2"><Boton tipo="primario" onClick={() => go({ type: 'finding', id: f.id, ok: true })}>Aplicar</Boton><Boton onClick={() => go({ type: 'finding', id: f.id, ok: false })}>No, gracias</Boton></div>}
      </div>
    </Tarjeta>)}</div>

    <div className="grid gap-3 min-[900px]:grid-cols-2">
      <Grafica t="El alcance se ha duplicado en un mes" sub="Personas alcanzadas por semana">
        <div className="grid grid-cols-4 items-end gap-3 text-center">{WEEKS.map(([w, v], i) => <div key={w} className="grid gap-1"><b className="tabular-nums">{n(v)}</b>
          <motion.i initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={muelle} className={`block origin-bottom border-2 border-black ${i === WEEKS.length - 1 ? 'bg-coral' : 'bg-azul'}`} style={{ height: v / 2050 * 140 }} /><span className="text-sm text-mudo">{w}</span></div>)}</div>
      </Grafica>
      <Grafica t="De 120 negocios a 1 cliente" sub="Cuántos pasan cada fase">{FUNNEL.map(([t, v], i) => <Fila key={t} t={t} v={v} max={120} coral={i === FUNNEL.length - 1} />)}</Grafica>
      <Grafica t="Cada formato sirve para una cosa" sub="Alcance medio y guardados por publicación">{FORMATS.map(([t, c, r, g]) => <div key={t} className="grid gap-1.5">
        <p><b>{t}</b> <span className="text-sm text-mudo">{c} publicaciones</span></p><Fila t="Alcance" v={r} max={690} /><Fila t="Guardados" v={g} max={19} coral /></div>)}</Grafica>
      <Grafica t="En qué se va el gasto" sub="Coste de IA por agente">{COSTS.map(([t, v]) => <Fila key={t} t={t} v={v} max={1.35} ver={eur(v)} />)}</Grafica>
    </div>
  </div>
}

export function Avisos() {
  const { s, go } = useStore()
  return <div className="grid max-w-[860px] gap-4">
    <Cabecera t="Cuándo" em="te avisan">Tú decides qué te interrumpe y qué puede esperar al informe. Lo que necesita tu decisión no se puede silenciar.</Cabecera>
    <Tarjeta className="px-4">{RULES.map(r => <div key={r.id} className="grid items-center gap-2 border-b border-linea py-3 last:border-0 sm:grid-cols-[minmax(0,1fr)_220px] sm:gap-5">
      <div><b className="font-semibold">{r.t}</b><p className="text-sm text-mudo">{r.d}</p></div>
      <Selector etiqueta={r.t} value={String(s.rules[r.id])} onChange={v => go({ type: 'rule', id: r.id, v: +v })} opciones={RULE_OPTS.map((o, i) => [String(i), o] as [string, string]).filter((_, i) => !r.must || i < 2)} />
    </div>)}</Tarjeta>
  </div>
}
