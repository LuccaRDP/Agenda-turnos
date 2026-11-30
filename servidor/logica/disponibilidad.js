// Calcula qué horarios están libres para sacar un turno.
// Lo usan la página de reservas (cliente) y la reprogramación (panel).
import { pool } from '../db.js'
import { hoy, sumarDias, diaSemana, aMinutos, aHora, minutosAhora, diasDelMes } from './fechas.js'

// Trae todo lo que hace falta para calcular: configuración, horarios y feriados
async function datosBase() {
  const [[config]] = await pool.query('SELECT intervalo_min, anticipacion_dias FROM configuracion WHERE id = 1')
  const [horarios] = await pool.query('SELECT * FROM horarios')
  const [feriados] = await pool.query('SELECT fecha FROM feriados')
  return {
    config,
    horarios: Object.fromEntries(horarios.map((h) => [h.dia_semana, h])),
    feriados: new Set(feriados.map((f) => f.fecha)),
  }
}

// Turnos que ocupan lugar (confirmados o ya hechos) entre dos fechas
async function turnosOcupados(desde, hasta, excluirId) {
  const [filas] = await pool.query(
    `SELECT id, fecha, hora, duracion_min FROM turnos
     WHERE fecha BETWEEN ? AND ? AND estado IN ('confirmado','completado') AND id <> ?`,
    [desde, hasta, excluirId || 0]
  )
  return filas
}

// Rangos de trabajo de un día: [[540, 780], [960, 1200]] (en minutos)
function rangosDelDia(horario) {
  if (!horario || !horario.activo) return []
  const rangos = [[aMinutos(horario.desde), aMinutos(horario.hasta)]]
  if (horario.desde2 && horario.hasta2) rangos.push([aMinutos(horario.desde2), aMinutos(horario.hasta2)])
  return rangos
}

// El cálculo en sí, para un día ya con los datos cargados
function calcularHoras(fecha, duracion, base, turnosDelDia, { paraPanel = false } = {}) {
  const fechaHoy = hoy()
  if (fecha < fechaHoy) return []
  // El cliente solo puede reservar hasta X días adelante; el panel no tiene límite
  if (!paraPanel && fecha > sumarDias(fechaHoy, base.config.anticipacion_dias)) return []
  if (base.feriados.has(fecha)) return []

  const paso = base.config.intervalo_min
  const ocupados = turnosDelDia.map((t) => {
    const inicio = aMinutos(t.hora)
    return [inicio, inicio + t.duracion_min]
  })
  const ahora = fecha === fechaHoy ? minutosAhora() : -1

  const libres = []
  for (const [abre, cierra] of rangosDelDia(base.horarios[diaSemana(fecha)])) {
    for (let inicio = abre; inicio + duracion <= cierra; inicio += paso) {
      const fin = inicio + duracion
      const pisa = ocupados.some(([oInicio, oFin]) => inicio < oFin && oInicio < fin)
      if (!pisa && inicio > ahora) libres.push(aHora(inicio))
    }
  }
  return libres
}

// Horas libres de una fecha
export async function horasLibres(fecha, duracion, { excluirId, paraPanel } = {}) {
  const base = await datosBase()
  const turnos = await turnosOcupados(fecha, fecha, excluirId)
  return calcularHoras(fecha, duracion, base, turnos, { paraPanel })
}

// Días de un mes que tienen al menos un horario libre
export async function diasConLugar(mes, duracion) {
  const base = await datosBase()
  const dias = diasDelMes(mes)
  const turnos = await turnosOcupados(dias[0], dias.at(-1))
  return dias.filter((dia) => {
    const delDia = turnos.filter((t) => t.fecha === dia)
    return calcularHoras(dia, duracion, base, delDia).length > 0
  })
}

// Busca la mejor promoción activa para un servicio en una fecha
export async function mejorPromocion(servicioId, fecha) {
  const [promos] = await pool.query(
    `SELECT * FROM promociones
     WHERE activa = 1 AND (servicio_id IS NULL OR servicio_id = ?)
       AND (desde IS NULL OR desde <= ?) AND (hasta IS NULL OR hasta >= ?)`,
    [servicioId, fecha, fecha]
  )
  const dia = String(diaSemana(fecha))
  const validas = promos.filter((p) => !p.dias_semana || p.dias_semana.split(',').includes(dia))
  validas.sort((a, b) => b.descuento_pct - a.descuento_pct)
  return validas[0] || null
}
