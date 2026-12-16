# Propuesta: estructura y modelo de datos

Pendiente de tu visto bueno. No hay código todavía.

## 1. Google Places: hay que decidirlo antes de la fase 3

Consultado el 16 de diciembre de 2026. Es mi lectura de las condiciones, no asesoramiento legal. Con facturación en España se aplican las condiciones del Espacio Económico Europeo (EEE).

| Dato | ¿Se puede guardar? |
|---|---|
| `place_id` | Sí, sin límite |
| Latitud y longitud | 30 días seguidos como máximo |
| Nombre, dirección, teléfono, nota, número de reseñas, web, texto de reseñas | No |

Además:

- La lista de usos permitidos en el EEE no incluye **buscar clientes nuevos**. El más parecido es gestionar contenido de Places sobre clientes u oportunidades de un equipo de ventas.
- Las condiciones prohíben crear contenido basado en datos de Google Maps. Pasar reseñas a un modelo para redactar una propuesta probablemente entra ahí (es una inferencia mía).
- Si se muestran datos hay que atribuirlos a Google Maps, acreditar al autor de cada reseña y enlazar la fuente, y no se pueden mostrar junto a un mapa que no sea de Google.
- Text Search devuelve como máximo 60 resultados (20 por página).

Fuentes: [políticas de Places](https://developers.google.com/maps/documentation/places/web-service/policies), [condiciones de servicio del EEE](https://cloud.google.com/terms/maps-platform/eea), [condiciones específicas del EEE](https://cloud.google.com/terms/maps-platform/eea/maps-service-terms), [usos permitidos de Places en el EEE](https://cloud.google.com/terms/maps-platform/eea-places-api-permitted-uses), [Text Search](https://developers.google.com/maps/documentation/places/web-service/text-search).

**Consecuencia:** el departamento comercial tal como está descrito (guardar la ficha, las pruebas y la nota, y redactar con ellas) no encaja en estas condiciones. El riesgo es que Google suspenda la cuenta.

| Opción | Qué ganas | Qué pierdes |
|---|---|---|
| A. Fuente abierta para descubrir ([censo de locales de Madrid](https://datos.madrid.es), OpenStreetMap) y tú miras las reseñas en Google Maps con un enlace | Los datos se pueden guardar y procesar, según la licencia de cada fuente (por revisar) | El filtro por reseñas deja de ser automático |
| B. Places solo en vivo: se guarda `place_id` y tu estado | Filtro automático por nota y reseñas | Sigue sin ser un uso permitido claro; sin histórico de pruebas ni redacción a partir de reseñas |
| C. Places como lo describes, asumiendo el riesgo o tras consultar a un abogado | El flujo completo | Posible suspensión de la cuenta |

Recomiendo la A. El modelo de datos vale para las tres: la fuente es una pieza intercambiable (`FuenteNegocios`).

## 2. Estructura del repositorio

Esta carpeta pasa a ser la raíz y el prototipo se mueve a `panel/`. Antes haré `git init` para conservar el original.

```
panel-bysen/
├─ docker-compose.yml        db, api, worker, panel
├─ .env.example  .gitignore
├─ marca.md
├─ config/
│  ├─ agentes.yaml           proveedor y modelo de cada agente
│  ├─ packs.yaml             única fuente de precios
│  ├─ comercial.yaml         criterios, sectores, zonas
│  └─ limites.yaml           gasto mensual, publicaciones al día
├─ backend/
│  ├─ app/
│  │  ├─ api/                rutas REST y SSE, inicio de sesión
│  │  ├─ db/                 modelos y migraciones
│  │  ├─ eventos/            registro de solo añadir
│  │  ├─ grafos/             publicacion.py, negocio.py
│  │  ├─ agentes/<nombre>/   agente.py, prompt.md, esquemas.py
│  │  ├─ modelos_ia/         Gemini, Claude, control de coste
│  │  ├─ publicadores/       Publisher, DryRun, Instagram
│  │  ├─ video/              VideoProvider y sus tres versiones
│  │  ├─ fuentes/            origen de negocios
│  │  ├─ plantillas/         HTML de marca para Playwright
│  │  └─ worker/             cola, programador, informe de las 8:00
│  └─ tests/
├─ panel/src/
│  ├─ estilos/               color, tres niveles de cristal, movimiento
│  ├─ componentes/           cristal, retratos, tableros, detalle
│  ├─ pantallas/             Hoy, Agentes, Publicaciones, Clientes, Métricas, Avisos
│  └─ datos/                 fase 0: simulación; fase 1: API, SSE y tipos generados
└─ docs/
```

Sin Redis: la cola de trabajo es una tabla de PostgreSQL.

## 3. Cómo fluye cada pieza

```
Publicación: Ideas → Redactora → Instagram|LinkedIn|TikTok → Imagen|Vídeo
             → Revisora (máx. 2) → Jefa → [Directora] → tu aprobación o permiso → programada
Negocio:     (Buscador → Filtro, fuera del hilo)
             Comprobador → Presencia → Oportunidad → Propuestas → Verificador (máx. 2)
             → Jefe → [Directora] → tu aprobación → muestra de portada → por contactar
```

Publicar no ocurre dentro del grafo: lo hace el worker, que antes comprueba aprobación o permiso, «Detener todo», el límite diario y la licencia de los clips.

## 4. Modelo de datos

`pieza` es la base común de publicaciones y negocios, para que eventos y decisiones apunten a un solo sitio.

| Tabla | Campos principales |
|---|---|
| `pieza` | id, tipo, fase, estado, thread_id, creada, actualizada |
| `publicacion` | pieza_id, titulo, red, formato, programada_para, publicada_en, id_externo, devoluciones |
| `version_contenido` | publicacion_id, n, gancho, texto, autor, creada |
| `archivo` | pieza_id, tipo, ruta, url_publica, origen, licencia, uso_comercial, es_muestra |
| `permiso_formato` | red, formato, racha, publicar_sin_preguntar |
| `intento_publicacion` | publicacion_id, red, clave_idempotencia (única), dia_local, estado, id_externo, error |
| `negocio` | pieza_id, fuente, id_fuente, nombre, sector, zona, url_ficha, estrellas, resenas, fecha_dato, estado_web, prioridad |
| `prueba` | negocio_id, afirmacion, url, origen, obtenida_en, verificada |
| `propuesta` | negocio_id, n, por_que, pack_codigo, mensaje, nota_jefe, nota_directora |
| `contacto` | negocio_id, como, resultado, nota, siguiente_paso, fecha_siguiente |
| `exclusion` | fuente, id_fuente, huella, motivo, fecha |
| `busqueda` | fuente, sector, zona, ultima_vez, resultados |
| `decision` | pieza_id, agente_id, tipo, carga, interrupt_id, estado, respuesta, aplicar_desde |
| `instruccion` | agente_id, texto, decision_id, activa, creada, editada |
| `agente_estado` | agente_id, pausado |
| `ajuste` | detener_todo, limite_mensual, reglas de avisos |
| `evento` | id, cuando, quien, que, pieza_id, coste, detalle (modelo, tokens) |
| `metrica` | publicacion_id, nombre, valor, disponible, periodo_inicio, periodo_fin, origen |
| `analisis` | agente_id, titulo, datos, tamano_muestra, accion, estado |
| `plan_semanal` | semana, objetivos, contenido, estado |
| `informe` | fecha (única), elementos, email_enviado_en |
| `credencial_red` | red, token cifrado, caduca |

Las tablas del checkpointer las gestiona LangGraph. En `negocio`, los campos que vienen de la fuente dependen de la opción elegida en el punto 1.

### Reglas que garantiza el modelo

- **Eventos:** la base de datos impide modificar o borrar filas. No guardan datos de negocios, solo `pieza_id`, así que borrar un negocio no deja rastro suyo en el registro.
- **Deshacer:** una decisión se aplica unos segundos después (`aplicar_desde`). Deshacer la anula antes de reanudar el grafo.
- **No duplicar:** si la red falla al publicar, el intento queda como «incierto» y se comprueba en la red social antes de reintentar.
- **Límite diario:** restricción única por red y día local (Europe/Madrid) para intentos no fallidos.
- **Precios:** ningún agente escribe importes. Se insertan desde `packs.yaml` y un validador rechaza cualquier otro precio o descuento.
- **Exclusión:** sobrevive al borrado de los datos del negocio.
- **Sin envíos:** el único módulo de correo no admite destinatario; lo lee de `.env`. Un test lo comprueba.
- **IA y datos de negocios:** cada modelo declara si usa el contenido para entrenar; los agentes comerciales no pueden usar esos.

## 5. Fase 0

- **0.1:** menú y Hoy, en claro y oscuro, con capturas. Tailwind, Motion, Radix, Lucide y React Router sobre la simulación actual.
- **0.2:** resto de pantallas y móvil.

Lo que el prototipo no tiene todavía (interruptor «Publicar sin preguntarme», editar y borrar instrucciones, motivo al descartar, «por confirmar», borrar datos de un negocio, inicio de sesión) llega con su fase, salvo que lo quieras antes. TanStack Query entra en la fase 1, cuando haya API.

## 6. Pendiente, no bloquea la fase 0

- `marca.md` no existe. Puedo redactar un borrador a partir de `../bysen-web` si me dejas leerla.
- El informe de las 8:00 necesita un equipo encendido a esa hora y, para que el enlace del email funcione fuera de casa, un panel accesible. Hay que decidir dónde se aloja antes de la fase 3.
