// SERVIDOR DE MENTIRA para la versión demo publicada en internet.
// Hace lo mismo que el servidor Express, pero adentro del navegador y con los datos
// guardados en localStorage. Solo se usa al construir con "npm run build:demo".
// En el sistema real NO se usa: ahí habla con Express + MySQL.

const CLAVE = 'peluqueria123'
const TOKEN = 'demo-token'
const LLAVE = 'peluqueria-demo-v1'

// ---------- fechas ----------
const dos = (n) => String(n).padStart(2, '0')
const aTexto = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
const aFecha = (t) => { const [a, m, d] = t.split('-').map(Number); return new Date(a, m - 1, d || 1) }
const hoy = () => aTexto(new Date())
const sumarDias = (f, n) => { const d = aFecha(f); d.setDate(d.getDate() + n); return aTexto(d) }
const diaSemana = (f) => aFecha(f).getDay()
const aMin = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b }
const aHora = (m) => `${dos(Math.floor(m / 60))}:${dos(m % 60)}`
const ahoraMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() }
const diasDelMes = (mes) => {
  const d = aFecha(mes + '-01'); const n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  return Array.from({ length: n }, (_, i) => `${mes}-${dos(i + 1)}`)
}
const mesAnterior = (mes) => { const d = aFecha(mes + '-01'); d.setMonth(d.getMonth() - 1); return aTexto(d).slice(0, 7) }

