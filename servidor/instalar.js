// Crea la base de datos, las tablas y carga datos de ejemplo para mostrar el modelo.
//   npm run instalar        -> crea lo que falta (no borra nada)
//   npm run reiniciar-demo  -> BORRA todo y vuelve a cargar los datos de ejemplo
import mysql from 'mysql2/promise'
import crypto from 'node:crypto'
import 'dotenv/config'
import { hoy, sumarDias, diaSemana, aMinutos, aHora } from './logica/fechas.js'

const NOMBRE_BASE = process.env.DB_NAME || 'peluqueria'
const reiniciar = process.argv.includes('--reiniciar')

const conexion = await mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  dateStrings: true,
})

if (reiniciar) {
  await conexion.query(`DROP DATABASE IF EXISTS \`${NOMBRE_BASE}\``)
  console.log('Base anterior borrada.')
}
await conexion.query(`CREATE DATABASE IF NOT EXISTS \`${NOMBRE_BASE}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
await conexion.query(`USE \`${NOMBRE_BASE}\``)

// ---------- TABLAS ----------
await conexion.query(`
CREATE TABLE IF NOT EXISTS configuracion (
  id INT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  slogan VARCHAR(150),
  direccion VARCHAR(150),
  whatsapp VARCHAR(30),
  instagram VARCHAR(60),
  intervalo_min INT NOT NULL DEFAULT 30,          -- cada cuántos minutos arranca un turno
  anticipacion_dias INT NOT NULL DEFAULT 30,      -- hasta cuántos días adelante puede reservar el cliente
  mensaje_recordatorio TEXT
)`)

await conexion.query(`
CREATE TABLE IF NOT EXISTS horarios (
  dia_semana TINYINT PRIMARY KEY,                 -- 0 domingo ... 6 sábado
  activo TINYINT NOT NULL DEFAULT 1,
  desde CHAR(5) NOT NULL DEFAULT '09:00',
  hasta CHAR(5) NOT NULL DEFAULT '13:00',
  desde2 CHAR(5) NULL,                            -- segundo horario (tarde), opcional
  hasta2 CHAR(5) NULL
)`)

await conexion.query(`
CREATE TABLE IF NOT EXISTS feriados (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fecha DATE NOT NULL UNIQUE,
  motivo VARCHAR(100)
)`)

await conexion.query(`
CREATE TABLE IF NOT EXISTS servicios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  descripcion VARCHAR(255),
  precio DECIMAL(10,2) NOT NULL,
  duracion_min INT NOT NULL DEFAULT 30,
  activo TINYINT NOT NULL DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)`)

await conexion.query(`
CREATE TABLE IF NOT EXISTS promociones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(100) NOT NULL,
  descripcion VARCHAR(255),
  descuento_pct INT NOT NULL,
  servicio_id INT NULL,                           -- NULL = vale para todos los servicios
  dias_semana VARCHAR(20) NULL,                   -- "2,3" = martes y miércoles; NULL = todos los días
  desde DATE NULL,
  hasta DATE NULL,
  activa TINYINT NOT NULL DEFAULT 1,
  FOREIGN KEY (servicio_id) REFERENCES servicios(id) ON DELETE SET NULL
)`)

await conexion.query(`
CREATE TABLE IF NOT EXISTS turnos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(10) NOT NULL UNIQUE,             -- ID único que ve el cliente, ej: T-7F3K2A
  cliente_nombre VARCHAR(100) NOT NULL,
  cliente_telefono VARCHAR(30),
  cliente_instagram VARCHAR(60),
  canal ENUM('whatsapp','instagram') NOT NULL,    -- por dónde se comunicó
  origen ENUM('web','panel') NOT NULL DEFAULT 'web',
  servicio_id INT,
  servicio_nombre VARCHAR(100) NOT NULL,          -- se guarda el nombre y precio del momento
  duracion_min INT NOT NULL,
  precio_lista DECIMAL(10,2) NOT NULL,
  descuento_pct INT NOT NULL DEFAULT 0,
  precio_final DECIMAL(10,2) NOT NULL,
  fecha DATE NOT NULL,
  hora CHAR(5) NOT NULL,
  estado ENUM('confirmado','completado','cancelado','ausente') NOT NULL DEFAULT 'confirmado',
  recordatorio_enviado TINYINT NOT NULL DEFAULT 0,
  reprogramaciones INT NOT NULL DEFAULT 0,
  notas VARCHAR(255),
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (fecha),
  FOREIGN KEY (servicio_id) REFERENCES servicios(id) ON DELETE SET NULL
)`)

