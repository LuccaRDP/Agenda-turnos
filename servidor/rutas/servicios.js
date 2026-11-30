// Servicios de la peluquería (corte, barba, teñido...). Solo el panel.
import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()

function validar(body) {
  const nombre = (body.nombre || '').trim()
  const precio = Number(body.precio)
  const duracion = Number(body.duracion_min)
  if (!nombre) return 'El servicio necesita un nombre'
  if (!(precio >= 0)) return 'El precio no es válido'
  if (!(duracion >= 5 && duracion <= 600)) return 'La duración tiene que estar entre 5 y 600 minutos'
  return null
}

// Lista con cuántas veces se usó cada servicio
router.get('/', async (req, res) => {
  const [filas] = await pool.query(
    `SELECT s.*, COUNT(t.id) AS usos FROM servicios s
     LEFT JOIN turnos t ON t.servicio_id = s.id
     GROUP BY s.id ORDER BY s.activo DESC, s.nombre`
  )
  res.json(filas)
})

router.post('/', async (req, res) => {
  const error = validar(req.body)
  if (error) return res.status(400).json({ error })
  const { nombre, descripcion, precio, duracion_min } = req.body
  const [r] = await pool.query(
    'INSERT INTO servicios (nombre, descripcion, precio, duracion_min) VALUES (?, ?, ?, ?)',
    [nombre.trim(), descripcion || null, precio, duracion_min]
  )
  res.status(201).json({ id: r.insertId })
})

// Modificar (el precio nuevo NO cambia los turnos ya tomados: cada turno guarda su precio)
router.put('/:id', async (req, res) => {
  const error = validar(req.body)
  if (error) return res.status(400).json({ error })
  const { nombre, descripcion, precio, duracion_min } = req.body
  await pool.query(
    'UPDATE servicios SET nombre = ?, descripcion = ?, precio = ?, duracion_min = ? WHERE id = ?',
    [nombre.trim(), descripcion || null, precio, duracion_min, req.params.id]
  )
  res.json({ ok: true })
})

// Dar de baja / volver a dar de alta
router.patch('/:id/activo', async (req, res) => {
  await pool.query('UPDATE servicios SET activo = ? WHERE id = ?', [req.body.activo ? 1 : 0, req.params.id])
  res.json({ ok: true })
})

// Borrar del todo: solo si nunca se usó (si no, se pierde el historial)
router.delete('/:id', async (req, res) => {
  const [[{ usos }]] = await pool.query('SELECT COUNT(*) AS usos FROM turnos WHERE servicio_id = ?', [req.params.id])
  if (usos > 0) return res.status(409).json({ error: 'Este servicio tiene turnos registrados. Dalo de baja en vez de borrarlo.' })
  await pool.query('DELETE FROM servicios WHERE id = ?', [req.params.id])
  res.json({ ok: true })
})

export default router
