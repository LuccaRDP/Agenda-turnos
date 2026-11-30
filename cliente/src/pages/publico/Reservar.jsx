// Página pública: el cliente saca su turno solo, en 4 pasos.
// 1 Servicio -> 2 Día -> 3 Hora -> 4 Sus datos -> se confirma y recibe su código.
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, MapPin, Clock, ChevronLeft, ChevronRight, Check, Tag, ArrowLeft, MessageCircle, Camera } from 'lucide-react'
import { api } from '../../api'
import { plata, nombreMes, grillaDelMes, sumarMeses, fechaLarga, DIAS_CORTOS, DIAS } from '../../utils/fechas'

const PASOS = ['Servicio', 'Día', 'Hora', 'Tus datos']

export default function Reservar() {
  const navegar = useNavigate()
  const [info, setInfo] = useState(null)
  const [error, setError] = useState('')
  const [paso, setPaso] = useState(0)

  const [servicio, setServicio] = useState(null)
  const [mes, setMes] = useState('')
  const [diasLibres, setDiasLibres] = useState([])
  const [fecha, setFecha] = useState('')
  const [horario, setHorario] = useState(null) // { horas, precio, descuento, precioFinal, promocion }
  const [hora, setHora] = useState('')
  const [datos, setDatos] = useState({ nombre: '', telefono: '', instagram: '', canal: 'whatsapp' })
  const [enviando, setEnviando] = useState(false)
  const [recarga, setRecarga] = useState(0) // subirlo vuelve a pedir las horas libres

  useEffect(() => {
    api('/publico/info')
      .then((i) => { setInfo(i); setMes(i.hoy.slice(0, 7)); document.title = `Reservá tu turno · ${i.nombre}` })
      .catch((e) => setError(e.message))
  }, [])

  // Días con lugar del mes que se está mirando
  useEffect(() => {
    if (!servicio || !mes) return
    setDiasLibres([])
    api(`/publico/dias?servicio=${servicio.id}&mes=${mes}`).then(setDiasLibres).catch(() => {})
  }, [servicio, mes])

  // Horas libres del día elegido
  useEffect(() => {
    if (!servicio || !fecha) return
    setHorario(null)
    api(`/publico/horas?servicio=${servicio.id}&fecha=${fecha}`).then(setHorario).catch(() => {})
  }, [servicio, fecha, recarga])

  async function confirmar(e) {
    e.preventDefault()
    setEnviando(true)
    setError('')
    try {
      const { codigo } = await api('/publico/turnos', {
        metodo: 'POST',
        datos: { servicio_id: servicio.id, fecha, hora, ...datos },
      })
      navegar(`/reservar/turno/${codigo}`)
    } catch (err) {
      setError(err.message)
      // Si alguien ganó ese horario, volvemos a mostrar las horas
      if (err.message.includes('ocupar')) { setHora(''); setPaso(2); setRecarga((r) => r + 1) }
    } finally {
      setEnviando(false)
    }
  }

  if (!info) {
    return <div className="grid min-h-screen place-items-center bg-tinta text-slate-400">{error || 'Cargando…'}</div>
  }

  const promoDe = (s) => info.promociones.filter((p) => !p.servicio_id || p.servicio_id === s.id)

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Portada */}
      <header className="relative overflow-hidden bg-tinta px-5 pb-24 pt-10 text-white">
        <div className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-marca-500/40 blur-[100px]" />
        <div className="relative mx-auto max-w-2xl">
          <div className="flex items-center gap-3">
            <div className="grid size-12 place-items-center rounded-2xl bg-marca-500 shadow-[0_0_32px] shadow-marca-500/60">
              <Zap size={24} className="fill-white text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">{info.nombre}</h1>
              {info.slogan && <p className="text-sm text-slate-400">{info.slogan}</p>}
            </div>
          </div>
          {info.direccion && <p className="mt-5 flex items-center gap-1.5 text-sm text-slate-300"><MapPin size={15} /> {info.direccion}</p>}
          <p className="mt-6 text-3xl font-extrabold leading-tight sm:text-4xl">Reservá tu turno <span className="text-marca-400">en un minuto.</span></p>
        </div>
      </header>

      <main className="relative mx-auto -mt-16 max-w-2xl px-4 pb-16">
        {/* Pasos */}
        <div className="tarjeta mb-4 flex justify-between p-3">
          {PASOS.map((nombre, i) => (
            <button key={nombre} disabled={i > paso} onClick={() => setPaso(i)} className="flex flex-1 flex-col items-center gap-1 disabled:cursor-default">
              <span className={`grid size-8 place-items-center rounded-full text-sm font-bold transition ${
                i < paso ? 'bg-marca-500 text-white' : i === paso ? 'bg-marca-500 text-white ring-4 ring-marca-500/20' : 'bg-slate-100 text-slate-400'
              }`}>
                {i < paso ? <Check size={16} /> : i + 1}
              </span>
              <span className={`text-xs font-semibold ${i <= paso ? 'text-slate-800' : 'text-slate-400'}`}>{nombre}</span>
            </button>
          ))}
        </div>

        {/* Resumen de lo elegido */}
        {paso > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-marca-500 px-5 py-3.5 text-sm text-white">
            <b>{servicio.nombre}</b>
            {fecha && paso > 1 && <span className="text-marca-100">· {fechaLarga(fecha)}</span>}
            {hora && paso > 2 && <span className="text-marca-100">· {hora} hs</span>}
          </div>
        )}

        <div className="tarjeta p-5 sm:p-7">
          {/* PASO 1: servicio */}
          {paso === 0 && (
            <>
              <h2 className="mb-1 text-xl font-bold text-slate-900">¿Qué te querés hacer?</h2>
              <p className="mb-5 text-sm text-slate-500">Elegí un servicio</p>
              <div className="space-y-3">
                {info.servicios.map((s) => {
                  const promos = promoDe(s)
                  return (
                    <button key={s.id} onClick={() => { setServicio(s); setFecha(''); setHora(''); setPaso(1) }}
                      className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-slate-200 p-4 text-left transition hover:border-marca-500 hover:shadow-[0_8px_30px_-12px] hover:shadow-marca-500/40">
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900">{s.nombre}</p>
                        {s.descripcion && <p className="mt-0.5 text-sm text-slate-500">{s.descripcion}</p>}
                        <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-400"><Clock size={12} /> {s.duracion_min} min</p>
                        {promos.map((p) => (
                          <p key={p.id} className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <Tag size={11} /> {p.titulo}: -{p.descuento_pct}%{p.dias_semana ? ` los ${p.dias_semana.split(',').map((d) => DIAS[d].toLowerCase()).join(' y ')}` : ''}
                          </p>
                        ))}
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="numeros text-lg font-extrabold text-slate-900">{plata(s.precio)}</span>
                        <ChevronRight className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-marca-500" />
                      </div>
                    </button>
                  )
                })}
              </div>
            </>
          )}

          {/* PASO 2: día */}
          {paso === 1 && (
            <>
              <h2 className="mb-1 text-xl font-bold text-slate-900">¿Qué día?</h2>
              <p className="mb-5 text-sm text-slate-500">En azul, los días con horarios libres</p>
              <div className="mb-4 flex items-center justify-between">
                <button disabled={mes <= info.hoy.slice(0, 7)} onClick={() => setMes(sumarMeses(mes, -1))} className="grid size-9 place-items-center rounded-xl border border-slate-200 disabled:opacity-30"><ChevronLeft size={18} /></button>
                <span className="font-bold text-slate-900">{nombreMes(mes)}</span>
                <button disabled={mes >= info.ultimoDia.slice(0, 7)} onClick={() => setMes(sumarMeses(mes, 1))} className="grid size-9 place-items-center rounded-xl border border-slate-200 disabled:opacity-30"><ChevronRight size={18} /></button>
              </div>
              <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-slate-400">
                {[1, 2, 3, 4, 5, 6, 0].map((d) => <div key={d} className="pb-1">{DIAS_CORTOS[d]}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {grillaDelMes(mes).map((f, i) => {
                  if (!f) return <div key={i} />
                  const libre = diasLibres.includes(f)
                  return (
                    <button key={f} disabled={!libre} onClick={() => { setFecha(f); setHora(''); setPaso(2) }}
                      className={`numeros aspect-square rounded-xl text-sm font-bold transition ${
                        libre ? 'bg-marca-50 text-marca-700 hover:bg-marca-500 hover:text-white' : 'text-slate-300'
                      } ${f === fecha ? '!bg-marca-500 !text-white' : ''}`}>
                      {Number(f.slice(8))}
                    </button>
                  )
                })}
              </div>
              <button onClick={() => setPaso(0)} className="mt-6 flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-marca-600"><ArrowLeft size={16} /> Cambiar servicio</button>
            </>
          )}

          {/* PASO 3: hora */}
          {paso === 2 && (
            <>
              <h2 className="mb-1 text-xl font-bold text-slate-900">¿A qué hora?</h2>
              <p className="mb-5 text-sm text-slate-500">{fechaLarga(fecha)}</p>
              {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}
              {!horario ? (
                <p className="text-sm text-slate-400">Buscando horarios…</p>
              ) : horario.horas.length === 0 ? (
                <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">Ya no quedan horarios este día. Probá con otro.</p>
              ) : (
                <>
                  {horario.descuento > 0 && (
                    <p className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                      <Tag size={16} /> {horario.promocion}: pagás {plata(horario.precioFinal)} en vez de {plata(horario.precio)}
                    </p>
                  )}
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {horario.horas.map((h) => (
                      <button key={h} onClick={() => { setHora(h); setError(''); setPaso(3) }}
                        className={`numeros rounded-xl border py-3 text-base font-bold transition ${hora === h ? 'border-marca-500 bg-marca-500 text-white' : 'border-slate-200 text-slate-700 hover:border-marca-500 hover:text-marca-600'}`}>
                        {h}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button onClick={() => setPaso(1)} className="mt-6 flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-marca-600"><ArrowLeft size={16} /> Cambiar día</button>
            </>
          )}

          {/* PASO 4: datos */}
          {paso === 3 && (
            <form onSubmit={confirmar} className="space-y-4">
              <div>
                <h2 className="mb-1 text-xl font-bold text-slate-900">Tus datos</h2>
                <p className="text-sm text-slate-500">Para confirmarte el turno y mandarte el recordatorio</p>
              </div>
              <div>
                <label className="etiqueta">Nombre y apellido</label>
                <input className="campo py-3" value={datos.nombre} onChange={(e) => setDatos({ ...datos, nombre: e.target.value })} required autoFocus />
              </div>
              <div>
                <label className="etiqueta">Teléfono (WhatsApp)</label>
                <input className="campo py-3" inputMode="tel" placeholder="Ej: 381 5123456" value={datos.telefono} onChange={(e) => setDatos({ ...datos, telefono: e.target.value })} required />
                <p className="mt-1 text-xs text-slate-400">Característica sin 0 y número sin 15</p>
              </div>
              <div>
                <label className="etiqueta">¿Por dónde nos escribiste?</label>
                <div className="grid grid-cols-2 gap-2">
                  {[['whatsapp', 'WhatsApp', MessageCircle], ['instagram', 'Instagram', Camera]].map(([v, t, Icono]) => (
                    <button type="button" key={v} onClick={() => setDatos({ ...datos, canal: v })}
                      className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition ${datos.canal === v ? 'border-marca-500 bg-marca-50 text-marca-700 ring-4 ring-marca-500/10' : 'border-slate-200 text-slate-600'}`}>
                      <Icono size={16} /> {t}
                    </button>
                  ))}
                </div>
              </div>
              {datos.canal === 'instagram' && (
                <div>
                  <label className="etiqueta">Tu usuario de Instagram</label>
                  <input className="campo py-3" placeholder="@usuario" value={datos.instagram} onChange={(e) => setDatos({ ...datos, instagram: e.target.value })} required />
                </div>
              )}

              <div className="rounded-2xl bg-slate-50 p-4 text-sm">
                <div className="flex justify-between gap-4"><span className="text-slate-500">Servicio</span><b className="text-right">{servicio.nombre}</b></div>
                <div className="mt-1 flex justify-between gap-4"><span className="text-slate-500">Cuándo</span><b className="text-right">{fechaLarga(fecha)} · {hora} hs</b></div>
                <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-base">
                  <span className="text-slate-500">Total</span>
                  <b className="numeros text-marca-600">
                    {horario?.descuento > 0 && <span className="mr-2 text-sm font-medium text-slate-400 line-through">{plata(horario.precio)}</span>}
                    {plata(horario?.precioFinal ?? servicio.precio)}
                  </b>
                </div>
              </div>

              {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}
              <button className="boton-principal w-full py-3.5 text-base" disabled={enviando}>{enviando ? 'Confirmando…' : 'Confirmar turno'}</button>
              <button type="button" onClick={() => setPaso(2)} className="flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-marca-600"><ArrowLeft size={16} /> Cambiar hora</button>
            </form>
          )}
        </div>
      </main>
    </div>
  )
}
