import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react'
import { DOUBTS, FINDINGS, LEADS, POSTS, RULES, SLOTS, agent, type Doubt, type Finding, type Lead, type Post, type Step } from './data'

export interface State { posts: Post[]; leads: Lead[]; doubts: Doubt[]; findings: Finding[]; rules: Record<string, number>; paused: Record<string, boolean>; allPaused: boolean; notes: Record<string, string[]>; log: (Step & { id: number; dept: 'mk' | 'co' | 'dir' })[]; n: number; toast?: string; prev?: State }
export type Action =
  | { type: 'tick' } | { type: 'undo' } | { type: 'closeToast' } | { type: 'pauseAll' }
  | { type: 'pause' | 'tell'; id: string; text?: string }
  | { type: 'okPost' | 'backPost' | 'dropPost' | 'okLead' | 'backLead' | 'dropLead' | 'client'; id: number; text?: string }
  | { type: 'contact'; id: number; how: string; result: string; text: string; next: string }
  | { type: 'answer'; id: number; text: string }
  | { type: 'rule'; id: string; v: number } | { type: 'finding'; id: number; ok: boolean } | { type: 'idea'; text: string; net: string; format: string }

let serie = 100
const now = () => new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
export const postOwner = (p: Post) => ['ideas', 'redactora', p.format === 'Carrusel' ? 'imagen' : p.format === 'Texto' ? 'linkedin' : 'video', 'revisora', 'jefa'][p.st]
export const leadOwner = (l: Lead) => ['comprobador', 'propuestas', 'jefe'][l.st]
const blocked = (s: State, kind: 'post' | 'lead', id: number) => s.doubts.some(d => d.ref?.kind === kind && d.ref.id === id)

export const init: State = {
  posts: POSTS, leads: LEADS, doubts: DOUBTS, findings: FINDINGS, rules: Object.fromEntries(RULES.map(r => [r.id, r.v])), paused: {}, allPaused: false, notes: {}, n: 0,
  log: [
    { id: 5, at: '10:00', who: 'Ideas', what: 'tiene una duda sobre «Antes y después de una página de servicios»', dept: 'mk' },
    { id: 4, at: '9:25', who: 'Comprobador web', what: 'confirma que Fisio Prado Norte no tiene web', dept: 'co' },
    { id: 3, at: '9:15', who: 'Redactora', what: 'termina el texto de «Así funciona una reserva online para perros»', dept: 'mk' },
    { id: 2, at: '8:00', who: 'Directora', what: 'te envía el informe: 2 publicaciones y 2 propuestas', dept: 'dir' },
    { id: 1, at: '7:00', who: 'Métricas', what: 'actualiza los datos de «Hola, somos BySen»', dept: 'mk' },
  ],
}

