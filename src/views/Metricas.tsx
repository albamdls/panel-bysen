import { COSTS, FORMATS, FUNNEL, RULES, RULE_OPTS, WEEKS, agent } from '../data'
import { useStore } from '../store'
import { Bar, Face } from '../ui'

const n = (v: number) => v.toLocaleString('es-ES', { useGrouping: true }), eur = (v: number) => v.toFixed(2).replace('.', ',') + ' €'
export function Metricas() {
  const { s, go } = useStore(), reach = WEEKS.reduce((a, w) => a + w[1], 0), cost = COSTS.reduce((a, c) => a + c[1], 0), saves = FORMATS.reduce((a, f) => a + f[1] * f[3], 0)
  return <><h1>Métricas y análisis</h1><p className="lead">Últimas cuatro semanas. Cifras de ejemplo.</p>
    <dl className="kpi">{[[n(reach), 'personas alcanzadas'], [n(saves), 'veces guardado'], ['3 de 8', 'negocios han respondido'], [eur(cost), 'gastados de 20 € en IA']].map(([v, t]) => <div key={t}><dd>{v}</dd><dt>{t}</dt></div>)}</dl>
    <h2>Qué proponen los agentes</h2><div className="finds">{s.findings.map(f => <article key={f.id}><Face a={agent(f.agent)} size={56} /><div><h3>{f.title}</h3><p>{f.data}</p><p><b>Propuesta:</b> {f.action}.</p>{f.state ? <p className="mut">{f.state === 'ok' ? 'Aceptada. La Directora la aplicará en el próximo plan.' : 'Rechazada.'}</p> : <div className="acts"><button className="pri" onClick={() => go({ type: 'finding', id: f.id, ok: true })}>Aplicar</button><button onClick={() => go({ type: 'finding', id: f.id, ok: false })}>No, gracias</button></div>}</div></article>)}</div>
    <div className="charts">
      <section><h2>El alcance se ha duplicado en un mes</h2><p className="mut">Personas alcanzadas por semana</p><div className="weeks">{WEEKS.map(([w, v]) => <div key={w}><b>{n(v)}</b><i style={{ height: v / 2050 * 150 }} /><span>{w}</span></div>)}</div></section>
      <section><h2>De 120 negocios a 1 cliente</h2><p className="mut">Cuántos pasan cada fase</p>{FUNNEL.map(([t, v], i) => <div className="row" key={t}><span>{t}</span><Bar v={v} max={120} red={i === 6} /><b>{v}</b></div>)}</section>
      <section><h2>Cada formato sirve para una cosa</h2><p className="mut">Alcance medio y guardados por publicación</p>{FORMATS.map(([t, c, r, g]) => <div key={t} className="fmt"><p><b>{t}</b> <span className="mut">{c} publicaciones</span></p><div className="row"><span>Alcance</span><Bar v={r} max={690} /><b>{r}</b></div><div className="row"><span>Guardados</span><Bar v={g} max={19} red /><b>{g}</b></div></div>)}</section>
      <section><h2>En qué se va el gasto</h2><p className="mut">Coste de IA por agente</p>{COSTS.map(([t, v]) => <div className="row" key={t}><span>{t}</span><Bar v={v} max={1.35} /><b>{eur(v)}</b></div>)}</section>
    </div></>
}
export function Avisos() {
  const { s, go } = useStore()
  return <><h1>Cuándo te avisan</h1><p className="lead">Tú decides qué te interrumpe y qué puede esperar al informe. Lo que necesita tu decisión no se puede silenciar.</p>
    <div className="rules">{RULES.map(r => <div key={r.id}><div><b>{r.t}</b><p className="mut">{r.d}</p></div><select id={'aviso-' + r.id} aria-label={r.t} value={s.rules[r.id]} onChange={e => go({ type: 'rule', id: r.id, v: +e.target.value })}>{RULE_OPTS.map((o, i) => (!r.must || i < 2) && <option key={o} value={i}>{o}</option>)}</select></div>)}</div></>
}
