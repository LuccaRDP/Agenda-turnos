// Calendario del mes: cuántos turnos hay cada día. Al tocar un día se ve su agenda.
import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import Encabezado from '../../components/Encabezado'
import TarjetaTurno from '../../components/TarjetaTurno'
import NuevoTurnoModal from '../../components/NuevoTurnoModal'
import { api } from '../../api'
import { useTurnos } from '../../stores/useTurnos'
import { hoy, mesActual, sumarMeses, nombreMes, grillaDelMes, diaSemana, fechaLarga, DIAS_CORTOS, plata } from '../../utils/fechas'

const ORDEN_DIAS = [1, 2, 3, 4, 5, 6, 0] // la semana arranca el lunes

export default function Calendario() {
  const [mes, setMes] = useState(mesActual())
  const [dia, setDia] = useState(hoy())
  const [resumen, setResumen] = useState({ dias: [], feriados: [], diasLaborales: [] })
  const [turnosDia, setTurnosDia] = useState([])
  const [nuevo, setNuevo] = useState(false)
  const cambios = useTurnos((s) => s.cambios)

  // Resumen del mes (se vuelve a pedir si cambia el mes o algún turno)
  useEffect(() => {
    api(`/panel/turnos/calendario?mes=${mes}`).then(setResumen).catch(() => {})
  }, [mes, cambios])

  // Turnos del día elegido
  useEffect(() => {
    api(`/panel/turnos?desde=${dia}&hasta=${dia}`).then(setTurnosDia).catch(() => {})
  }, [dia, cambios])

  const porFecha = Object.fromEntries(resumen.dias.map((d) => [d.fecha, d]))
  const feriados = Object.fromEntries(resumen.feriados.map((f) => [f.fecha, f.motivo]))
  const confirmadosDelMes = resumen.dias.reduce((s, d) => s + d.confirmados, 0)

  const activos = turnosDia.filter((t) => t.estado !== 'cancelado')
  const totalDia = activos.filter((t) => t.estado !== 'ausente').reduce((s, t) => s + Number(t.precio_final), 0)

  function irAMes(n) {
    const nuevoMes = sumarMeses(mes, n)
    setMes(nuevoMes)
    setDia(nuevoMes === mesActual() ? hoy() : `${nuevoMes}-01`)
  }

  return (
    <>
      <Encabezado titulo="Calendario" subtitulo={`${confirmadosDelMes} turnos confirmados en ${nombreMes(mes).toLowerCase()}`}>
        <button className="boton-principal" onClick={() => setNuevo(true)}><Plus size={16} /> Cargar turno</button>
      </Encabezado>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        {/* Mes */}
        <section className="tarjeta h-fit p-4 sm:p-6 xl:sticky xl:top-6">
          <div className="mb-5 flex items-center justify-between">
            <button onClick={() => irAMes(-1)} className="grid size-9 place-items-center rounded-xl border border-slate-200 hover:border-marca-400 hover:text-marca-600"><ChevronLeft size={18} /></button>
            <div className="text-center">
              <h2 className="text-lg font-bold text-slate-900">{nombreMes(mes)}</h2>
              {mes !== mesActual() && <button onClick={() => { setMes(mesActual()); setDia(hoy()) }} className="text-xs font-semibold text-marca-600">Volver a hoy</button>}
            </div>
            <button onClick={() => irAMes(1)} className="grid size-9 place-items-center rounded-xl border border-slate-200 hover:border-marca-400 hover:text-marca-600"><ChevronRight size={18} /></button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold uppercase tracking-wide text-slate-400">
            {ORDEN_DIAS.map((d) => <div key={d} className="pb-2">{DIAS_CORTOS[d]}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {grillaDelMes(mes).map((fecha, i) => {
              if (!fecha) return <div key={i} />
              const info = porFecha[fecha]
              const feriado = feriados[fecha]
              const cerrado = !resumen.diasLaborales.includes(diaSemana(fecha))
              const elegido = fecha === dia
              const esHoy = fecha === hoy()
              return (
                <button
                  key={fecha}
                  onClick={() => setDia(fecha)}
                  title={feriado || ''}
                  className={`flex aspect-square flex-col items-start justify-between rounded-xl border p-1.5 text-left transition sm:p-2 ${
                    elegido ? 'border-marca-500 bg-marca-500 text-white shadow-[0_8px_24px_-8px] shadow-marca-500/70'
                    : feriado ? 'border-red-100 bg-red-50/60'
                    : cerrado ? 'border-transparent bg-slate-50 text-slate-300'
                    : 'border-slate-100 hover:border-marca-300'
                  }`}
                >
                  <span className={`numeros text-sm font-bold ${esHoy && !elegido ? 'grid size-6 place-items-center rounded-full bg-marca-100 text-marca-700' : ''}`}>
                    {Number(fecha.slice(8))}
                  </span>
                  {feriado ? (
                    <span className={`hidden text-[10px] font-semibold sm:block ${elegido ? 'text-white' : 'text-red-500'}`}>Feriado</span>
                  ) : info ? (
                    <div className="flex flex-wrap gap-1">
                      {info.confirmados > 0 && (
                        <span className={`numeros rounded-md px-1.5 text-[11px] font-bold ${elegido ? 'bg-white/25 text-white' : 'bg-marca-100 text-marca-700'}`}>{info.confirmados}</span>
                      )}
                      {info.completados > 0 && (
                        <span className={`numeros hidden rounded-md px-1.5 text-[11px] font-bold sm:inline ${elegido ? 'bg-white/25 text-white' : 'bg-emerald-50 text-emerald-700'}`}>✓{info.completados}</span>
                      )}
                    </div>
                  ) : null}
                </button>
              )
            })}
          </div>

          <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-marca-100" /> Confirmados</span>
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-emerald-100" /> Hechos</span>
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-red-100" /> Feriado</span>
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-slate-100" /> Cerrado</span>
          </div>
        </section>

        {/* Día */}
        <section>
          <div className="mb-3 flex items-end justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{fechaLarga(dia)}</h2>
              <p className="text-sm text-slate-500">
                {feriados[dia] ? `Feriado: ${feriados[dia]}` : `${activos.length} turnos · ${plata(totalDia)}`}
              </p>
            </div>
            {dia >= hoy() && <button className="boton-suave px-3 py-1.5 text-xs" onClick={() => setNuevo(true)}><Plus size={14} /> Turno este día</button>}
          </div>
          {turnosDia.length === 0 ? (
            <div className="tarjeta p-8 text-center text-sm text-slate-500">Sin turnos este día.</div>
          ) : (
            <div className="space-y-3">{turnosDia.map((t) => <TarjetaTurno key={t.id} turno={t} />)}</div>
          )}
        </section>
      </div>

      {nuevo && <NuevoTurnoModal fechaInicial={dia} onCerrar={() => setNuevo(false)} />}
    </>
  )
}
