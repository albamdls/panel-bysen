export type Dept = 'dir' | 'mk' | 'co'
export type Hair = 'bun' | 'bob' | 'curl' | 'short' | 'long' | 'cap'
export interface Agent { id: string; name: string; dept: Dept; job: string; code?: boolean; face: [Hair, string, string] }
export interface Step { at: string; who: string; what: string }
export interface Post { id: number; title: string; net: string; format: string; copy: string; st: number; when?: string; hist: Step[] }
export interface Lead { id: number; name: string; sector: string; zone: string; stars: string; reviews: number; st: number; why: string; proof: string[]; proposal: string; pack: string; next?: string; hist: Step[] }
export interface Doubt { id: number; agent: string; q: string; why: string; opts: string[]; ref?: { kind: 'post' | 'lead'; id: number } }
export interface Finding { id: number; agent: string; title: string; data: string; action: string; state?: 'ok' | 'no' }

const A = '#f2c9a8', B = '#e0a67e', C = '#8a5a3c', D = '#6b4330'
export const AGENTS: Agent[] = [
  { id: 'directora', name: 'Directora', dept: 'dir', job: 'Plan semanal y segundo visto bueno', face: ['bun', B, '#1a1210'] },
  { id: 'jefa', name: 'Jefa de marketing', dept: 'mk', job: 'Primer visto bueno de cada publicación', face: ['bob', A, '#ff4328'] },
  { id: 'tendencias', name: 'Tendencias', dept: 'mk', job: 'Temas actuales para pymes', face: ['short', C, '#000'] },
  { id: 'referentes', name: 'Referentes', dept: 'mk', job: 'Por qué funcionan los mejores posts', face: ['long', B, '#5a3421'] },
  { id: 'metricas', name: 'Métricas', dept: 'mk', job: 'Qué funcionó de lo publicado', code: true, face: ['cap', A, '#5170ff'] },
  { id: 'ideas', name: 'Ideas', dept: 'mk', job: 'Propone temas originales', face: ['curl', D, '#000'] },
  { id: 'redactora', name: 'Redactora', dept: 'mk', job: 'Mensaje base y gancho', face: ['long', A, '#1a1210'] },
  { id: 'instagram', name: 'Instagram', dept: 'mk', job: 'Adapta a carrusel o reel', face: ['bun', C, '#000'] },
  { id: 'linkedin', name: 'LinkedIn', dept: 'mk', job: 'Adapta a texto profesional', face: ['short', A, '#5a3421'] },
  { id: 'tiktok', name: 'TikTok', dept: 'mk', job: 'Adapta a guion de vídeo corto', face: ['cap', D, '#ff4328'] },
  { id: 'imagen', name: 'Imagen', dept: 'mk', job: 'Portadas y carruseles de marca', face: ['bob', B, '#000'] },
  { id: 'clips', name: 'Clips con IA', dept: 'mk', job: 'Genera planos cortos', face: ['curl', A, '#5a3421'] },
  { id: 'video', name: 'Vídeo', dept: 'mk', job: 'Monta reels con tus demos', face: ['short', D, '#000'] },
  { id: 'revisora', name: 'Revisora', dept: 'mk', job: 'Marca, datos y originalidad', face: ['bun', B, '#b9b6c9'] },
  { id: 'jefe', name: 'Jefe comercial', dept: 'co', job: 'Primer visto bueno y prioridad', face: ['short', B, '#1a1210'] },
  { id: 'buscador', name: 'Buscador', dept: 'co', job: 'Pymes de Madrid con buenas reseñas', code: true, face: ['cap', C, '#5170ff'] },
  { id: 'filtro', name: 'Filtro', dept: 'co', job: 'Solo las que no enlazan una web', code: true, face: ['short', A, '#ff4328'] },
  { id: 'comprobador', name: 'Comprobador web', dept: 'co', job: 'Confirma que de verdad no tienen', face: ['long', D, '#000'] },
  { id: 'presencia', name: 'Presencia digital', dept: 'co', job: 'Reseñas y redes que usan', face: ['curl', B, '#5a3421'] },
  { id: 'oportunidad', name: 'Oportunidad', dept: 'co', job: 'Qué necesita y qué pack encaja', face: ['bob', C, '#000'] },
  { id: 'propuestas', name: 'Propuestas', dept: 'co', job: 'Redacta propuesta y mensaje', face: ['long', A, '#ff4328'] },
  { id: 'verificador', name: 'Verificador', dept: 'co', job: 'Cada dato con su prueba', face: ['short', A, '#b9b6c9'] },
]
export const agent = (id: string) => AGENTS.find(a => a.id === id)!
export const DEPTS: Record<Dept, string> = { dir: 'Dirección', mk: 'Marketing', co: 'Comercial' }
export const POST_ST = ['Idea', 'Redacción', 'Imagen y vídeo', 'Revisión', 'Tu aprobación', 'Programada', 'Publicada']
export const LEAD_ST = ['En comprobación', 'En propuesta', 'Tu aprobación', 'Por contactar', 'Contactado', 'En conversación', 'Cliente']
export const SLOTS = ['vie 18, 18:00', 'lun 21, 18:00', 'mié 23, 11:00', 'lun 28, 18:00', 'mié 30, 11:00']