function reduce(s: State, a: Action): State {
  const add = (x: State, who: string, what: string, dept: 'mk' | 'co' | 'dir'): State => ({ ...x, log: [{ id: ++serie, at: now(), who, what, dept }, ...x.log].slice(0, 40) })
  const post = (id: number, f: (p: Post) => Partial<Post>, step: string, who = 'Tú') => s.posts.map(p => p.id === id ? { ...p, ...f(p), hist: [...p.hist, { at: now(), who, what: step }] } : p)
  const lead = (id: number, f: (l: Lead) => Partial<Lead>, step: string, who = 'Tú') => s.leads.map(l => l.id === id ? { ...l, ...f(l), hist: [...l.hist, { at: now(), who, what: step }] } : l)
  const mine = (x: State, toast: string): State => ({ ...x, toast, prev: { ...s, prev: undefined, toast: undefined } })
  switch (a.type) {
    case 'tick': {
      if (s.allPaused) return s
      const work = [
        ...s.posts.filter(p => p.st < 4 && !blocked(s, 'post', p.id) && !s.paused[postOwner(p)]).map(p => ({ p, l: undefined })),
        ...s.leads.filter(l => l.st >= 0 && l.st < 2 && !blocked(s, 'lead', l.id) && !s.paused[leadOwner(l)]).map(l => ({ p: undefined, l })),
      ]
      if (!work.length) return s
      const { p, l } = work[s.n % work.length], n = s.n + 1
      if (p) {
        const who = agent(postOwner(p)).name, done = ['propone el enfoque', 'termina el texto', 'termina la pieza', 'da por buena la pieza'][p.st]
        return add({ ...s, n, posts: post(p.id, x => ({ st: x.st + 1 }), done, who) }, who, `${done} de «${p.title}»${p.st === 3 ? ' y te llega para aprobar' : ''}`, 'mk')
      }
      const who = agent(leadOwner(l!)).name, done = ['confirma que no tiene web', 'redacta la propuesta'][l!.st]
      return add({ ...s, n, leads: lead(l!.id, x => ({ st: x.st + 1, ...(x.st === 1 ? { proposal: `Hola, soy Alba, de BySen. He visto que vuestros clientes os valoran muy bien y que no tenéis web. Os he preparado una muestra pensada para vuestro negocio.` } : {}) }), done, who) }, who, `${done} (${l!.name})`, 'co')
    }
    case 'undo': return s.prev ? { ...s.prev } : s
    case 'closeToast': return { ...s, toast: undefined, prev: undefined }
    case 'pauseAll': return add({ ...s, allPaused: !s.allPaused }, 'Tú', s.allPaused ? 'reanudas todo el equipo' : 'detienes todo el equipo', 'dir')
    case 'pause': return add({ ...s, paused: { ...s.paused, [a.id]: !s.paused[a.id] } }, 'Tú', `${s.paused[a.id] ? 'reanudas' : 'pausas'} a ${agent(a.id).name}`, agent(a.id).dept)
    case 'tell': return mine(add({ ...s, notes: { ...s.notes, [a.id]: [...(s.notes[a.id] ?? []), a.text!] } }, 'Tú', `das una instrucción a ${agent(a.id).name}: ${a.text}`, agent(a.id).dept), 'Instrucción guardada')
    case 'okPost': {
      const when = SLOTS[s.posts.filter(p => p.st === 5).length % SLOTS.length], t = s.posts.find(p => p.id === a.id)!
      return mine(add({ ...s, posts: post(a.id, () => ({ st: 5, copy: a.text!, when }), a.text === t.copy ? 'la apruebas' : 'la editas y la apruebas') }, 'Tú', `apruebas «${t.title}»`, 'mk'), `Programada para el ${when}`)
    }
    case 'backPost': return mine(add({ ...s, posts: post(a.id, () => ({ st: 1 }), `la devuelves: ${a.text}`) }, 'Tú', `devuelves «${s.posts.find(p => p.id === a.id)!.title}»: ${a.text}`, 'mk'), 'Devuelta a Redactora')
    case 'dropPost': return mine(add({ ...s, posts: s.posts.filter(p => p.id !== a.id) }, 'Tú', `descartas «${s.posts.find(p => p.id === a.id)!.title}»`, 'mk'), 'Publicación descartada')
    case 'okLead': return mine(add({ ...s, leads: lead(a.id, () => ({ st: 3, proposal: a.text! }), 'apruebas la propuesta') }, 'Tú', `apruebas la propuesta de ${s.leads.find(l => l.id === a.id)!.name}`, 'co'), 'Pasa a «Por contactar»')
    case 'backLead': return mine(add({ ...s, leads: lead(a.id, () => ({ st: 1 }), `la devuelves: ${a.text}`) }, 'Tú', `devuelves la propuesta de ${s.leads.find(l => l.id === a.id)!.name}: ${a.text}`, 'co'), 'Devuelta a Propuestas')
    case 'dropLead': return mine(add({ ...s, leads: lead(a.id, () => ({ st: -1 }), 'lo descartas') }, 'Tú', `descartas ${s.leads.find(l => l.id === a.id)!.name}`, 'co'), 'Descartado: no volverá a aparecer')
    case 'client': return mine(add({ ...s, leads: lead(a.id, () => ({ st: 6, next: undefined }), 'ya es cliente') }, 'Tú', `marcas a ${s.leads.find(l => l.id === a.id)!.name} como cliente`, 'co'), 'Nuevo cliente')
    case 'contact': {
      const st = a.result === 'Le interesa' ? 5 : a.result === 'No quiere' ? -1 : 4
      return mine(add({ ...s, leads: lead(a.id, () => ({ st, next: st < 0 ? undefined : a.next || undefined }), `${a.how.toLowerCase()}: ${a.result.toLowerCase()}${a.text ? `. ${a.text}` : ''}`) }, 'Tú', `anotas un contacto con ${s.leads.find(l => l.id === a.id)!.name}`, 'co'), st < 0 ? 'Anotado: no volverá a aparecer' : 'Contacto anotado')
    }
    case 'answer': {
      const d = s.doubts.find(x => x.id === a.id)!, drop = d.id === 1 && a.text === 'Es suya, descártalo'
      const x = { ...s, doubts: s.doubts.filter(y => y.id !== a.id) }
      if (d.ref?.kind === 'lead') x.leads = lead(d.ref.id, () => drop ? { st: -1 } : {}, `respondes a ${agent(d.agent).name}: ${a.text}`)
      if (d.ref?.kind === 'post') x.posts = post(d.ref.id, () => ({}), `respondes a ${agent(d.agent).name}: ${a.text}`)
      return mine(add(x, 'Tú', `respondes a ${agent(d.agent).name}: ${a.text}`, agent(d.agent).dept), `${agent(d.agent).name} sigue con tu respuesta`)
    }
    case 'rule': return { ...s, rules: { ...s.rules, [a.id]: a.v } }
    case 'finding': { const f = s.findings.find(x => x.id === a.id)!; return mine(add({ ...s, findings: s.findings.map(x => x.id === a.id ? { ...x, state: a.ok ? 'ok' : 'no' } : x) }, 'Tú', `${a.ok ? 'aceptas' : 'rechazas'}: ${f.action.toLowerCase()}`, 'dir'), a.ok ? 'La Directora lo añade al plan' : 'Propuesta rechazada') }
    case 'idea': return mine(add({ ...s, posts: [{ id: Math.max(0, ...s.posts.map(p => p.id)) + 1, title: a.text, net: a.net, format: a.format, st: 0, copy: 'Aquí iría el texto que escribiría Redactora a partir de tu idea.', hist: [{ at: now(), who: 'Tú', what: 'propones el tema' }] }, ...s.posts] }, 'Tú', `propones «${a.text}»`, 'mk'), 'Idea enviada al equipo')
  }
}