// ---------- datos ----------
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
function nuevoCodigo(db) {
  let c
  do c = 'T-' + Array.from({ length: 6 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join('')
  while (db.turnos.some((t) => t.codigo === c))
  return c
}

function datosIniciales() {
  const db = {
    config: {
      id: 1, nombre: 'Volt Barber Studio', slogan: 'Cortes con precisión', direccion: 'Av. Aconquija 1234, Yerba Buena',
      whatsapp: '5493815000000', instagram: 'voltbarber', intervalo_min: 30, anticipacion_dias: 30,
      mensaje_recordatorio: '¡Hola {nombre}! 💈 Te recordamos tu turno de HOY a las {hora} en {peluqueria} para {servicio}. Tu código es {codigo}. Si no podés venir, avisanos así reprogramamos. ¡Te esperamos!',
    },
    horarios: [
      [0, 0, '09:00', '13:00', null, null], [1, 1, '09:00', '13:00', '16:00', '20:30'], [2, 1, '09:00', '13:00', '16:00', '20:30'],
      [3, 1, '09:00', '13:00', '16:00', '20:30'], [4, 1, '09:00', '13:00', '16:00', '20:30'], [5, 1, '09:00', '13:00', '16:00', '20:30'],
      [6, 1, '09:00', '14:00', null, null],
    ].map(([dia_semana, activo, desde, hasta, desde2, hasta2]) => ({ dia_semana, activo, desde, hasta, desde2, hasta2 })),
    servicios: [
      ['Corte de cabello', 'Corte clásico o moderno, con lavado', 9000, 30],
      ['Corte y barba', 'Corte de cabello + perfilado de barba', 12500, 45],
      ['Barba', 'Perfilado y arreglo de barba con toalla caliente', 5500, 30],
      ['Corte niño', 'Hasta 12 años', 7000, 30],
      ['Teñido de cabello', 'Color completo o reflejos', 20000, 90],
      ['Teñido completo cabello y barba', 'Color de cabello y barba', 27000, 120],
    ].map(([nombre, descripcion, precio, duracion_min], i) => ({ id: i + 1, nombre, descripcion, precio, duracion_min, activo: 1 })),
    promociones: [
      { id: 1, titulo: 'Martes de corte', descripcion: '15% off en corte de cabello todos los martes', descuento_pct: 15, servicio_id: 1, dias_semana: '2', desde: null, hasta: null, activa: 1 },
      { id: 2, titulo: 'Combo mitad de semana', descripcion: '10% off en corte y barba los miércoles', descuento_pct: 10, servicio_id: 2, dias_semana: '3', desde: null, hasta: null, activa: 1 },
    ],
    feriados: [],
    turnos: [],
    ids: { servicio: 7, promo: 3, feriado: 1, turno: 1 },
  }

  const f = hoy(); const año = Number(f.slice(0, 4))
  for (const [fecha, motivo] of [[`${año}-12-08`, 'Inmaculada Concepción'], [`${año}-12-25`, 'Navidad'], [`${año + 1}-01-01`, 'Año Nuevo']]) {
    if (fecha >= f) db.feriados.push({ id: db.ids.feriado++, fecha, motivo })
  }

  const nombres = ['Juan Pérez', 'Martín Gómez', 'Lucas Fernández', 'Mateo Díaz', 'Santiago López', 'Tomás Romero', 'Nicolás Sosa',
    'Facundo Ruiz', 'Agustín Torres', 'Franco Álvarez', 'Benjamín Acosta', 'Joaquín Medina', 'Thiago Herrera', 'Valentín Castro',
    'Ignacio Rojas', 'Emiliano Vega', 'Bruno Molina', 'Gonzalo Ortiz']
  const pesos = [34, 30, 14, 10, 8, 4]
  const servicioAlAzar = () => { let r = Math.random() * 100; for (let i = 0; i < 6; i++) { r -= pesos[i]; if (r <= 0) return db.servicios[i] } return db.servicios[0] }
  const feriados = new Set(db.feriados.map((x) => x.fecha))
  const hace = aFecha(f); hace.setMonth(hace.getMonth() - 6); hace.setDate(1)

  for (let fecha = aTexto(hace); fecha <= sumarDias(f, 14); fecha = sumarDias(fecha, 1)) {
    const h = db.horarios[diaSemana(fecha)]
    if (!h.activo || feriados.has(fecha)) continue
    const dias = Math.round((aFecha(fecha) - aFecha(f)) / 86400000)
    const pasado = fecha < f
    const ocupacion = pasado ? 0.55 : Math.max(0.1, 0.5 - dias * 0.035)
    const factor = pasado ? 1 - Math.min(0.3, (-dias / 200) * 0.3) : 1
    for (const [desde, hasta] of [[h.desde, h.hasta], [h.desde2, h.hasta2]].filter(([a]) => a)) {
      let m = aMin(desde)
      while (m < aMin(hasta)) {
        const s = servicioAlAzar()
        if (Math.random() < ocupacion && m + s.duracion_min <= aMin(hasta)) {
          const lista = Math.round((s.precio * factor) / 100) * 100
          const desc = diaSemana(fecha) === 2 && s.id === 1 ? 15 : 0
          let estado = 'confirmado'
          if (pasado) { const r = Math.random(); estado = r < 0.88 ? 'completado' : r < 0.94 ? 'cancelado' : 'ausente' }
          const canal = Math.random() < 0.65 ? 'whatsapp' : 'instagram'
          const i = Math.floor(Math.random() * nombres.length); const nombre = nombres[i]
          db.turnos.push({
            id: db.ids.turno++, codigo: nuevoCodigo(db), cliente_nombre: nombre, cliente_telefono: `381${4100000 + i * 271357}`,
            cliente_instagram: canal === 'instagram' ? nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(' ', '.') : null,
            canal, origen: Math.random() < 0.85 ? 'web' : 'panel', servicio_id: s.id, servicio_nombre: s.nombre, duracion_min: s.duracion_min,
            precio_lista: lista, descuento_pct: desc, precio_final: Math.round(lista * (1 - desc / 100)), fecha, hora: aHora(m),
            estado, recordatorio_enviado: pasado ? 1 : 0, reprogramaciones: 0, notas: null,
          })
          m += s.duracion_min
        } else m += 30
      }
    }
  }
  db.turnos.filter((t) => t.fecha < f).slice(-2).forEach((t) => { t.estado = 'confirmado'; t.recordatorio_enviado = 0 })
  return db
}

let db
let ultimaLectura = 0

// ---------- dónde se guardan los datos ----------
// Publicada en claude.ai, la demo usa una base COMPARTIDA (capacidad "db" de la página):
// lo que cambiás en el panel desde la compu lo ve la página de reservas en el celular.
// Si no está disponible (por ejemplo, abierta en tu compu con npm run dev), usa localStorage.
let remoto // undefined = todavía no probamos; null = no hay base compartida
async function baseCompartida() {
  if (remoto !== undefined) return remoto
  try {
    const espera = new Promise((r) => setTimeout(() => r(null), 8000))
    remoto = (await Promise.race([window.claude?.use?.('db') ?? null, espera])) || null
  } catch { remoto = null }
  return remoto
}

const copia = (x) => JSON.parse(JSON.stringify(x))
const mesDe = (fecha) => fecha.slice(0, 7)

// La base compartida guarda: un documento con la configuración y un documento por mes con sus turnos
// (cada documento tiene un límite de tamaño, por eso se separan por mes)
function partes(datos) {
  const { turnos, ...config } = datos
  const meses = {}
  for (const t of turnos) (meses[mesDe(t.fecha)] ||= []).push(t)
  return { config, meses }
}

async function leerRemoto(r) {
  const c = await r.doc('demo/estado').get()
  if (!c.exists) return null
  const meses = await r.collection('meses').get()
  return { ...copia(c.data()), turnos: meses.docs.flatMap((d) => copia(d.data().turnos || [])) }
}

async function escribirRemoto(r, antes, despues) {
  const a = partes(antes), d = partes(despues)
  if (JSON.stringify(a.config) !== JSON.stringify(d.config)) await r.doc('demo/estado').set(d.config)
  const meses = new Set([...Object.keys(a.meses), ...Object.keys(d.meses)])
  for (const mes of meses) {
    if (JSON.stringify(a.meses[mes]) !== JSON.stringify(d.meses[mes])) {
      await r.doc(`meses/${mes}`).set({ turnos: d.meses[mes] || [] })
    }
  }
}

function cargarLocal() {
  if (db) return
  try { db = JSON.parse(localStorage.getItem(LLAVE)) } catch { db = null }
  if (!db) { db = datosIniciales(); guardarLocal() }
}
function guardarLocal() { try { localStorage.setItem(LLAVE, JSON.stringify(db)) } catch { /* queda en memoria */ } }

// Trae los datos más nuevos antes de cada pedido (como mucho cada 2 segundos)
async function asegurarDatos() {
  const r = await baseCompartida()
  if (!r) return cargarLocal()
  if (db && Date.now() - ultimaLectura < 2000) return
  try {
    const leido = await leerRemoto(r)
    if (leido) db = leido
    else {
      // Base vacía: la primera vez se cargan los datos de ejemplo
      db = datosIniciales()
      await escribirRemoto(r, { turnos: [] }, db)
    }
    ultimaLectura = Date.now()
  } catch {
    cargarLocal()
  }
}

export async function reiniciarDemo() {
  const r = await baseCompartida()
  const nuevo = datosIniciales()
  if (r) {
    await asegurarDatos()
    await escribirRemoto(r, db || { turnos: [] }, nuevo)
    ultimaLectura = Date.now()
  }
  db = nuevo
  if (!r) guardarLocal()
}

// ---------- lógica (igual que logica/disponibilidad.js del servidor) ----------
function horasLibres(fecha, duracion, { excluirId = 0, paraPanel = false } = {}) {
  const f = hoy()
  if (fecha < f) return []
  if (!paraPanel && fecha > sumarDias(f, db.config.anticipacion_dias)) return []
  if (db.feriados.some((x) => x.fecha === fecha)) return []
  const h = db.horarios[diaSemana(fecha)]
  if (!h.activo) return []
  const ocupados = db.turnos
    .filter((t) => t.fecha === fecha && ['confirmado', 'completado'].includes(t.estado) && t.id !== excluirId)
    .map((t) => [aMin(t.hora), aMin(t.hora) + t.duracion_min])
  const ahora = fecha === f ? ahoraMin() : -1
  const libres = []
  for (const [a, b] of [[h.desde, h.hasta], [h.desde2, h.hasta2]].filter(([x, y]) => x && y)) {
    for (let i = aMin(a); i + duracion <= aMin(b); i += Number(db.config.intervalo_min)) {
      if (!ocupados.some(([oi, of]) => i < of && oi < i + duracion) && i > ahora) libres.push(aHora(i))
    }
  }
  return libres
}

function mejorPromo(servicioId, fecha) {
  const dia = String(diaSemana(fecha))
  return db.promociones
    .filter((p) => p.activa && (!p.servicio_id || Number(p.servicio_id) === Number(servicioId)))
    .filter((p) => (!p.desde || p.desde <= fecha) && (!p.hasta || p.hasta >= fecha))
    .filter((p) => !p.dias_semana || p.dias_semana.split(',').includes(dia))
    .sort((a, b) => b.descuento_pct - a.descuento_pct)[0] || null
}

function totales(mes, hastaDia = 31) {
  const dias = new Set(diasDelMes(mes).slice(0, hastaDia))
  const t = db.turnos.filter((x) => dias.has(x.fecha))
  const hechos = t.filter((x) => x.estado === 'completado')
  const ingresos = hechos.reduce((s, x) => s + x.precio_final, 0)
  return {
    ingresos, cortes: hechos.length,
    cancelados: t.filter((x) => x.estado === 'cancelado').length,
    ausentes: t.filter((x) => x.estado === 'ausente').length,
    porCobrar: t.filter((x) => x.estado === 'confirmado').reduce((s, x) => s + x.precio_final, 0),
    ticketPromedio: hechos.length ? Math.round(ingresos / hechos.length) : 0,
  }
}

const ordenar = (lista) => [...lista].sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
const error = (status, texto) => { const e = new Error(texto); e.status = status; throw e }

// ---------- "rutas" ----------
export async function servidorDemo(ruta, metodo, datos = {}, token) {
  const url = new URL(ruta, 'http://demo')
  const p = url.pathname.split('/').filter(Boolean) // ["publico","horas"]
  const q = Object.fromEntries(url.searchParams)
  const clave = `${metodo} /${p.join('/')}`
  if (clave === 'POST /auth/login') return manejar(clave, p, q, datos, token)

  await asegurarDatos()
  if (metodo === 'GET') return copia(manejar(clave, p, q, datos, token))

  // Pedido que cambia algo: lo aplicamos y guardamos solo lo que cambió
  const antes = copia(db)
  const resultado = copia(manejar(clave, p, q, datos, token))
  const r = await baseCompartida()
  if (r) {
    try {
      await escribirRemoto(r, antes, db)
      ultimaLectura = Date.now()
    } catch {
      db = antes
      error(403, 'No se pudo guardar: esta demo solo la puede modificar su dueño')
    }
  } else guardarLocal()
  return resultado
}

// Id único para turnos nuevos (sirve aunque dos dispositivos creen turnos a la vez)
const nuevoId = () => Date.now() * 100 + Math.floor(Math.random() * 100)

function manejar(clave, p, q, b, token) {
  if (clave === 'POST /auth/login') {
    if (b.clave !== CLAVE) error(401, 'Clave incorrecta')
    return { token: TOKEN }
  }

  // ---- públicas ----
  if (p[0] === 'publico') {
    const servicio = (id) => db.servicios.find((s) => s.id === Number(id) && s.activo)
    if (clave === 'GET /publico/info') {
      const { nombre, slogan, direccion, whatsapp, instagram, anticipacion_dias } = db.config
      return {
        nombre, slogan, direccion, whatsapp, instagram, anticipacion_dias, hoy: hoy(), ultimoDia: sumarDias(hoy(), anticipacion_dias),
        servicios: db.servicios.filter((s) => s.activo).sort((a, b) => a.precio - b.precio),
        promociones: db.promociones.filter((x) => x.activa && (!x.hasta || x.hasta >= hoy())),
      }
    }
    if (clave === 'GET /publico/dias') {
      const s = servicio(q.servicio)
      return diasDelMes(q.mes).filter((d) => horasLibres(d, s.duracion_min).length > 0)
    }
    if (clave === 'GET /publico/horas') {
      const s = servicio(q.servicio)
      const promo = mejorPromo(s.id, q.fecha); const d = promo?.descuento_pct || 0
      return { horas: horasLibres(q.fecha, s.duracion_min), precio: s.precio, descuento: d, promocion: promo?.titulo || null, precioFinal: Math.round(s.precio * (1 - d / 100)) }
    }
    if (clave === 'POST /publico/turnos') {
      const s = servicio(b.servicio_id)
      if (!s) error(400, 'Datos del turno inválidos')
      if (!b.nombre?.trim() || !b.telefono?.trim()) error(400, 'Completá tu nombre y teléfono')
      if (b.canal === 'instagram' && !b.instagram?.trim()) error(400, 'Escribí tu usuario de Instagram')
      if (!horasLibres(b.fecha, s.duracion_min).includes(b.hora)) error(409, 'Ese horario se acaba de ocupar. Elegí otro.')
      const promo = mejorPromo(s.id, b.fecha); const d = promo?.descuento_pct || 0
      const t = {
        id: nuevoId(), codigo: nuevoCodigo(db), cliente_nombre: b.nombre.trim(), cliente_telefono: b.telefono.trim(),
        cliente_instagram: (b.instagram || '').replace('@', '').trim() || null, canal: b.canal, origen: 'web', servicio_id: s.id,
        servicio_nombre: s.nombre, duracion_min: s.duracion_min, precio_lista: s.precio, descuento_pct: d,
        precio_final: Math.round(s.precio * (1 - d / 100)), fecha: b.fecha, hora: b.hora, estado: 'confirmado',
        recordatorio_enviado: 0, reprogramaciones: 0, notas: null,
      }
      db.turnos.push(t)
      return { codigo: t.codigo }
    }
    if (p[1] === 'turnos' && p[2]) {
      const t = db.turnos.find((x) => x.codigo === p[2].toUpperCase())
      if (!t) error(404, 'No encontramos ese turno')
      const { nombre, direccion, whatsapp, instagram } = db.config
      return { ...t, peluqueria: { nombre, direccion, whatsapp, instagram } }
    }
  }

  // ---- panel (pide token) ----
  if (p[0] !== 'panel') error(404, 'Ruta inexistente')
  if (token !== TOKEN) error(401, 'Sesión vencida, volvé a ingresar')
  const r = '/' + p.slice(1).join('/')
  const m = clave.split(' ')[0]

  // servicios
  if (r === '/servicios' && m === 'GET') {
    return db.servicios.map((s) => ({ ...s, usos: db.turnos.filter((t) => t.servicio_id === s.id).length }))
      .sort((a, b) => b.activo - a.activo || a.nombre.localeCompare(b.nombre))
  }
  if (p[1] === 'servicios') {
    const validar = () => {
      if (!b.nombre?.trim()) error(400, 'El servicio necesita un nombre')
      if (!(Number(b.precio) >= 0)) error(400, 'El precio no es válido')
    }
    if (m === 'POST') { validar(); db.servicios.push({ id: db.ids.servicio++, nombre: b.nombre.trim(), descripcion: b.descripcion || null, precio: Number(b.precio), duracion_min: Number(b.duracion_min), activo: 1 }); return { ok: true } }
    const s = db.servicios.find((x) => x.id === Number(p[2]))
    if (m === 'PUT') { validar(); Object.assign(s, { nombre: b.nombre.trim(), descripcion: b.descripcion || null, precio: Number(b.precio), duracion_min: Number(b.duracion_min) }); return { ok: true } }
    if (m === 'PATCH') { s.activo = b.activo ? 1 : 0; return { ok: true } }
    if (m === 'DELETE') {
      if (db.turnos.some((t) => t.servicio_id === s.id)) error(409, 'Este servicio tiene turnos registrados. Dalo de baja en vez de borrarlo.')
      db.servicios = db.servicios.filter((x) => x !== s); return { ok: true }
    }
  }

  // turnos
  if (r === '/turnos' && m === 'GET') return ordenar(db.turnos.filter((t) => t.fecha >= q.desde && t.fecha <= q.hasta))
  if (r === '/turnos/buscar') {
    const txt = (q.q || '').toLowerCase()
    return ordenar(db.turnos.filter((t) => [t.codigo, t.cliente_nombre, t.cliente_telefono].some((v) => (v || '').toLowerCase().includes(txt)))).reverse().slice(0, 30)
  }
  if (r === '/turnos/calendario') {
    const dias = diasDelMes(q.mes); const res = []
    for (const fecha of dias) {
      const t = db.turnos.filter((x) => x.fecha === fecha)
      if (t.length) res.push({ fecha, confirmados: t.filter((x) => x.estado === 'confirmado').length, completados: t.filter((x) => x.estado === 'completado').length, caidos: t.filter((x) => ['cancelado', 'ausente'].includes(x.estado)).length })
    }
    return { dias: res, feriados: db.feriados.filter((f) => f.fecha.startsWith(q.mes)), diasLaborales: db.horarios.filter((h) => h.activo).map((h) => h.dia_semana) }
  }
  if (r === '/turnos/horas') return horasLibres(q.fecha, Number(q.duracion) || 30, { excluirId: Number(q.excluir) || 0, paraPanel: true })
  if (r === '/turnos' && m === 'POST') {
    const s = db.servicios.find((x) => x.id === Number(b.servicio_id))
    if (!s || !b.nombre?.trim()) error(400, 'Completá servicio, fecha, hora y nombre')
    if (!horasLibres(b.fecha, s.duracion_min, { paraPanel: true }).includes(b.hora)) error(409, 'Ese horario no está libre')
    const t = {
      id: nuevoId(), codigo: nuevoCodigo(db), cliente_nombre: b.nombre.trim(), cliente_telefono: (b.telefono || '').trim(),
      cliente_instagram: (b.instagram || '').replace('@', '').trim() || null, canal: b.canal === 'instagram' ? 'instagram' : 'whatsapp',
      origen: 'panel', servicio_id: s.id, servicio_nombre: s.nombre, duracion_min: s.duracion_min, precio_lista: s.precio, descuento_pct: 0,
      precio_final: s.precio, fecha: b.fecha, hora: b.hora, estado: 'confirmado', recordatorio_enviado: 0, reprogramaciones: 0, notas: b.notas || null,
    }
    db.turnos.push(t)
    return { codigo: t.codigo }
  }
  if (p[1] === 'turnos' && p[2]) {
    const t = db.turnos.find((x) => x.id === Number(p[2]))
    if (!t) error(404, 'Turno no encontrado')
    if (p[3] === 'reprogramar') {
      if (!horasLibres(b.fecha, t.duracion_min, { excluirId: t.id, paraPanel: true }).includes(b.hora)) error(409, 'Ese horario choca con otro turno')
      Object.assign(t, { fecha: b.fecha, hora: b.hora, estado: 'confirmado', recordatorio_enviado: 0, reprogramaciones: t.reprogramaciones + 1 })
      return { ok: true }
    }
    if (m === 'PATCH') {
      if (b.estado !== undefined) t.estado = b.estado
      if (b.recordatorio_enviado !== undefined) t.recordatorio_enviado = b.recordatorio_enviado ? 1 : 0
      if (b.notas !== undefined) t.notas = b.notas || null
      return { ok: true }
    }
  }

  // configuración
  if (r === '/config' && m === 'GET') {
    return {
      general: db.config, horarios: db.horarios, feriados: [...db.feriados].sort((a, b) => a.fecha.localeCompare(b.fecha)),
      promociones: db.promociones.map((x) => ({ ...x, servicio_nombre: db.servicios.find((s) => s.id === Number(x.servicio_id))?.nombre || null })),
    }
  }
  if (r === '/config/general') {
    if (!b.nombre?.trim()) error(400, 'El local necesita un nombre')
    Object.assign(db.config, { ...b, intervalo_min: Number(b.intervalo_min) || 30, anticipacion_dias: Number(b.anticipacion_dias) || 30, instagram: (b.instagram || '').replace('@', '') })
    return { ok: true }
  }
  if (r === '/config/horarios') {
    for (const d of b) {
      if (d.activo && d.desde >= d.hasta) error(400, 'Revisá los horarios: la hora de inicio tiene que ser antes que la de cierre')
      const h = db.horarios.find((x) => x.dia_semana === d.dia_semana)
      Object.assign(h, { activo: d.activo ? 1 : 0, desde: d.desde, hasta: d.hasta, desde2: d.desde2 || null, hasta2: d.hasta2 || null })
    }
    return { ok: true }
  }
  if (r === '/config/feriados' && m === 'POST') {
    if (!db.feriados.some((f) => f.fecha === b.fecha)) db.feriados.push({ id: db.ids.feriado++, fecha: b.fecha, motivo: b.motivo || 'Cerrado' })
    return { ok: true, turnosAfectados: db.turnos.filter((t) => t.fecha === b.fecha && t.estado === 'confirmado').length }
  }
  if (p[1] === 'config' && p[2] === 'feriados' && m === 'DELETE') { db.feriados = db.feriados.filter((f) => f.id !== Number(p[3])); return { ok: true } }
  if (p[1] === 'config' && p[2] === 'promociones') {
    if (m === 'DELETE') { db.promociones = db.promociones.filter((x) => x.id !== Number(p[3])); return { ok: true } }
    if (!b.titulo?.trim()) error(400, 'La promoción necesita un título')
    const datos = {
      titulo: b.titulo.trim(), descripcion: b.descripcion || null, descuento_pct: Number(b.descuento_pct), servicio_id: b.servicio_id ? Number(b.servicio_id) : null,
      dias_semana: b.dias_semana || null, desde: b.desde || null, hasta: b.hasta || null, activa: b.activa ? 1 : 0,
    }
    if (m === 'POST') db.promociones.push({ id: db.ids.promo++, ...datos })
    else Object.assign(db.promociones.find((x) => x.id === Number(p[3])), datos)
    return { ok: true }
  }

  // estadísticas
  if (r === '/estadisticas/meses') {
    const meses = [hoy().slice(0, 7)]
    while (meses.length < (Number(q.cantidad) || 12)) meses.unshift(mesAnterior(meses[0]))
    return meses.map((mes) => ({ mes, ...totales(mes) }))
  }
  if (r === '/estadisticas/mes') {
    const dias = new Set(diasDelMes(q.mes))
    const hechos = db.turnos.filter((t) => t.estado === 'completado' && dias.has(t.fecha))
    const porServicio = {}
    for (const t of hechos) { const s = (porServicio[t.servicio_nombre] ||= { servicio: t.servicio_nombre, cortes: 0, ingresos: 0 }); s.cortes++; s.ingresos += t.precio_final }
    return {
      mes: q.mes, totales: totales(q.mes), anterior: { mes: mesAnterior(q.mes), ...totales(mesAnterior(q.mes)) },
      porDia: diasDelMes(q.mes).map((fecha) => { const d = hechos.filter((t) => t.fecha === fecha); return { fecha, cortes: d.length, ingresos: d.reduce((s, t) => s + t.precio_final, 0) } }),
      porServicio: Object.values(porServicio).sort((a, b) => b.ingresos - a.ingresos),
    }
  }
  if (r === '/estadisticas/resumen') {
    const f = hoy(); const mes = f.slice(0, 7)
    return {
      hoy: f,
      turnosHoy: ordenar(db.turnos.filter((t) => t.fecha === f && t.estado !== 'cancelado')),
      sinCerrar: ordenar(db.turnos.filter((t) => t.fecha < f && t.estado === 'confirmado')).reverse().slice(0, 20),
      proximos: db.turnos.filter((t) => t.fecha > f && t.estado === 'confirmado').length,
      mes: totales(mes), mesAnterior: totales(mesAnterior(mes)), mesAnteriorAlDia: totales(mesAnterior(mes), Number(f.slice(8))),
    }
  }
  error(404, 'Ruta inexistente')
}
