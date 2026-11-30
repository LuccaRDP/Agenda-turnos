// Pantalla principal: lo que pasa hoy, la plata del mes y turnos que quedaron sin cerrar.
import { useEffect, useState } from 'react'
import { CalendarCheck, Wallet, Scissors, CalendarClock, Plus, Link2, Check, UserX, AlertTriangle, Copy } from 'lucide-react'
import Encabezado from '../../components/Encabezado'
import TarjetaDato from '../../components/TarjetaDato'
import TarjetaTurno from '../../components/TarjetaTurno'
import NuevoTurnoModal from '../../components/NuevoTurnoModal'
import { api } from '../../api'
import { useTurnos } from '../../stores/useTurnos'
import { useConfig } from '../../stores/useConfig'
import { avisar } from '../../stores/useAvisos'
import { fechaLarga, fechaCorta, plata, variacion, nombreMes } from '../../utils/fechas'
import { linkReservas } from '../../utils/mensajes'

export default function Inicio() {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [nuevo, setNuevo] = useState(false)
  const { cambios, cambiarEstado } = useTurnos()
  const general = useConfig((s) => s.general)

  useEffect(() => {
    setCargando(true)
    api('/panel/estadisticas/resumen')
      .then((d) => { setDatos(d); setError('') })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }, [cambios])

  if (error) return <p className="tarjeta p-6 text-red-600">{error}</p>
  if (!datos) return <p className="text-slate-400">{cargando ? 'Cargando…' : ''}</p>

  const activosHoy = datos.turnosHoy.filter((t) => t.estado === 'confirmado')
  const sinRecordatorio = activosHoy.filter((t) => !t.recordatorio_enviado).length
  const respuestaRapida = `¡Hola! Gracias por escribirnos 💈 Sacá tu turno en ${general?.nombre || 'la peluquería'} acá, elegís el servicio, el día y la hora que te queden cómodos: ${linkReservas()}`

  function copiar(texto, mensaje) {
    navigator.clipboard?.writeText(texto)
    avisar(mensaje)
  }

  return (
    <>
      <Encabezado titulo="¡Buen día! 👋" subtitulo={fechaLarga(datos.hoy)}>
        <button className="boton-suave" onClick={() => copiar(linkReservas(), 'Link de reservas copiado')}><Link2 size={16} /> Copiar link de reservas</button>
        <button className="boton-principal" onClick={() => setNuevo(true)}><Plus size={16} /> Cargar turno</button>
      </Encabezado>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TarjetaDato destacada titulo="Turnos de hoy" icono={CalendarCheck} valor={activosHoy.length}
          detalle={sinRecordatorio ? `${sinRecordatorio} sin recordatorio` : 'Recordatorios al día'} />
        <TarjetaDato titulo={`Ganancia de ${nombreMes(datos.hoy.slice(0, 7), false).toLowerCase()}`} icono={Wallet}
          valor={plata(datos.mes.ingresos)} cambio={variacion(datos.mes.ingresos, datos.mesAnteriorAlDia.ingresos)} detalle="vs. mes pasado a esta altura" />
        <TarjetaDato titulo="Cortes del mes" icono={Scissors} valor={datos.mes.cortes}
          cambio={variacion(datos.mes.cortes, datos.mesAnteriorAlDia.cortes)} detalle={`Ticket prom. ${plata(datos.mes.ticketPromedio)}`} />
        <TarjetaDato titulo="Próximos turnos" icono={CalendarClock} valor={datos.proximos} detalle={`${plata(datos.mes.porCobrar)} por cobrar este mes`} />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <section className="xl:col-span-2">
          <h2 className="mb-3 text-lg font-bold text-slate-900">Agenda de hoy</h2>
          {datos.turnosHoy.length === 0 ? (
            <div className="tarjeta p-8 text-center text-slate-500">No hay turnos para hoy.</div>
          ) : (
            <div className="space-y-3">
              {datos.turnosHoy.map((t) => <TarjetaTurno key={t.id} turno={t} />)}
            </div>
          )}
        </section>

        <aside className="space-y-6">
          {datos.sinCerrar.length > 0 && (
            <div className="tarjeta border-amber-200 p-5">
              <div className="flex items-center gap-2 text-amber-700">
                <AlertTriangle size={18} />
                <h3 className="font-bold">Turnos sin cerrar</h3>
              </div>
              <p className="mt-1 text-xs text-slate-500">Ya pasaron. Marcalos para que cuenten en las ganancias.</p>
              <ul className="mt-3 divide-y divide-slate-100">
                {datos.sinCerrar.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">{t.cliente_nombre}</p>
                      <p className="numeros text-xs text-slate-500">{fechaCorta(t.fecha)} · {t.hora} · {t.servicio_nombre}</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button title="Hecho" onClick={() => cambiarEstado(t.id, 'completado')} className="grid size-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"><Check size={16} /></button>
                      <button title="No vino" onClick={() => cambiarEstado(t.id, 'ausente')} className="grid size-8 place-items-center rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100"><UserX size={16} /></button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="tarjeta p-5">
            <h3 className="font-bold text-slate-900">Respuesta rápida</h3>
            <p className="mt-1 text-xs text-slate-500">Guardala en WhatsApp Business o Instagram y mandala cuando te pidan turno.</p>
            <p className="mt-3 rounded-xl bg-marca-50 p-3 text-sm text-marca-900">{respuestaRapida}</p>
            <button className="boton-suave mt-3 w-full" onClick={() => copiar(respuestaRapida, 'Respuesta rápida copiada')}><Copy size={16} /> Copiar mensaje</button>
          </div>
        </aside>
      </div>

      {nuevo && <NuevoTurnoModal onCerrar={() => setNuevo(false)} />}
    </>
  )
}