const Ctx = createContext<{ s: State; go: Dispatch<Action> }>(null!)
export const useStore = () => useContext(Ctx)
export function Store({ children }: { children: ReactNode }) {
  const [s, go] = useReducer(reduce, init)
  // Simulación. En el sistema real, estos cambios llegan por Server-Sent Events.
  useEffect(() => { const t = setInterval(() => go({ type: 'tick' }), 9000); return () => clearInterval(t) }, [])
  return <Ctx.Provider value={{ s, go }}>{children}</Ctx.Provider>
}

export function status(s: State, id: string): { k: 'need' | 'work' | 'idle' | 'off'; t: string } {
  if (s.allPaused || s.paused[id]) return { k: 'off', t: 'En pausa' }
  const d = s.doubts.find(x => x.agent === id)
  if (d) return { k: 'need', t: d.q }
  const p = s.posts.find(x => x.st < 4 && postOwner(x) === id), l = s.leads.find(x => x.st >= 0 && x.st < 2 && leadOwner(x) === id)
  if (p) return blocked(s, 'post', p.id) ? { k: 'idle', t: 'Espera tu respuesta a otro agente' } : { k: 'work', t: `Trabaja en «${p.title}»` }
  if (l) return blocked(s, 'lead', l.id) ? { k: 'idle', t: 'Espera tu respuesta a otro agente' } : { k: 'work', t: `Trabaja en ${l.name}` }
  const n = id === 'jefa' ? s.posts.filter(x => x.st === 4).length : id === 'jefe' ? s.leads.filter(x => x.st === 2).length : 0
  return n ? { k: 'need', t: `${n} ${n === 1 ? 'pieza espera' : 'piezas esperan'} tu aprobación` } : { k: 'idle', t: 'Sin tareas ahora' }
}