const h = (...r: [string, string, string][]): Step[] => r.map(([at, who, what]) => ({ at, who, what }))
export const POSTS: Post[] = [
  { id: 1, title: '5 señales de que tu web te hace perder clientes', net: 'Instagram', format: 'Carrusel', st: 4, copy: 'Tu web trabaja cuando tú no puedes. O debería.\n\nDesliza y comprueba si te pasa alguna de estas cinco cosas. Si reconoces dos o más, escríbenos y la miramos juntos.', hist: h(['mar 15, 9:10', 'Ideas', 'propone el tema'], ['mar 15, 9:40', 'Redactora', 'escribe el texto'], ['mar 15, 11:05', 'Imagen', 'crea 6 láminas'], ['mar 15, 11:30', 'Revisora', 'pide acortar el gancho'], ['mar 15, 11:42', 'Redactora', 'lo corrige'], ['mié 16, 8:20', 'Jefa de marketing', 'da el visto bueno']) },
  { id: 2, title: 'De la reserva al calendario en 20 segundos', net: 'Instagram', format: 'Reel', st: 4, copy: 'Entra una reserva. Se apunta sola en el calendario. Y tú sigues trabajando.\n\nDemo hecha por BySen.', hist: h(['lun 14, 10:00', 'Ideas', 'propone el tema'], ['mar 15, 12:10', 'Vídeo', 'monta el reel con tu demo'], ['mié 16, 8:25', 'Jefa de marketing', 'da el visto bueno']) },
  { id: 3, title: 'Así funciona una reserva online para perros', net: 'Instagram', format: 'Carrusel', st: 2, copy: 'Elegir servicio, elegir hora y listo.', hist: h(['mar 15, 16:00', 'Ideas', 'propone el tema'], ['mié 16, 9:15', 'Redactora', 'escribe el texto']) },
  { id: 4, title: 'Qué automatizar primero en un negocio pequeño', net: 'LinkedIn', format: 'Texto', st: 1, copy: 'No empieces por la inteligencia artificial. Empieza por la tarea que repites todos los días.', hist: h(['mié 16, 9:30', 'Ideas', 'propone el tema']) },
  { id: 5, title: 'Antes y después de una página de servicios', net: 'Instagram', format: 'Carrusel', st: 0, copy: 'Misma información, otro orden.', hist: h(['mié 16, 10:00', 'Ideas', 'empieza a trabajar']) },
  { id: 6, title: 'Tres textos que toda web de barrio necesita', net: 'Instagram', format: 'Carrusel', st: 5, when: 'jue 17, 18:00', copy: 'Qué haces, dónde estás y cómo reservar.', hist: h(['lun 14, 18:30', 'Tú', 'la apruebas']) },
  { id: 7, title: 'Hola, somos BySen', net: 'Instagram', format: 'Reel', st: 6, when: 'lun 14, 18:00', copy: 'Webs que convierten. Negocios que fluyen.', hist: h(['dom 13, 20:00', 'Tú', 'la apruebas'], ['lun 14, 18:00', 'Instagram', 'publicada'], ['mié 16, 7:00', 'Métricas', '720 de alcance y 9 guardados']) },
]
export const LEADS: Lead[] = [
  { id: 1, name: 'Taller Lucero', sector: 'Taller mecánico', zone: 'Alcobendas', stars: '4,8', reviews: 64, st: 2, why: 'Muchos clientes contentos, pero el horario y los servicios solo se averiguan llamando.', proof: ['4,8 estrellas con 64 reseñas', 'Sin web en su ficha ni en buscadores', 'Tres reseñas dicen que cuesta que cojan el teléfono'], proposal: 'Hola, soy Alba, de BySen. He visto que vuestros clientes os valoran muy bien y que no tenéis web. Os he preparado una muestra de cómo podría ser: servicios, horario y un botón para llamar o escribir por WhatsApp.', pack: 'Primera web, 459 € + IVA', hist: h(['mar 15, 10:02', 'Buscador', 'lo encuentra'], ['mar 15, 10:20', 'Comprobador web', 'confirma que no tiene web'], ['mar 15, 12:00', 'Propuestas', 'redacta la propuesta'], ['mié 16, 7:40', 'Jefe comercial', 'da el visto bueno'], ['mié 16, 7:52', 'Directora', 'da el segundo visto bueno']) },
  { id: 2, name: 'Floristería Amapola Azul', sector: 'Floristería', zone: 'Chamberí', stars: '4,9', reviews: 21, st: 2, why: 'Publica sus ramos en Instagram a menudo, pero no hay forma de ver precios ni encargar.', proof: ['4,9 estrellas con 21 reseñas', 'Sin web en su ficha ni en buscadores', 'Última publicación en Instagram hace 3 días'], proposal: 'Hola, soy Alba, de BySen. Me han encantado los ramos que enseñáis en Instagram. Os he preparado una muestra de web donde se verían los ramos, los precios y cómo encargarlos.', pack: 'Primera web, 459 € + IVA', hist: h(['mar 15, 10:03', 'Buscador', 'lo encuentra'], ['mié 16, 7:41', 'Jefe comercial', 'da el visto bueno'], ['mié 16, 7:53', 'Directora', 'da el segundo visto bueno']) },
  { id: 3, name: 'Fisio Prado Norte', sector: 'Fisioterapia', zone: 'S. S. de los Reyes', stars: '4,7', reviews: 38, st: 1, why: 'Trabaja con cita previa y solo por teléfono.', proof: ['4,7 estrellas con 38 reseñas', 'Sin web en su ficha'], proposal: 'Borrador en preparación.', pack: 'Primera web, 459 € + IVA', hist: h(['mié 16, 9:00', 'Buscador', 'lo encuentra'], ['mié 16, 9:25', 'Comprobador web', 'confirma que no tiene web']) },
  { id: 4, name: 'Zapatería Remiendo', sector: 'Reparación de calzado', zone: 'Tetuán', stars: '4,9', reviews: 12, st: 0, why: 'Pocas reseñas, todas muy buenas.', proof: ['4,9 estrellas con 12 reseñas'], proposal: 'Borrador en preparación.', pack: 'Primera web, 459 € + IVA', hist: h(['mié 16, 9:01', 'Buscador', 'lo encuentra']) },
  { id: 5, name: 'Academia Compás', sector: 'Escuela de música', zone: 'Retiro', stars: '4,6', reviews: 29, st: 3, why: 'Los padres preguntan horarios y precios en las reseñas.', proof: ['4,6 estrellas con 29 reseñas', 'Sin web en su ficha ni en buscadores'], proposal: 'Hola, soy Alba, de BySen. He visto que os preguntan a menudo por horarios y precios. Os he preparado una muestra de web donde se verían de un vistazo.', pack: 'Primera web, 459 € + IVA', next: 'sáb 19, visita', hist: h(['lun 14, 19:00', 'Tú', 'apruebas la propuesta']) },
  { id: 6, name: 'Café Tres Tazas', sector: 'Cafetería', zone: 'Malasaña', stars: '4,7', reviews: 88, st: 4, why: 'Carta solo en fotos de clientes.', proof: ['4,7 estrellas con 88 reseñas'], proposal: 'Hola, soy Alba, de BySen. Os he preparado una muestra de web con vuestra carta y cómo llegar.', pack: 'Primera web, 459 € + IVA', next: 'sáb 19, volver a pasar', hist: h(['sáb 12, 11:30', 'Tú', 'visita: no estaba la dueña']) },
  { id: 7, name: 'Óptica Mirador', sector: 'Óptica', zone: 'Alcobendas', stars: '4,8', reviews: 45, st: 5, why: 'Piden cita para revisiones por teléfono.', proof: ['4,8 estrellas con 45 reseñas'], proposal: 'Hola, soy Alba, de BySen. Os he preparado una muestra de web con vuestros servicios.', pack: 'Primera web, 459 € + IVA', next: 'vie 18, llamar', hist: h(['sáb 12, 12:15', 'Tú', 'visita: le interesa, pide pensarlo']) },
]
export const DOUBTS: Doubt[] = [
  { id: 1, agent: 'comprobador', q: '¿Esta página antigua es de Zapatería Remiendo?', why: 'He encontrado una web de 2019 con un nombre parecido, pero otra dirección. No sé si descartar el negocio.', opts: ['No es suya, sigue', 'Es suya, descártalo'], ref: { kind: 'lead', id: 4 } },
  { id: 2, agent: 'oportunidad', q: '¿Menciono las reservas a Fisio Prado Norte?', why: 'Trabaja con cita previa. Puedo proponer solo Primera web, o añadir las reservas como siguiente paso.', opts: ['Solo Primera web', 'Menciona las reservas'], ref: { kind: 'lead', id: 3 } },
  { id: 3, agent: 'ideas', q: '¿Qué ejemplo uso para el antes y después?', why: 'Necesito un caso que se pueda enseñar. No usaré un cliente real sin tu permiso.', opts: ['La demo de peluquería canina', 'Un negocio inventado'], ref: { kind: 'post', id: 5 } },
]
export const FINDINGS: Finding[] = [
  { id: 1, agent: 'metricas', title: 'Los reels llegan a más gente, pero los carruseles se guardan más', data: 'Alcance medio: 690 en reels y 410 en carruseles. Guardados por pieza: 8 y 19. Son 13 publicaciones, todavía pocas.', action: 'Hacer dos reels y un carrusel por semana' },
  { id: 2, agent: 'jefe', title: 'Las visitas funcionan mejor que las llamadas', data: 'De 5 visitas han respondido 3. De 3 llamadas, ninguna. La muestra es pequeña.', action: 'Agrupar las propuestas por barrio para visitarlas el sábado' },
]
export const WEEKS: [string, number][] = [['23 nov', 980], ['30 nov', 1240], ['7 dic', 1610], ['14 dic', 2050]]
export const FORMATS: [string, number, number, number][] = [['Reel', 4, 690, 8], ['Carrusel', 6, 410, 19], ['Imagen', 3, 220, 4]]
export const FUNNEL: [string, number][] = [['Encontrados', 120], ['Sin web confirmada', 46], ['Propuestas', 18], ['Aprobadas por ti', 11], ['Contactados', 8], ['Han respondido', 3], ['Clientes', 1]]
export const COSTS: [string, number][] = [['Propuestas', 1.35], ['Redactora', 1.2], ['Presencia digital', 1.05], ['Revisora', .8], ['Oportunidad', .75], ['Ideas', .45], ['Los demás', .8]]
export const RULE_OPTS = ['Al momento', 'Informe de las 8:00', 'Solo en el registro']
export const RULES: { id: string; t: string; d: string; v: number; must?: boolean }[] = [
  { id: 'duda', t: 'Un agente tiene una duda', d: 'Esa pieza se detiene hasta que respondas', v: 0, must: true },
  { id: 'cuenta', t: 'Falta una cuenta o un permiso', d: 'Por ejemplo, TikTok sin conectar', v: 0, must: true },
  { id: 'error', t: 'Falla una publicación', d: 'Con el motivo y un botón para reintentar', v: 0, must: true },
  { id: 'gasto', t: 'El gasto llega al 80 % del límite', d: 'Al 100 % todo se pausa solo', v: 0, must: true },
  { id: 'post', t: 'Hay una publicación lista', d: 'Con el visto bueno de la jefa y la Directora', v: 1, must: true },
  { id: 'lead', t: 'Hay una propuesta lista', d: 'Tres al día como máximo', v: 1, must: true },
  { id: 'seguir', t: 'Toca volver a contactar', d: 'Según la fecha que pusiste al anotarlo', v: 1 },
  { id: 'metricas', t: 'Hay un análisis nuevo', d: 'Los lunes, con una propuesta concreta', v: 1 },
  { id: 'paso', t: 'Un agente termina un paso', d: 'El día a día del equipo', v: 2 },
]