console.log('Tablas listas.')

// ---------- DATOS DE EJEMPLO (solo si la base está vacía) ----------
const [[{ hay }]] = await conexion.query('SELECT COUNT(*) AS hay FROM configuracion')
if (hay > 0) {
  console.log('La base ya tenía datos: no se cargó nada nuevo.')
  console.log('Si querés empezar de cero con los datos de ejemplo: npm run reiniciar-demo')
  await conexion.end()
  process.exit(0)
}

await conexion.query(
  `INSERT INTO configuracion (id, nombre, slogan, direccion, whatsapp, instagram, intervalo_min, anticipacion_dias, mensaje_recordatorio)
   VALUES (1, 'Volt Barber Studio', 'Cortes con precisión', 'Av. Aconquija 1234, Yerba Buena', '5493815000000', 'voltbarber', 30, 30, ?)`,
  ['¡Hola {nombre}! 💈 Te recordamos tu turno de HOY a las {hora} en {peluqueria} para {servicio}. Tu código es {codigo}. Si no podés venir, avisanos así reprogramamos. ¡Te esperamos!']
)

// Lunes a viernes 9-13 y 16-20:30, sábado 9-14, domingo cerrado
const horarios = [
  [0, 0, '09:00', '13:00', null, null],
  [1, 1, '09:00', '13:00', '16:00', '20:30'],
  [2, 1, '09:00', '13:00', '16:00', '20:30'],
  [3, 1, '09:00', '13:00', '16:00', '20:30'],
  [4, 1, '09:00', '13:00', '16:00', '20:30'],
  [5, 1, '09:00', '13:00', '16:00', '20:30'],
  [6, 1, '09:00', '14:00', null, null],
]
await conexion.query('INSERT INTO horarios (dia_semana, activo, desde, hasta, desde2, hasta2) VALUES ?', [horarios])

const servicios = [
  ['Corte de cabello', 'Corte clásico o moderno, con lavado', 9000, 30],
  ['Corte y barba', 'Corte de cabello + perfilado de barba', 12500, 45],
  ['Barba', 'Perfilado y arreglo de barba con toalla caliente', 5500, 30],
  ['Corte niño', 'Hasta 12 años', 7000, 30],
  ['Teñido de cabello', 'Color completo o reflejos', 20000, 90],
  ['Teñido completo cabello y barba', 'Color de cabello y barba', 27000, 120],
]
await conexion.query('INSERT INTO servicios (nombre, descripcion, precio, duracion_min) VALUES ?', [servicios])
const [listaServicios] = await conexion.query('SELECT * FROM servicios')

await conexion.query(
  `INSERT INTO promociones (titulo, descripcion, descuento_pct, servicio_id, dias_semana, activa) VALUES
   ('Martes de corte', '15% off en corte de cabello todos los martes', 15, 1, '2', 1),
   ('Combo mitad de semana', '10% off en corte y barba los miércoles', 10, 2, '3', 1)`
)

const fechaHoy = hoy()
const año = Number(fechaHoy.slice(0, 4))
const feriados = [
  [`${año}-12-08`, 'Inmaculada Concepción'],
  [`${año}-12-25`, 'Navidad'],
  [`${año + 1}-01-01`, 'Año Nuevo'],
].filter(([f]) => f >= fechaHoy)
if (feriados.length) await conexion.query('INSERT INTO feriados (fecha, motivo) VALUES ?', [feriados])
const diasFeriado = new Set(feriados.map(([f]) => f))

// Turnos de ejemplo: 6 meses para atrás y 2 semanas para adelante
const nombres = ['Juan Pérez', 'Martín Gómez', 'Lucas Fernández', 'Mateo Díaz', 'Santiago López', 'Tomás Romero',
  'Nicolás Sosa', 'Facundo Ruiz', 'Agustín Torres', 'Franco Álvarez', 'Benjamín Acosta', 'Joaquín Medina',
  'Thiago Herrera', 'Valentín Castro', 'Ignacio Rojas', 'Emiliano Vega', 'Bruno Molina', 'Gonzalo Ortiz']
