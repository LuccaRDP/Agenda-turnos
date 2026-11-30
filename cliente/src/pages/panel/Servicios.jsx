// Servicios y precios: agregar, modificar, dar de baja o volver a dar de alta.
import { useEffect, useState } from 'react'
import { Plus, Pencil, Power, Trash2, Clock } from 'lucide-react'
import Encabezado from '../../components/Encabezado'
import Modal from '../../components/Modal'
import { useServicios } from '../../stores/useServicios'
import { avisar } from '../../stores/useAvisos'
import { plata } from '../../utils/fechas'

const VACIO = { nombre: '', descripcion: '', precio: '', duracion_min: 30 }

export default function Servicios() {
  const { lista, cargar, guardar, cambiarActivo, borrar } = useServicios()
  const [editando, setEditando] = useState(null) // null = cerrado, objeto = formulario abierto
  const [porBorrar, setPorBorrar] = useState(null) // id del servicio que pide confirmación

  useEffect(() => { cargar() }, [cargar])

  const activos = lista.filter((s) => s.activo)
  const deBaja = lista.filter((s) => !s.activo)

  async function onGuardar(e) {
    e.preventDefault()
    try {
      await guardar(editando)
      avisar(editando.id ? 'Servicio actualizado' : 'Servicio agregado')
      setEditando(null)
    } catch (err) {
      avisar(err.message, 'error')
    }
  }

  async function onBorrar(s) {
    // Primer click pide confirmación, el segundo borra
    if (porBorrar !== s.id) return setPorBorrar(s.id)
    try {
      await borrar(s.id)
      avisar('Servicio borrado')
    } catch (err) {
      avisar(err.message, 'error')
    }
  }

  const Tarjeta = ({ s }) => (
    <div className={`tarjeta flex flex-col p-5 ${!s.activo ? 'bg-slate-50' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className={`font-bold ${s.activo ? 'text-slate-900' : 'text-slate-400 line-through'}`}>{s.nombre}</h3>
          {s.descripcion && <p className="mt-0.5 text-sm text-slate-500">{s.descripcion}</p>}
        </div>
        {!s.activo && <span className="shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-500">De baja</span>}
      </div>
      <div className="mt-4 flex items-end justify-between">
        <p className={`numeros text-2xl font-extrabold ${s.activo ? 'text-marca-600' : 'text-slate-400'}`}>{plata(s.precio)}</p>
        <p className="flex items-center gap-1 text-sm text-slate-500"><Clock size={14} /> {s.duracion_min} min</p>
      </div>
      <p className="mt-1 text-xs text-slate-400">{s.usos} turnos registrados</p>
      <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
        <button className="boton-suave flex-1 px-3 py-1.5 text-xs" onClick={() => setEditando({ ...s })}><Pencil size={14} /> Editar</button>
        <button className="boton-suave flex-1 px-3 py-1.5 text-xs" onClick={() => cambiarActivo(s.id, !s.activo).then(() => avisar(s.activo ? 'Servicio dado de baja' : 'Servicio activo otra vez'))}>
          <Power size={14} /> {s.activo ? 'Dar de baja' : 'Dar de alta'}
        </button>
        {s.usos === 0 && <button className="boton-peligro px-2.5 py-1.5 text-xs" title="Borrar" onClick={() => onBorrar(s)}><Trash2 size={14} />{porBorrar === s.id && '¿Seguro?'}</button>}
      </div>
    </div>
  )

  return (
    <>
      <Encabezado titulo="Servicios y precios" subtitulo="Los clientes solo ven los servicios activos. Cambiar un precio no modifica los turnos ya tomados.">
        <button className="boton-principal" onClick={() => setEditando({ ...VACIO })}><Plus size={16} /> Nuevo servicio</button>
      </Encabezado>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {activos.map((s) => <Tarjeta key={s.id} s={s} />)}
      </div>

      {deBaja.length > 0 && (
        <>
          <h2 className="mb-3 mt-10 text-sm font-bold uppercase tracking-wide text-slate-500">Dados de baja</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{deBaja.map((s) => <Tarjeta key={s.id} s={s} />)}</div>
        </>
      )}

      {editando && (
        <Modal titulo={editando.id ? 'Editar servicio' : 'Nuevo servicio'} onCerrar={() => setEditando(null)}>
          <form onSubmit={onGuardar} className="space-y-4">
            <div>
              <label className="etiqueta">Nombre</label>
              <input className="campo" placeholder="Ej: Corte + lavado" value={editando.nombre} onChange={(e) => setEditando({ ...editando, nombre: e.target.value })} required autoFocus />
            </div>
            <div>
              <label className="etiqueta">Descripción (la ve el cliente)</label>
              <input className="campo" value={editando.descripcion || ''} onChange={(e) => setEditando({ ...editando, descripcion: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="etiqueta">Precio ($)</label>
                <input type="number" min="0" step="100" className="campo" value={editando.precio} onChange={(e) => setEditando({ ...editando, precio: e.target.value })} required />
              </div>
              <div>
                <label className="etiqueta">Duración</label>
                <select className="campo" value={editando.duracion_min} onChange={(e) => setEditando({ ...editando, duracion_min: Number(e.target.value) })}>
                  {[15, 20, 30, 45, 60, 75, 90, 120, 150, 180].map((m) => <option key={m} value={m}>{m} minutos</option>)}
                </select>
              </div>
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
