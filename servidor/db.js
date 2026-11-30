// Conexión a MySQL. Todas las rutas usan este "pool" para hacer consultas.
import mysql from 'mysql2/promise'
import 'dotenv/config'

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'peluqueria',
  // Las fechas vuelven como texto ("2026-11-25") y no como objeto Date:
  // así evitamos problemas de zona horaria.
  dateStrings: true,
  decimalNumbers: true,
  waitForConnections: true,
  connectionLimit: 10,
})
