// Ayudas para trabajar con fechas y horas como texto ("2026-11-25", "09:30").

const dos = (n) => String(n).padStart(2, '0')

// Fecha de hoy en la hora local de la computadora, formato AAAA-MM-DD
export function hoy() {
  const d = new Date()
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
}

export function sumarDias(fecha, dias) {
  const [a, m, d] = fecha.split('-').map(Number)
  const nueva = new Date(a, m - 1, d + dias)
  return `${nueva.getFullYear()}-${dos(nueva.getMonth() + 1)}-${dos(nueva.getDate())}`
}

// 0 = domingo, 1 = lunes ... 6 = sábado
export function diaSemana(fecha) {
  const [a, m, d] = fecha.split('-').map(Number)
  return new Date(a, m - 1, d).getDay()
}

// "09:30" -> 570 minutos
export function aMinutos(hora) {
  const [h, m] = hora.split(':').map(Number)
  return h * 60 + m
}

// 570 -> "09:30"
export function aHora(minutos) {
  return `${dos(Math.floor(minutos / 60))}:${dos(minutos % 60)}`
}

export function minutosAhora() {
  const d = new Date()
  return d.getHours() * 60 + d.getMinutes()
}

// Días del mes "2026-11" -> ["2026-11-01", ..., "2026-11-30"]
export function diasDelMes(mes) {
  const [a, m] = mes.split('-').map(Number)
  const cantidad = new Date(a, m, 0).getDate()
  return Array.from({ length: cantidad }, (_, i) => `${mes}-${dos(i + 1)}`)
}

export function mesAnterior(mes) {
  const [a, m] = mes.split('-').map(Number)
  const d = new Date(a, m - 2, 1)
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}`
}

export const esFecha = (t) => /^\d{4}-\d{2}-\d{2}$/.test(t || '')
export const esHora = (t) => /^\d{2}:\d{2}$/.test(t || '')
export const esMes = (t) => /^\d{4}-\d{2}$/.test(t || '')
