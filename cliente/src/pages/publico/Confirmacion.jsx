// Pantalla que ve el cliente al confirmar: su turno con el código único.
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { CheckCircle2, Copy, MapPin, MessageCircle, Camera, CalendarPlus } from 'lucide-react'
import { api } from '../../api'
import { plata, fechaLarga, horaFin } from '../../utils/fechas'
import { linkWhatsapp, linkInstagram } from '../../utils/mensajes'

export default function Confirmacion() {
  const { codigo } = useParams()
  const [turno, setTurno] = useState(null)
  const [error, setError] = useState('')
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    api(`/publico/turnos/${codigo}`).then(setTurno).catch((e) => setError(e.message))
  }, [codigo])

  if (error) return <div className="grid min-h-screen place-items-center p-6 text-center text-slate-500">{error}</div>
  if (!turno) return <div className="grid min-h-screen place-items-center bg-tinta text-slate-400">Cargando…</div>

  const p = turno.peluqueria
  const avisoLocal = `Hola! Saqué turno para ${turno.servicio_nombre} el ${fechaLarga(turno.fecha).toLowerCase()} a las ${turno.hora}. Mi código es ${turno.codigo}.`

  // Link para agendarlo en Google Calendar
  const inicio = `${turno.fecha.replaceAll('-', '')}T${turno.hora.replace(':', '')}00`
  const fin = `${turno.fecha.replaceAll('-', '')}T${horaFin(turno.hora, turno.duracion_min).replace(':', '')}00`
  const linkCalendario = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${turno.servicio_nombre} - ${p.nombre}`)}&dates=${inicio}/${fin}&location=${encodeURIComponent(p.direccion || '')}&details=${encodeURIComponent(`Código: ${turno.codigo}`)}`

  return (
    <div className="relative min-h-screen overflow-hidden bg-tinta px-4 py-10">
      <div className="pointer-events-none absolute left-1/2 top-0 size-[500px] -translate-x-1/2 rounded-full bg-marca-500/30 blur-[120px]" />
      <div className="relative mx-auto max-w-md">
        <div className="mb-6 text-center text-white">
          <CheckCircle2 size={56} className="mx-auto text-marca-400" />
          <h1 className="mt-3 text-3xl font-extrabold">¡Turno confirmado!</h1>
          <p className="mt-1 text-slate-400">Te esperamos, {turno.cliente_nombre.split(' ')[0]}</p>
        </div>

        {/* Ticket */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-2xl">
          <div className="bg-marca-500 px-6 py-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-widest text-marca-100">Tu código de turno</p>
            <div className="mt-1 flex items-center justify-between">
              <p className="numeros font-mono text-3xl font-extrabold tracking-wider">{turno.codigo}</p>
              <button onClick={() => { navigator.clipboard?.writeText(turno.codigo); setCopiado(true) }} className="flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/25">
                <Copy size={14} /> {copiado ? 'Copiado' : 'Copiar'}
              </button>
            </div>
          </div>
          <div className="space-y-4 p-6">
            <Fila titulo="Servicio" valor={turno.servicio_nombre} />
            <Fila titulo="Día" valor={fechaLarga(turno.fecha)} />
            <Fila titulo="Hora" valor={`${turno.hora} a ${horaFin(turno.hora, turno.duracion_min)} hs`} />
            <Fila titulo="Total" valor={<span className="text-marca-600">{plata(turno.precio_final)}{turno.descuento_pct > 0 && <span className="ml-1 text-xs text-emerald-600">(-{turno.descuento_pct}%)</span>}</span>} />
            <div className="border-t border-dashed border-slate-200 pt-4">
              <p className="font-bold text-slate-900">{p.nombre}</p>
              {p.direccion && <p className="mt-0.5 flex items-center gap-1 text-sm text-slate-500"><MapPin size={14} /> {p.direccion}</p>}
            </div>
            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
              Guardá este código. El día del turno te vamos a mandar un recordatorio. Si necesitás cambiarlo, escribinos con tu código.
            </p>
            <div className="grid gap-2">
              <a href={linkCalendario} target="_blank" rel="noreferrer" className="boton-suave"><CalendarPlus size={16} /> Agendar en mi calendario</a>
              {p.whatsapp && <a href={linkWhatsapp(p.whatsapp, avisoLocal)} target="_blank" rel="noreferrer" className="boton-suave"><MessageCircle size={16} /> Escribir por WhatsApp</a>}
              {p.instagram && <a href={linkInstagram(p.instagram)} target="_blank" rel="noreferrer" className="boton-suave"><Camera size={16} /> Escribir por Instagram</a>}
            </div>
          </div>
        </div>
        <Link to="/reservar" className="mt-6 block text-center text-sm font-semibold text-slate-400 hover:text-white">Sacar otro turno</Link>
      </div>
    </div>
  )
}

function Fila({ titulo, valor }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-sm text-slate-500">{titulo}</span>
      <span className="text-right font-bold text-slate-900">{valor}</span>
    </div>
  )
}
