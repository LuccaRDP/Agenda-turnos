// Genera el ID único de cada turno, por ejemplo "T-7F3K2A".
// Usamos letras y números que no se confunden entre sí (sin 0/O, 1/I/L).
import crypto from 'node:crypto'
import { pool } from '../db.js'

const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

export async function crearCodigo() {
  while (true) {
    const bytes = crypto.randomBytes(6)
    const codigo = 'T-' + Array.from(bytes, (b) => LETRAS[b % LETRAS.length]).join('')
    const [filas] = await pool.query('SELECT id FROM turnos WHERE codigo = ?', [codigo])
    if (filas.length === 0) return codigo
  }
}
