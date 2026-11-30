// Configuración del local, en pestañas: General, Horarios, Feriados y Promociones.
import { useEffect, useState } from 'react'
import { Store, Clock, CalendarOff, Tag, Plus, Trash2, Pencil, Copy } from 'lucide-react'
import Encabezado from '../../components/Encabezado'
import Modal from '../../components/Modal'
import { useConfig } from '../../stores/useConfig'
import { useServicios } from '../../stores/useServicios'
import { avisar } from '../../stores/useAvisos'
import { DIAS, DIAS_CORTOS, fechaLarga, hoy } from '../../utils/fechas'
import { linkReservas } from '../../utils/mensajes'

const PESTAÑAS = [
  { id: 'general', texto: 'General', icono: Store },
  { id: 'horarios', texto: 'Días y horarios', icono: Clock },
  { id: 'feriados', texto: 'Feriados y días cerrados', icono: CalendarOff },
  { id: 'promociones', texto: 'Promociones', icono: Tag },
]

export default function Configuracion() {
  const { cargada, cargar } = useConfig()
  const [pestaña, setPestaña] = useState('general')

  useEffect(() => { if (!cargada) cargar() }, [cargada, cargar])
  if (!cargada) return <p className="text-slate-400">Cargando…</p>

  return (
    <>
      <Encabezado titulo="Configuración" subtitulo="Todo lo que cambies acá se refleja en la página de reservas de tus clientes" />
      <div className="mb-6 flex gap-1 overflow-x-auto rounded-2xl bg-white p-1.5 ring-1 ring-slate-200">
        {PESTAÑAS.map(({ id, texto, icono: Icono }) => (
          <button key={id} onClick={() => setPestaña(id)}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${pestaña === id ? 'bg-marca-500 text-white' : 'text-slate-500 hover:text-slate-900'}`}>
            <Icono size={16} /> {texto}
          </button>
        ))}
      </div>
      {pestaña === 'general' && <General />}
      {pestaña === 'horarios' && <Horarios />}
      {pestaña === 'feriados' && <Feriados />}
      {pestaña === 'promociones' && <Promociones />}
    </>
  )
}

// ---------- GENERAL ----------
function General() {
  const { general, guardarGeneral } = useConfig()
  const [datos, setDatos] = useState(general)
  const cambiar = (campo) => (e) => setDatos({ ...datos, [campo]: e.target.value })

  async function guardar(e) {
    e.preventDefault()
    try { await guardarGeneral(datos); avisar('Datos guardados') } catch (err) { avisar(err.message, 'error') }
  }

  return (
    <form onSubmit={guardar} className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      <div className="tarjeta space-y-4 p-6">
        <h2 className="font-bold text-slate-900">Datos del local</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="etiqueta">Nombre</label><input className="campo" value={datos.nombre || ''} onChange={cambiar('nombre')} required /></div>
          <div><label className="etiqueta">Frase / slogan</label><input className="campo" value={datos.slogan || ''} onChange={cambiar('slogan')} /></div>
          <div className="sm:col-span-2"><label className="etiqueta">Dirección</label><input className="campo" value={datos.direccion || ''} onChange={cambiar('direccion')} /></div>
          <div><label className="etiqueta">WhatsApp del local</label><input className="campo" placeholder="5493815000000" value={datos.whatsapp || ''} onChange={cambiar('whatsapp')} /></div>
          <div><label className="etiqueta">Instagram del local</label><input className="campo" placeholder="usuario (sin @)" value={datos.instagram || ''} onChange={cambiar('instagram')} /></div>
          <div>
            <label className="etiqueta">Los turnos arrancan cada</label>
            <select className="campo" value={datos.intervalo_min} onChange={cambiar('intervalo_min')}>
              {[15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m} minutos</option>)}
            </select>
          </div>
          <div>
            <label className="etiqueta">Se puede reservar hasta</label>
            <select className="campo" value={datos.anticipacion_dias} onChange={cambiar('anticipacion_dias')}>
              {[7, 14, 21, 30, 45, 60, 90].map((d) => <option key={d} value={d}>{d} días antes</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="etiqueta">Mensaje de recordatorio</label>
          <textarea rows={4} className="campo" value={datos.mensaje_recordatorio || ''} onChange={cambiar('mensaje_recordatorio')} />
          <p className="mt-1.5 text-xs text-slate-500">
            Se reemplazan solos: <code className="text-marca-600">{'{nombre}'}</code> <code className="text-marca-600">{'{hora}'}</code> <code className="text-marca-600">{'{fecha}'}</code> <code className="text-marca-600">{'{servicio}'}</code> <code className="text-marca-600">{'{codigo}'}</code> <code className="text-marca-600">{'{peluqueria}'}</code>
          </p>
        </div>
        <div className="flex justify-end"><button className="boton-principal">Guardar cambios</button></div>
      </div>

      <div className="tarjeta h-fit p-6">
        <h2 className="font-bold text-slate-900">Link para tus clientes</h2>
        <p className="mt-1 text-sm text-slate-500">Mandalo como respuesta rápida en WhatsApp Business o Instagram. El cliente elige servicio, día y hora, y el turno te aparece solo en el calendario.</p>
        <div className="mt-4 flex gap-2">
          <input readOnly className="campo bg-slate-50 font-mono text-xs" value={linkReservas()} />
          <button type="button" className="boton-suave px-3" onClick={() => { navigator.clipboard?.writeText(linkReservas()); avisar('Link copiado') }}><Copy size={16} /></button>
        </div>
        <ol className="mt-5 space-y-2 text-sm text-slate-600">
          <li><b className="text-marca-600">WhatsApp Business:</b> Herramientas para la empresa → Respuestas rápidas → agregá el mensaje con el link y un atajo como <code>/turno</code>.</li>
          <li><b className="text-marca-600">Instagram:</b> Configuración → Herramientas para empresas → Respuestas guardadas.</li>
        </ol>
      </div>
    </form>
  )
}

// ---------- HORARIOS ----------
function Horarios() {
  const { horarios, guardarHorarios } = useConfig()
  const [dias, setDias] = useState(horarios.map((h) => ({ ...h, partido: Boolean(h.desde2) })))
  const orden = [1, 2, 3, 4, 5, 6, 0]
  const cambiar = (dia, campo, valor) => setDias((ds) => ds.map((d) => (d.dia_semana === dia ? { ...d, [campo]: valor } : d)))

  async function guardar() {
    const datos = dias.map((d) => ({ ...d, desde2: d.partido ? d.desde2 || '16:00' : null, hasta2: d.partido ? d.hasta2 || '20:00' : null }))
    try { await guardarHorarios(datos); avisar('Horarios guardados') } catch (err) { avisar(err.message, 'error') }
  }

  return (
    <div className="tarjeta p-6">
      <h2 className="font-bold text-slate-900">¿Qué días y en qué horario trabajás?</h2>
      <p className="mb-5 text-sm text-slate-500">Activá "Horario partido" si cerrás al mediodía.</p>
      <div className="divide-y divide-slate-100">
        {orden.map((n) => {
          const d = dias.find((x) => x.dia_semana === n)
          return (
            <div key={n} className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center">
              <label className="flex w-40 cursor-pointer items-center gap-3">
                <input type="checkbox" className="size-5 accent-marca-500" checked={!!d.activo} onChange={(e) => cambiar(n, 'activo', e.target.checked)} />
                <span className={`font-semibold ${d.activo ? 'text-slate-900' : 'text-slate-400'}`}>{DIAS[n]}</span>
              </label>
              {d.activo ? (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <input type="time" className="campo w-auto py-1.5" value={d.desde} onChange={(e) => cambiar(n, 'desde', e.target.value)} />
                  <span className="text-slate-400">a</span>
                  <input type="time" className="campo w-auto py-1.5" value={d.hasta} onChange={(e) => cambiar(n, 'hasta', e.target.value)} />
                  {d.partido && (
                    <>
                      <span className="px-1 text-slate-400">y</span>
                      <input type="time" className="campo w-auto py-1.5" value={d.desde2 || '16:00'} onChange={(e) => cambiar(n, 'desde2', e.target.value)} />
                      <span className="text-slate-400">a</span>
                      <input type="time" className="campo w-auto py-1.5" value={d.hasta2 || '20:00'} onChange={(e) => cambiar(n, 'hasta2', e.target.value)} />
                    </>
                  )}
                  <label className="ml-2 flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-500">
                    <input type="checkbox" className="accent-marca-500" checked={d.partido} onChange={(e) => cambiar(n, 'partido', e.target.checked)} /> Horario partido
                  </label>
                </div>
              ) : (
                <span className="text-sm text-slate-400">Cerrado</span>
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-4 flex justify-end"><button className="boton-principal" onClick={guardar}>Guardar horarios</button></div>
    </div>
  )
}

// ---------- FERIADOS ----------
function Feriados() {
  const { feriados, agregarFeriado, borrarFeriado } = useConfig()
  const [fecha, setFecha] = useState('')
  const [motivo, setMotivo] = useState('')
  const proximos = feriados.filter((f) => f.fecha >= hoy())

  async function agregar(e) {
    e.preventDefault()
    try {
      const afectados = await agregarFeriado(fecha, motivo)
      if (afectados > 0) avisar(`Ojo: ese día había ${afectados} turnos. Reprogramalos desde el calendario.`, 'error')
      else avisar('Día cerrado agregado')
      setFecha(''); setMotivo('')
    } catch (err) { avisar(err.message, 'error') }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <form onSubmit={agregar} className="tarjeta h-fit space-y-4 p-6">
        <h2 className="font-bold text-slate-900">Cerrar un día</h2>
        <p className="text-sm text-slate-500">Feriados, vacaciones o cualquier día que no vayas a atender. Ese día no se podrán sacar turnos.</p>
        <div><label className="etiqueta">Fecha</label><input type="date" className="campo" min={hoy()} value={fecha} onChange={(e) => setFecha(e.target.value)} required /></div>
        <div><label className="etiqueta">Motivo</label><input className="campo" placeholder="Ej: Feriado, Vacaciones" value={motivo} onChange={(e) => setMotivo(e.target.value)} /></div>
        <button className="boton-principal w-full"><Plus size={16} /> Agregar</button>
      </form>
      <div className="tarjeta p-6">
        <h2 className="mb-3 font-bold text-slate-900">Próximos días cerrados</h2>
        {proximos.length === 0 && <p className="text-sm text-slate-400">No hay días cerrados cargados.</p>}
        <ul className="divide-y divide-slate-100">
          {proximos.map((f) => (
            <li key={f.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-semibold text-slate-800">{fechaLarga(f.fecha)}</p>
                <p className="text-sm text-slate-500">{f.motivo}</p>
              </div>
              <button className="boton-peligro px-2.5 py-1.5" onClick={() => borrarFeriado(f.id)}><Trash2 size={15} /></button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

// ---------- PROMOCIONES ----------
const PROMO_VACIA = { titulo: '', descripcion: '', descuento_pct: 10, servicio_id: '', dias_semana: '', desde: '', hasta: '', activa: true }

function Promociones() {
  const { promociones, guardarPromocion, borrarPromocion } = useConfig()
  const { lista, cargar } = useServicios()
  const [editando, setEditando] = useState(null)
  const [porBorrar, setPorBorrar] = useState(null) // primer click pide confirmación

  useEffect(() => { if (!lista.length) cargar() }, [lista.length, cargar])

  const diasElegidos = editando?.dias_semana ? editando.dias_semana.split(',') : []
  function alternarDia(n) {
    const nuevo = diasElegidos.includes(String(n)) ? diasElegidos.filter((d) => d !== String(n)) : [...diasElegidos, String(n)]
    setEditando({ ...editando, dias_semana: nuevo.sort().join(',') })
  }

  async function guardar(e) {
    e.preventDefault()
    try { await guardarPromocion(editando); avisar('Promoción guardada'); setEditando(null) } catch (err) { avisar(err.message, 'error') }
  }

  const textoDias = (d) => (d ? d.split(',').map((n) => DIAS_CORTOS[n]).join(', ') : 'Todos los días')

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button className="boton-principal" onClick={() => setEditando({ ...PROMO_VACIA })}><Plus size={16} /> Nueva promoción</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {promociones.map((p) => (
          <div key={p.id} className={`tarjeta relative overflow-hidden p-5 ${!p.activa ? 'opacity-60' : ''}`}>
            <span className="numeros absolute right-4 top-4 rounded-xl bg-marca-500 px-2.5 py-1 text-sm font-extrabold text-white">-{p.descuento_pct}%</span>
            <h3 className="pr-16 font-bold text-slate-900">{p.titulo}</h3>
            {p.descripcion && <p className="mt-1 text-sm text-slate-500">{p.descripcion}</p>}
            <div className="mt-4 space-y-1 text-xs text-slate-500">
              <p><b className="text-slate-700">Servicio:</b> {p.servicio_nombre || 'Todos'}</p>
              <p><b className="text-slate-700">Días:</b> {textoDias(p.dias_semana)}</p>
              {(p.desde || p.hasta) && <p><b className="text-slate-700">Vigencia:</b> {p.desde || '…'} → {p.hasta || '…'}</p>}
            </div>
            <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4">
              <span className={`mr-auto text-xs font-semibold ${p.activa ? 'text-emerald-600' : 'text-slate-400'}`}>{p.activa ? '● Activa' : '○ Pausada'}</span>
              <button className="boton-suave px-2.5 py-1.5 text-xs" onClick={() => guardarPromocion({ ...p, activa: !p.activa })}>{p.activa ? 'Pausar' : 'Activar'}</button>
              <button className="boton-suave px-2.5 py-1.5" onClick={() => setEditando({ ...p, servicio_id: p.servicio_id || '', desde: p.desde || '', hasta: p.hasta || '', dias_semana: p.dias_semana || '', activa: !!p.activa })}><Pencil size={14} /></button>
              <button className="boton-peligro px-2.5 py-1.5" onClick={() => (porBorrar === p.id ? borrarPromocion(p.id) : setPorBorrar(p.id))}><Trash2 size={14} />{porBorrar === p.id && <span className="text-xs">¿Seguro?</span>}</button>
            </div>
          </div>
        ))}
        {promociones.length === 0 && <p className="text-sm text-slate-400">Todavía no hay promociones.</p>}
      </div>

      {editando && (
        <Modal titulo={editando.id ? 'Editar promoción' : 'Nueva promoción'} subtitulo="El descuento se aplica solo al precio cuando el cliente reserva" onCerrar={() => setEditando(null)}>
          <form onSubmit={guardar} className="space-y-4">
            <div className="grid grid-cols-[1fr_110px] gap-4">
              <div><label className="etiqueta">Título</label><input className="campo" placeholder="Ej: Martes de corte" value={editando.titulo} onChange={(e) => setEditando({ ...editando, titulo: e.target.value })} required /></div>
              <div><label className="etiqueta">Descuento %</label><input type="number" min="1" max="100" className="campo" value={editando.descuento_pct} onChange={(e) => setEditando({ ...editando, descuento_pct: e.target.value })} required /></div>
            </div>
            <div><label className="etiqueta">Descripción</label><input className="campo" value={editando.descripcion || ''} onChange={(e) => setEditando({ ...editando, descripcion: e.target.value })} /></div>
            <div>
              <label className="etiqueta">Servicio</label>
              <select className="campo" value={editando.servicio_id} onChange={(e) => setEditando({ ...editando, servicio_id: e.target.value })}>
                <option value="">Todos los servicios</option>
                {lista.filter((s) => s.activo).map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
              </select>
            </div>
            <div>
              <label className="etiqueta">Días (ninguno marcado = todos)</label>
              <div className="flex flex-wrap gap-1.5">
                {[1, 2, 3, 4, 5, 6, 0].map((n) => (
                  <button type="button" key={n} onClick={() => alternarDia(n)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${diasElegidos.includes(String(n)) ? 'bg-marca-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    {DIAS_CORTOS[n]}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="etiqueta">Desde (opcional)</label><input type="date" className="campo" value={editando.desde} onChange={(e) => setEditando({ ...editando, desde: e.target.value })} /></div>
              <div><label className="etiqueta">Hasta (opcional)</label><input type="date" className="campo" value={editando.hasta} onChange={(e) => setEditando({ ...editando, hasta: e.target.value })} /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="boton-suave" onClick={() => setEditando(null)}>Cancelar</button>
              <button className="boton-principal">Guardar</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
