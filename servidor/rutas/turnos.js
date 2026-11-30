// Turnos vistos desde el panel de la peluquería.
import { Router } from 'express'
import { pool } from '../db.js'
import { horasLibres } from '../logica/disponibilidad.js'
import { crearCodigo } from '../logica/codigo.js'
import { esFecha, esHora, esMes, diasDelMes } from '../logica/fechas.js'

const router = Router()
const ESTADOS = ['confirmado', 'completado', 'cancelado', 'ausente']

// Turnos entre dos fechas: /api/panel/turnos?desde=2026-11-01&hasta=2026-11-30
router.get('/', async (req, res) => {
  const { desde, hasta } = req.query
  if (!esFecha(desde) || !esFecha(hasta)) return res.status(400).json({ error: 'Fechas inválidas' })
  const [filas] = await pool.query('SELECT * FROM turnos WHERE fecha BETWEEN ? AND ? ORDER BY fecha, hora', [desde, hasta])
  res.json(filas)
})

// Buscar por código, nombre o teléfono
router.get('/buscar', async (req, res) => {
  const q = `%${(req.query.q || '').trim()}%`
  const [filas] = await pool.query(
    `SELECT * FROM turnos WHERE codigo LIKE ? OR cliente_nombre LIKE ? OR cliente_telefono LIKE ?
     ORDER BY fecha DESC, hora DESC LIMIT 30`,
    [q, q, q]
  )
  res.json(filas)
})

// Resumen de un mes para el calendario: cuántos turnos hay cada día
router.get('/calendario', async (req, res) => {
  const { mes } = req.query
  if (!esMes(mes)) return res.status(400).json({ error: 'Mes inválido' })
  const dias = diasDelMes(mes)
  const [filas] = await pool.query(
    `SELECT fecha,
       SUM(estado = 'confirmado') AS confirmados,
       SUM(estado = 'completado') AS completados,
       SUM(estado IN ('cancelado','ausente')) AS caidos
     FROM turnos WHERE fecha BETWEEN ? AND ? GROUP BY fecha`,
    [dias[0], dias.at(-1)]
  )
  const [feriados] = await pool.query('SELECT fecha, motivo FROM feriados WHERE fecha BETWEEN ? AND ?', [dias[0], dias.at(-1)])
  const [horarios] = await pool.query('SELECT dia_semana FROM horarios WHERE activo = 1')
  res.json({
    dias: filas.map((f) => ({ ...f, confirmados: Number(f.confirmados), completados: Number(f.completados), caidos: Number(f.caidos) })),
    feriados,
    diasLaborales: horarios.map((h) => h.dia_semana),
  })
})

// Horas libres para reprogramar o cargar un turno a mano
router.get('/horas', async (req, res) => {
  const { fecha, duracion, excluir } = req.query
  if (!esFecha(fecha)) return res.status(400).json({ error: 'Fecha inválida' })
  res.json(await horasLibres(fecha, Number(duracion) || 30, { excluirId: Number(excluir) || 0, paraPanel: true }))
})

// Cargar un turno desde el panel (por ejemplo, alguien que llamó o vino al local)
router.post('/', async (req, res) => {
  const { servicio_id, fecha, hora, nombre, telefono, instagram, canal, notas } = req.body
  const [[s]] = await pool.query('SELECT * FROM servicios WHERE id = ?', [servicio_id])
  if (!s || !esFecha(fecha) || !esHora(hora) || !nombre?.trim()) return res.status(400).json({ error: 'Completá servicio, fecha, hora y nombre' })
  const libres = await horasLibres(fecha, s.duracion_min, { paraPanel: true })
  if (!libres.includes(hora)) return res.status(409).json({ error: 'Ese horario no está libre' })

  const codigo = await crearCodigo()
  await pool.query(
    `INSERT INTO turnos (codigo, cliente_nombre, cliente_telefono, cliente_instagram, canal, origen,
       servicio_id, servicio_nombre, duracion_min, precio_lista, descuento_pct, precio_final, fecha, hora, notas)
     VALUES (?, ?, ?, ?, ?, 'panel', ?, ?, ?, ?, 0, ?, ?, ?, ?)`,
    [codigo, nombre.trim(), (telefono || '').trim(), (instagram || '').replace('@', '').trim() || null,
      canal === 'instagram' ? 'instagram' : 'whatsapp', s.id, s.nombre, s.duracion_min, s.precio, s.precio, fecha, hora, notas || null]
  )
  res.status(201).json({ codigo })
})

// Reprogramar: mueve el turno a otra fecha/hora libre
router.put('/:id/reprogramar', async (req, res) => {
  const { fecha, hora } = req.body
  const [[turno]] = await pool.query('SELECT * FROM turnos WHERE id = ?', [req.params.id])
  if (!turno) return res.status(404).json({ error: 'Turno no encontrado' })
  if (!esFecha(fecha) || !esHora(hora)) return res.status(400).json({ error: 'Fecha u hora inválida' })
  const libres = await horasLibres(fecha, turno.duracion_min, { excluirId: turno.id, paraPanel: true })
  if (!libres.includes(hora)) return res.status(409).json({ error: 'Ese horario choca con otro turno' })
  await pool.query(
    `UPDATE turnos SET fecha = ?, hora = ?, estado = 'confirmado', recordatorio_enviado = 0,
       reprogramaciones = reprogramaciones + 1 WHERE id = ?`,
    [fecha, hora, turno.id]
  )
  res.json({ ok: true })
})

// Cambiar estado, marcar recordatorio enviado o guardar notas
router.patch('/:id', async (req, res) => {
  const { estado, recordatorio_enviado, notas } = req.body
  if (estado !== undefined) {
    if (!ESTADOS.includes(estado)) return res.status(400).json({ error: 'Estado inválido' })
    await pool.query('UPDATE turnos SET estado = ? WHERE id = ?', [estado, req.params.id])
  }
  if (recordatorio_enviado !== undefined) {
    await pool.query('UPDATE turnos SET recordatorio_enviado = ? WHERE id = ?', [recordatorio_enviado ? 1 : 0, req.params.id])
  }
  if (notas !== undefined) {
    await pool.query('UPDATE turnos SET notas = ? WHERE id = ?', [notas || null, req.params.id])
  }
  res.json({ ok: true })
})

export default router
