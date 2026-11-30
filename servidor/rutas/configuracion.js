// Configuración: datos del local, horarios, feriados y promociones. Solo el panel.
import { Router } from 'express'
import { pool } from '../db.js'
import { esFecha, esHora } from '../logica/fechas.js'

const router = Router()

router.get('/', async (req, res) => {
  const [[general]] = await pool.query('SELECT * FROM configuracion WHERE id = 1')
  const [horarios] = await pool.query('SELECT * FROM horarios ORDER BY dia_semana')
  const [feriados] = await pool.query('SELECT * FROM feriados ORDER BY fecha')
  const [promociones] = await pool.query(
    `SELECT p.*, s.nombre AS servicio_nombre FROM promociones p
     LEFT JOIN servicios s ON s.id = p.servicio_id ORDER BY p.activa DESC, p.id DESC`
  )
  res.json({ general, horarios, feriados, promociones })
})

// Datos generales del local
router.put('/general', async (req, res) => {
  const { nombre, slogan, direccion, whatsapp, instagram, intervalo_min, anticipacion_dias, mensaje_recordatorio } = req.body
  if (!nombre?.trim()) return res.status(400).json({ error: 'El local necesita un nombre' })
  await pool.query(
    `UPDATE configuracion SET nombre = ?, slogan = ?, direccion = ?, whatsapp = ?, instagram = ?,
       intervalo_min = ?, anticipacion_dias = ?, mensaje_recordatorio = ? WHERE id = 1`,
    [nombre.trim(), slogan || null, direccion || null, whatsapp || null, (instagram || '').replace('@', '') || null,
      Math.max(5, Number(intervalo_min) || 30), Math.max(1, Number(anticipacion_dias) || 30), mensaje_recordatorio || null]
  )
  res.json({ ok: true })
})

// Horarios de los 7 días. Cada día puede tener un turno mañana y uno tarde.
router.put('/horarios', async (req, res) => {
  const dias = req.body
  if (!Array.isArray(dias) || dias.length !== 7) return res.status(400).json({ error: 'Faltan días' })
  for (const d of dias) {
    if (d.activo && (!esHora(d.desde) || !esHora(d.hasta) || d.desde >= d.hasta)) {
      return res.status(400).json({ error: 'Revisá los horarios: la hora de inicio tiene que ser antes que la de cierre' })
    }
    const tieneSegundo = esHora(d.desde2) && esHora(d.hasta2)
    if (tieneSegundo && (d.desde2 >= d.hasta2 || d.desde2 < d.hasta)) {
      return res.status(400).json({ error: 'El segundo horario tiene que empezar después del primero' })
    }
    await pool.query(
      'UPDATE horarios SET activo = ?, desde = ?, hasta = ?, desde2 = ?, hasta2 = ? WHERE dia_semana = ?',
      [d.activo ? 1 : 0, d.desde, d.hasta, tieneSegundo ? d.desde2 : null, tieneSegundo ? d.hasta2 : null, d.dia_semana]
    )
  }
  res.json({ ok: true })
})

router.post('/feriados', async (req, res) => {
  const { fecha, motivo } = req.body
  if (!esFecha(fecha)) return res.status(400).json({ error: 'Fecha inválida' })
  const [[{ turnos }]] = await pool.query(
    "SELECT COUNT(*) AS turnos FROM turnos WHERE fecha = ? AND estado = 'confirmado'", [fecha]
  )
  await pool.query('INSERT IGNORE INTO feriados (fecha, motivo) VALUES (?, ?)', [fecha, motivo || 'Cerrado'])
  // Avisamos si ese día ya había turnos, para que el dueño los reprograme
  res.status(201).json({ ok: true, turnosAfectados: turnos })
})

router.delete('/feriados/:id', async (req, res) => {
  await pool.query('DELETE FROM feriados WHERE id = ?', [req.params.id])
  res.json({ ok: true })
})

function datosPromo(b) {
  return [
    (b.titulo || '').trim(), b.descripcion || null, Number(b.descuento_pct) || 0,
    b.servicio_id || null, b.dias_semana || null, b.desde || null, b.hasta || null, b.activa ? 1 : 0,
  ]
}

function validarPromo(b) {
  if (!b.titulo?.trim()) return 'La promoción necesita un título'
  const pct = Number(b.descuento_pct)
  if (!(pct > 0 && pct <= 100)) return 'El descuento tiene que ser entre 1 y 100 %'
  return null
}

router.post('/promociones', async (req, res) => {
  const error = validarPromo(req.body)
  if (error) return res.status(400).json({ error })
  await pool.query(
    `INSERT INTO promociones (titulo, descripcion, descuento_pct, servicio_id, dias_semana, desde, hasta, activa)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    datosPromo(req.body)
  )
  res.status(201).json({ ok: true })
})

router.put('/promociones/:id', async (req, res) => {
  const error = validarPromo(req.body)
  if (error) return res.status(400).json({ error })
  await pool.query(
    `UPDATE promociones SET titulo = ?, descripcion = ?, descuento_pct = ?, servicio_id = ?, dias_semana = ?,
       desde = ?, hasta = ?, activa = ? WHERE id = ?`,
    [...datosPromo(req.body), req.params.id]
  )
  res.json({ ok: true })
})

router.delete('/promociones/:id', async (req, res) => {
  await pool.query('DELETE FROM promociones WHERE id = ?', [req.params.id])
  res.json({ ok: true })
})

export default router
