// Números para las pantallas de Inicio y Ganancias.
// "Ganancia" = suma de turnos COMPLETADOS (los que el peluquero marcó como hechos).
import { Router } from 'express'
import { pool } from '../db.js'
import { hoy, esMes, mesAnterior, diasDelMes } from '../logica/fechas.js'

const router = Router()

// Totales de un mes. Con "hastaDia" corta en ese día (para comparar meses "a la misma altura")
async function totalesDelMes(mes, hastaDia = 31) {
  const dias = diasDelMes(mes).slice(0, hastaDia)
  const [[t]] = await pool.query(
    `SELECT
       COALESCE(SUM(CASE WHEN estado = 'completado' THEN precio_final END), 0) AS ingresos,
       SUM(estado = 'completado') AS cortes,
       SUM(estado = 'cancelado') AS cancelados,
       SUM(estado = 'ausente') AS ausentes,
       COALESCE(SUM(CASE WHEN estado = 'confirmado' THEN precio_final END), 0) AS porCobrar
     FROM turnos WHERE fecha BETWEEN ? AND ?`,
    [dias[0], dias.at(-1)]
  )
  const cortes = Number(t.cortes || 0)
  return {
    ingresos: Number(t.ingresos),
    cortes,
    cancelados: Number(t.cancelados || 0),
    ausentes: Number(t.ausentes || 0),
    porCobrar: Number(t.porCobrar),
    ticketPromedio: cortes ? Math.round(t.ingresos / cortes) : 0,
  }
}

// Últimos N meses para el gráfico de barras
router.get('/meses', async (req, res) => {
  const cantidad = Math.min(24, Number(req.query.cantidad) || 12)
  const meses = [hoy().slice(0, 7)]
  while (meses.length < cantidad) meses.unshift(mesAnterior(meses[0]))
  const resultado = []
  for (const mes of meses) resultado.push({ mes, ...(await totalesDelMes(mes)) })
  res.json(resultado)
})

// Detalle de un mes: por día y por servicio, y comparación con el mes anterior
router.get('/mes', async (req, res) => {
  const { mes } = req.query
  if (!esMes(mes)) return res.status(400).json({ error: 'Mes inválido' })
  const dias = diasDelMes(mes)

  const [porDia] = await pool.query(
    `SELECT fecha, COUNT(*) AS cortes, SUM(precio_final) AS ingresos FROM turnos
     WHERE estado = 'completado' AND fecha BETWEEN ? AND ? GROUP BY fecha`,
    [dias[0], dias.at(-1)]
  )
  const [porServicio] = await pool.query(
    `SELECT servicio_nombre AS servicio, COUNT(*) AS cortes, SUM(precio_final) AS ingresos FROM turnos
     WHERE estado = 'completado' AND fecha BETWEEN ? AND ? GROUP BY servicio_nombre ORDER BY ingresos DESC`,
    [dias[0], dias.at(-1)]
  )
  const mapa = Object.fromEntries(porDia.map((d) => [d.fecha, d]))
  res.json({
    mes,
    totales: await totalesDelMes(mes),
    anterior: { mes: mesAnterior(mes), ...(await totalesDelMes(mesAnterior(mes))) },
    porDia: dias.map((fecha) => ({
      fecha,
      cortes: Number(mapa[fecha]?.cortes || 0),
      ingresos: Number(mapa[fecha]?.ingresos || 0),
    })),
    porServicio: porServicio.map((s) => ({ ...s, cortes: Number(s.cortes), ingresos: Number(s.ingresos) })),
  })
})

// Resumen para la pantalla de Inicio
router.get('/resumen', async (req, res) => {
  const fecha = hoy()
  const mes = fecha.slice(0, 7)
  const [turnosHoy] = await pool.query(
    "SELECT * FROM turnos WHERE fecha = ? AND estado <> 'cancelado' ORDER BY hora", [fecha]
  )
  // Turnos de días pasados que quedaron "confirmados": hay que marcarlos como hechos o ausentes
  const [sinCerrar] = await pool.query(
    "SELECT * FROM turnos WHERE fecha < ? AND estado = 'confirmado' ORDER BY fecha DESC, hora DESC LIMIT 20", [fecha]
  )
  const [[{ proximos }]] = await pool.query(
    "SELECT COUNT(*) AS proximos FROM turnos WHERE fecha > ? AND estado = 'confirmado'", [fecha]
  )
  res.json({
    hoy: fecha,
    turnosHoy,
    sinCerrar,
    proximos: Number(proximos),
    mes: await totalesDelMes(mes),
    mesAnterior: await totalesDelMes(mesAnterior(mes)),
    // El mes pasado hasta el mismo día de hoy: comparación justa a mitad de mes
    mesAnteriorAlDia: await totalesDelMes(mesAnterior(mes), Number(fecha.slice(8, 10))),
  })
})

export default router