// Cada cliente de ejemplo tiene siempre el mismo teléfono
const telefonos = Object.fromEntries(nombres.map((n, i) => [n, `381${4100000 + i * 271357}`]))
const azar = (lista) => lista[Math.floor(Math.random() * lista.length)]
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const codigos = new Set()
function codigo() {
  let c
  do c = 'T-' + Array.from(crypto.randomBytes(6), (b) => LETRAS[b % LETRAS.length]).join('')
  while (codigos.has(c))
  codigos.add(c)
  return c
}
// Los servicios más baratos salen más seguido
const pesos = [34, 30, 14, 10, 8, 4]
function servicioAlAzar() {
  let r = Math.random() * 100
  for (let i = 0; i < pesos.length; i++) { r -= pesos[i]; if (r <= 0) return listaServicios[i] }
  return listaServicios[0]
}

const turnos = []
// Desde el día 1 de hace 6 meses, para que el gráfico muestre meses completos
const haceSeis = new Date(Number(fechaHoy.slice(0, 4)), Number(fechaHoy.slice(5, 7)) - 7, 1)
const inicio = `${haceSeis.getFullYear()}-${String(haceSeis.getMonth() + 1).padStart(2, '0')}-01`
const fin = sumarDias(fechaHoy, 14)
for (let fecha = inicio; fecha <= fin; fecha = sumarDias(fecha, 1)) {
  const h = horarios[diaSemana(fecha)]
  if (!h[1] || diasFeriado.has(fecha)) continue

  const diasDesdeHoy = Math.round((new Date(fecha) - new Date(fechaHoy)) / 86400000)
  const esPasado = fecha < fechaHoy
  // Probabilidad de que un horario esté ocupado
  const ocupacion = esPasado ? 0.55 : Math.max(0.1, 0.5 - diasDesdeHoy * 0.035)
  // Los precios de meses viejos eran más bajos (inflación)
  const factorPrecio = esPasado ? 1 - Math.min(0.3, (-diasDesdeHoy / 200) * 0.3) : 1

  const rangos = [[h[2], h[3]], [h[4], h[5]]].filter(([a]) => a)
  for (const [desde, hasta] of rangos) {
    let minuto = aMinutos(desde)
    while (minuto < aMinutos(hasta)) {
      const s = servicioAlAzar()
      if (Math.random() < ocupacion && minuto + s.duracion_min <= aMinutos(hasta)) {
        const lista = Math.round((s.precio * factorPrecio) / 100) * 100
        const desc = diaSemana(fecha) === 2 && s.id === listaServicios[0].id ? 15 : 0
        let estado = 'confirmado'
        if (esPasado) {
          const r = Math.random()
          estado = r < 0.88 ? 'completado' : r < 0.94 ? 'cancelado' : 'ausente'
        }
        const canal = Math.random() < 0.65 ? 'whatsapp' : 'instagram'
        const nombre = azar(nombres)
        turnos.push([
          codigo(), nombre, telefonos[nombre],
          canal === 'instagram' ? nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(' ', '.') : null,
          canal, Math.random() < 0.85 ? 'web' : 'panel', s.id, s.nombre, s.duracion_min, lista, desc,
          Math.round(lista * (1 - desc / 100)), fecha, aHora(minuto), estado, esPasado ? 1 : 0,
        ])
        minuto += s.duracion_min
      } else {
        minuto += 30
      }
    }
  }
}
// Dejamos 2 turnos de ayer sin cerrar, para mostrar la alerta "turnos sin cerrar"
const deAyer = turnos.filter((t) => t[12] < fechaHoy).slice(-2)
deAyer.forEach((t) => { t[14] = 'confirmado'; t[15] = 0 })

await conexion.query(
  `INSERT INTO turnos (codigo, cliente_nombre, cliente_telefono, cliente_instagram, canal, origen, servicio_id,
     servicio_nombre, duracion_min, precio_lista, descuento_pct, precio_final, fecha, hora, estado, recordatorio_enviado)
   VALUES ?`,
  [turnos]
)
console.log(`Datos de ejemplo cargados: ${turnos.length} turnos.`)
console.log('\nListo. Ahora: npm run dev (o abrí iniciar-peluqueria.bat)')
await conexion.end()
