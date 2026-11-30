// Ayudas para mostrar fechas, horas y plata. Trabajamos las fechas como texto "AAAA-MM-DD".

const dos = (n) => String(n).padStart(2, '0')

export const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
export const DIAS_CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

const aFecha = (texto) => {
  const [a, m, d] = texto.split('-').map(Number)
  return new Date(a, m - 1, d || 1)
}
const aTexto = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`

export const hoy = () => aTexto(new Date())
export const mesActual = () => hoy().slice(0, 7)
export const sumarDias = (fecha, n) => { const d = aFecha(fecha); d.setDate(d.getDate() + n); return aTexto(d) }
export const sumarMeses = (mes, n) => { const d = aFecha(mes + '-01'); d.setMonth(d.getMonth() + n); return aTexto(d).slice(0, 7) }
export const diaSemana = (fecha) => aFecha(fecha).getDay()

// "2026-11-25" -> "Miércoles 25 de noviembre"
export function fechaLarga(fecha) {
  const d = aFecha(fecha)
  return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`
}
// "2026-11-25" -> "25/11"
export const fechaCorta = (fecha) => `${fecha.slice(8, 10)}/${fecha.slice(5, 7)}`

// "2026-11" -> "Noviembre 2026"
export function nombreMes(mes, conAño = true) {
  const [a, m] = mes.split('-').map(Number)
  const nombre = MESES[m - 1][0].toUpperCase() + MESES[m - 1].slice(1)
  return conAño ? `${nombre} ${a}` : nombre
}
// "2026-11" -> "Nov"
export const mesCorto = (mes) => nombreMes(mes, false).slice(0, 3)

// Hora de fin de un turno: ("09:30", 45) -> "10:15"
export function horaFin(hora, duracion) {
  const [h, m] = hora.split(':').map(Number)
  const total = h * 60 + m + duracion
  return `${dos(Math.floor(total / 60))}:${dos(total % 60)}`
}

// Grilla del calendario: semanas que empiezan el lunes, con null en los huecos
export function grillaDelMes(mes) {
  const primero = aFecha(mes + '-01')
  const cantidad = new Date(primero.getFullYear(), primero.getMonth() + 1, 0).getDate()
  const huecos = (primero.getDay() + 6) % 7
  const celdas = Array(huecos).fill(null)
  for (let i = 1; i <= cantidad; i++) celdas.push(`${mes}-${dos(i)}`)
  while (celdas.length % 7) celdas.push(null)
  return celdas
}

// 12500 -> "$ 12.500"
export const plata = (n) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n || 0)

// Diferencia en % entre dos valores (null si no hay con qué comparar)
export const variacion = (actual, anterior) => (anterior ? Math.round(((actual - anterior) / anterior) * 100) : null)
