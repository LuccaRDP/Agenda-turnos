// Punto de entrada del servidor.
import express from 'express'
import cors from 'cors'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import 'dotenv/config'

import publico from './rutas/publico.js'
import servicios from './rutas/servicios.js'
import turnos from './rutas/turnos.js'
import configuracion from './rutas/configuracion.js'
import estadisticas from './rutas/estadisticas.js'
import { claveCorrecta, tokenValido, soloPanel } from './logica/auth.js'

const app = express()
const PUERTO = Number(process.env.PUERTO || 3005)

app.use(cors())
app.use(express.json())

// 1) Rutas públicas (página de reservas del cliente)
app.use('/api/publico', publico)

// 2) Login del panel
app.post('/api/auth/login', (req, res) => {
  if (!claveCorrecta(req.body.clave)) return res.status(401).json({ error: 'Clave incorrecta' })
  res.json({ token: tokenValido })
})

// 3) Rutas del panel (todas piden token)
app.use('/api/panel', soloPanel)
app.use('/api/panel/servicios', servicios)
app.use('/api/panel/turnos', turnos)
app.use('/api/panel/config', configuracion)
app.use('/api/panel/estadisticas', estadisticas)

// 4) La pantalla ya construida (cliente/dist). Así todo anda en un solo puerto.
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const carpetaPantalla = path.join(__dirname, '..', 'cliente', 'dist')
if (fs.existsSync(carpetaPantalla)) {
  app.use(express.static(carpetaPantalla))
  app.get('/{*resto}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next()
    res.sendFile(path.join(carpetaPantalla, 'index.html'))
  })
}

// Si algo falla en una ruta, respondemos con un mensaje claro en vez de colgarnos
app.use((err, req, res, next) => {
  console.error(err)
  const sinBase = err.code === 'ECONNREFUSED' || err.code === 'ER_BAD_DB_ERROR'
  res.status(500).json({ error: sinBase ? 'No hay conexión con la base de datos (¿está abierto MySQL?)' : 'Error del servidor' })
})

app.listen(PUERTO, () => {
  console.log(`\n  Peluquería lista en http://localhost:${PUERTO}`)
  console.log(`  Panel:    http://localhost:${PUERTO}/panel`)
  console.log(`  Reservas: http://localhost:${PUERTO}/reservar\n`)
})
