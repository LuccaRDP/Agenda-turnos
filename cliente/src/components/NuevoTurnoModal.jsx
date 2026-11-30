// Cargar un turno a mano desde el panel (cliente que llamó o vino al local).
import { useEffect, useState } from 'react'
import Modal from './Modal'
import SelectorHoras from './SelectorHoras'
import { useServicios } from '../stores/useServicios'
import { useTurnos } from '../stores/useTurnos'
import { avisar } from '../stores/useAvisos'
import { hoy, plata } from '../utils/fechas'

export default function NuevoTurnoModal({ fechaInicial, onCerrar }) {
  const { lista, cargar } = useServicios()
  const crear = useTurnos((s) => s.crear)
  const [datos, setDatos] = useState({
    servicio_id: '', fecha: fechaInicial && fechaInicial >= hoy() ? fechaInicial : hoy(), hora: '',
    nombre: '', telefono: '', instagram: '', canal: 'whatsapp', notas: '',
  })

  useEffect(() => { if (!lista.length) cargar() }, [lista.length, cargar])

  const activos = lista.filter((s) => s.activo)
  const servicio = activos.find((s) => s.id === Number(datos.servicio_id))
  const cambiar = (campo, valor) => setDatos((d) => ({ ...d, [campo]: valor }))

  async function guardar(e) {
    e.preventDefault()
    try {
      const codigo = await crear(datos)
      avisar(`Turno ${codigo} cargado`)
      onCerrar()
    } catch (err) {
      avisar(err.message, 'error')
    }
  }

  return (
    <Modal titulo="Cargar turno" subtitulo="Para clientes que te escribieron, llamaron o vinieron al local" onCerrar={onCerrar} ancho="max-w-2xl">
      <form onSubmit={guardar} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="etiqueta">Servicio</label>
            <select className="campo" value={datos.servicio_id} onChange={(e) => { cambiar('servicio_id', e.target.value); cambiar('hora', '') }} required>
              <option value="">Elegí un servicio</option>
              {activos.map((s) => <option key={s.id} value={s.id}>{s.nombre} — {plata(s.precio)} ({s.duracion_min} min)</option>)}
            </select>
          </div>
          <div>
            <label className="etiqueta">Fecha</label>
            <input type="date" className="campo" min={hoy()} value={datos.fecha} onChange={(e) => { cambiar('fecha', e.target.value); cambiar('hora', '') }} required />
          </div>
        </div>

        {servicio && (
          <div>
            <label className="etiqueta">Hora</label>
            <SelectorHoras fecha={datos.fecha} duracion={servicio.duracion_min} valor={datos.hora} onElegir={(h) => cambiar('hora', h)} />
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="etiqueta">Nombre del cliente</label>
            <input className="campo" value={datos.nombre} onChange={(e) => cambiar('nombre', e.target.value)} required />
          </div>
          <div>
            <label className="etiqueta">Teléfono</label>
            <input className="campo" placeholder="381 5123456" value={datos.telefono} onChange={(e) => cambiar('telefono', e.target.value)} />
          </div>
          <div>
            <label className="etiqueta">Se comunicó por</label>
            <select className="campo" value={datos.canal} onChange={(e) => cambiar('canal', e.target.value)}>
              <option value="whatsapp">WhatsApp</option>
              <option value="instagram">Instagram</option>
            </select>
          </div>
          <div>
            <label className="etiqueta">Usuario de Instagram</label>
            <input className="campo" placeholder="@usuario" value={datos.instagram} onChange={(e) => cambiar('instagram', e.target.value)} />
          </div>
        </div>
        <div>
          <label className="etiqueta">Nota (opcional)</label>
          <input className="campo" value={datos.notas} onChange={(e) => cambiar('notas', e.target.value)} />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="boton-suave" onClick={onCerrar}>Cancelar</button>
          <button className="boton-principal" disabled={!datos.hora}>Guardar turno</button>
        </div>
      </form>
    </Modal>
  )
}
