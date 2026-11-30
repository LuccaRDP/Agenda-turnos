// Rutas de la página de reservas. Las usa el CLIENTE de la peluquería, sin clave.
import { Router } from 'express'
import { pool } from '../db.js'
import { horasLibres, diasConLugar, mejorPromocion } from '../logica/disponibilidad.js'
import { esFecha, esHora, esMes, hoy, sumarDias } from '../logica/fechas.js'
import { crearCodigo } from '../logica/codigo.js'

const router = Router()

async function servicioActivo(id) {
  const [[servicio]] = await pool.query('SELECT * FROM servicios WHERE id = ? AND activo = 1', [id])
  return servicio
}

// Datos de la peluquería + servicios activos + promociones vigentes
router.get('/info', async (req, res) => {
  const [[config]] = await pool.query(
    'SELECT nombre, slogan, direccion, whatsapp, instagram, anticipacion_dias FROM configuracion WHERE id = 1'
  )
  const [servicios] = await pool.query(
    'SELECT id, nombre, descripcion, precio, duracion_min FROM servicios WHERE activo = 1 ORDER BY precio'
  )
  const [promociones] = await pool.query(
    `SELECT id, titulo, descripcion, descuento_pct, servicio_id, dias_semana FROM promociones
     WHERE activa = 1 AND (hasta IS NULL OR hasta >= ?)`,
    [hoy()]
  )
  res.json({ ...config, hoy: hoy(), ultimoDia: sumarDias(hoy(), config.anticipacion_dias), servicios, promociones })
})

// Días del mes con lugar para un servicio: /api/publico/dias?servicio=1&mes=2026-11
router.get('/dias', async (req, res) => {
  const { servicio, mes } = req.query
  const s = await servicioActivo(servicio)
  if (!s || !esMes(mes)) return res.status(400).json({ error: 'Datos inválidos' })
  res.json(await diasConLugar(mes, s.duracion_min))
})

// Horas libres de un día + precio con promoción: /api/publico/horas?servicio=1&fecha=2026-11-26
router.get('/horas', async (req, res) => {
  const { servicio, fecha } = req.query
  const s = await servicioActivo(servicio)
  if (!s || !esFecha(fecha)) return res.status(400).json({ error: 'Datos inválidos' })
  const promo = await mejorPromocion(s.id, fecha)
  const descuento = promo?.descuento_pct || 0
  res.json({
    horas: await horasLibres(fecha, s.duracion_min),
    precio: s.precio,
    descuento,
    promocion: promo?.titulo || null,
    precioFinal: Math.round(s.precio * (1 - descuento / 100)),
  })
})

// El cliente confirma su turno
router.post('/turnos', async (req, res) => {
  const { servicio_id, fecha, hora, nombre, telefono, instagram, canal } = req.body
  const s = await servicioActivo(servicio_id)

  if (!s || !esFecha(fecha) || !esHora(hora)) return res.status(400).json({ error: 'Datos del turno inválidos' })
  if (!nombre?.trim() || !telefono?.trim()) return res.status(400).json({ error: 'Completá tu nombre y teléfono' })
  if (!['whatsapp', 'instagram'].includes(canal)) return res.status(400).json({ error: 'Elegí por dónde nos contactaste' })
  if (canal === 'instagram' && !instagram?.trim()) return res.status(400).json({ error: 'Escribí tu usuario de Instagram' })

  // Volvemos a revisar que la hora siga libre (otro cliente pudo ganarla recién)
  const libres = await horasLibres(fecha, s.duracion_min)
  if (!libres.includes(hora)) return res.status(409).json({ error: 'Ese horario se acaba de ocupar. Elegí otro.' })

  const promo = await mejorPromocion(s.id, fecha)
  const descuento = promo?.descuento_pct || 0
  const codigo = await crearCodigo()

  await pool.query(
    `INSERT INTO turnos (codigo, cliente_nombre, cliente_telefono, cliente_instagram, canal, origen,
       servicio_id, servicio_nombre, duracion_min, precio_lista, descuento_pct, precio_final, fecha, hora)
     VALUES (?, ?, ?, ?, ?, 'web', ?, ?, ?, ?, ?, ?, ?, ?)`,
    [codigo, nombre.trim(), telefono.trim(), (instagram || '').trim().replace('@', '') || null, canal,
      s.id, s.nombre, s.duracion_min, s.precio, descuento, Math.round(s.precio * (1 - descuento / 100)), fecha, hora]
  )
  res.status(201).json({ codigo })
})

// El cliente ve su turno con el código (pantalla de confirmación)
router.get('/turnos/:codigo', async (req, res) => {
  const [[turno]] = await pool.query(
    `SELECT codigo, cliente_nombre, servicio_nombre, duracion_min, precio_final, descuento_pct, fecha, hora, estado
     FROM turnos WHERE codigo = ?`,
    [req.params.codigo.toUpperCase()]
  )
  if (!turno) return res.status(404).json({ error: 'No encontramos ese turno' })
  const [[config]] = await pool.query('SELECT nombre, direccion, whatsapp, instagram FROM configuracion WHERE id = 1')
  res.json({ ...turno, peluqueria: config })
})

export default router
