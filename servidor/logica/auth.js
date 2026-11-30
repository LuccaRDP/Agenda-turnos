// Protección del panel: el dueño entra con una clave (ADMIN_CLAVE en el .env).
// Si la clave es correcta le damos un "token" que el navegador manda en cada pedido.
import crypto from 'node:crypto'
import 'dotenv/config'

const CLAVE = process.env.ADMIN_CLAVE || 'peluqueria123'
const SECRETO = process.env.SECRETO || 'cambiar-este-secreto'

// El token es una "firma" de la clave: si alguien cambia la clave, los tokens viejos dejan de servir
export const tokenValido = crypto.createHmac('sha256', SECRETO).update(CLAVE).digest('hex')

export function claveCorrecta(clave) {
  const a = Buffer.from(String(clave || ''))
  const b = Buffer.from(CLAVE)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

// Middleware: si el pedido no trae el token correcto, lo frena
export function soloPanel(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '')
  if (token !== tokenValido) return res.status(401).json({ error: 'Sesión vencida, volvé a ingresar' })
  next()
}
