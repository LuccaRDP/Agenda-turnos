// Tarjeta de un turno en el panel: datos del cliente, ID único y botones de acción.
import { useState } from 'react'
import { Send, CalendarClock, Check, UserX, Ban, RotateCcw, Copy, Phone, AtSign, CheckCheck, StickyNote } from 'lucide-react'
import { EstadoBadge, CanalBadge } from './Insignias'
import ReprogramarModal from './ReprogramarModal'
import { useTurnos } from '../stores/useTurnos'
import { useConfig } from '../stores/useConfig'
import { avisar } from '../stores/useAvisos'
import { horaFin, plata, fechaLarga } from '../utils/fechas'
import { armarRecordatorio, linkWhatsapp, linkInstagram } from '../utils/mensajes'

export default function TarjetaTurno({ turno, mostrarFecha = false }) {
  const { cambiarEstado, marcarRecordatorio, guardarNotas } = useTurnos()
  const general = useConfig((s) => s.general)
  const [reprogramando, setReprogramando] = useState(false)
  const [editandoNotas, setEditandoNotas] = useState(false)
  const [notas, setNotas] = useState(turno.notas || '')

  const activo = turno.estado === 'confirmado'

  // Botón "Enviar recordatorio": es un link que abre el chat por donde se comunicó el cliente.
  // WhatsApp recibe el mensaje ya escrito; Instagram no lo permite, así que lo copiamos.
  const texto = armarRecordatorio(general?.mensaje_recordatorio, turno, general?.nombre)
  const porInstagram = turno.canal === 'instagram' && turno.cliente_instagram
  const linkChat = porInstagram ? linkInstagram(turno.cliente_instagram) : linkWhatsapp(turno.cliente_telefono, texto)
  function alEnviarRecordatorio() {
    if (porInstagram) {
      navigator.clipboard?.writeText(texto).catch(() => {})
      avisar('Mensaje copiado: pegalo en el chat de Instagram')
    }
    marcarRecordatorio(turno.id)
  }

  async function cambiar(estado, mensaje) {
    try {
      await cambiarEstado(turno.id, estado)
      avisar(mensaje)
    } catch (e) {
      avisar(e.message, 'error')
    }
  }

  function copiarCodigo() {
    navigator.clipboard?.writeText(turno.codigo)
    avisar(`Código ${turno.codigo} copiado`)
  }

  return (
    <div className={`tarjeta overflow-hidden ${!activo && turno.estado !== 'completado' ? 'opacity-60' : ''}`}>
      <div className="flex">
        {/* Columna de la hora */}
        <div className={`flex w-[84px] shrink-0 flex-col items-center justify-center gap-0.5 border-r py-4 ${
          activo ? 'border-marca-100 bg-marca-50/60' : 'border-slate-100 bg-slate-50'
        }`}>
          <span className={`numeros text-lg font-extrabold ${activo ? 'text-marca-600' : 'text-slate-500'}`}>{turno.hora}</span>
          <span className="numeros text-xs text-slate-400">{horaFin(turno.hora, turno.duracion_min)}</span>
        </div>

        <div className="min-w-0 flex-1 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={copiarCodigo} title="Copiar ID del turno"
              className="numeros inline-flex items-center gap-1 rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-semibold text-white hover:bg-marca-600">
              {turno.codigo} <Copy size={11} />
            </button>
            <EstadoBadge estado={turno.estado} />
            <CanalBadge canal={turno.canal} />
            {turno.reprogramaciones > 0 && (
              <span className="text-xs font-medium text-slate-400">Reprogramado ×{turno.reprogramaciones}</span>
            )}
          </div>

          {mostrarFecha && <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-marca-600">{fechaLarga(turno.fecha)}</p>}

          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="text-base font-bold text-slate-900">{turno.cliente_nombre}</p>
            <p className="numeros text-sm font-bold text-slate-900">
              {turno.descuento_pct > 0 && <span className="mr-1.5 text-xs font-medium text-slate-400 line-through">{plata(turno.precio_lista)}</span>}
              {plata(turno.precio_final)}
            </p>
          </div>
          <p className="text-sm text-slate-600">
            {turno.servicio_nombre} · {turno.duracion_min} min
            {turno.descuento_pct > 0 && <span className="ml-1.5 font-semibold text-emerald-600">-{turno.descuento_pct}%</span>}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
            {turno.cliente_telefono && <span className="inline-flex items-center gap-1"><Phone size={12} /> {turno.cliente_telefono}</span>}
            {turno.cliente_instagram && <span className="inline-flex items-center gap-1"><AtSign size={12} /> {turno.cliente_instagram}</span>}
          </div>

          {/* Notas */}
          {editandoNotas ? (
            <div className="mt-3 flex gap-2">
              <input className="campo py-1.5" value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Ej: quiere degradé bajo" autoFocus />
              <button className="boton-principal px-3 py-1.5" onClick={async () => { await guardarNotas(turno.id, notas); setEditandoNotas(false) }}>Guardar</button>
            </div>
          ) : turno.notas ? (
            <p onClick={() => setEditandoNotas(true)} className="mt-2 cursor-pointer rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800">📝 {turno.notas}</p>
          ) : null}

          {/* Acciones */}
          <div className="mt-3.5 flex flex-wrap gap-2">
            {activo && (
              <>
                <a href={linkChat} target="_blank" rel="noreferrer" onClick={alEnviarRecordatorio}
                  className={`boton px-3 py-1.5 text-xs ${turno.recordatorio_enviado
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'bg-marca-500 text-white hover:bg-marca-600'}`}>
                  {turno.recordatorio_enviado ? <><CheckCheck size={14} /> Recordatorio enviado</> : <><Send size={14} /> Enviar recordatorio</>}
                </a>
                <button onClick={() => setReprogramando(true)} className="boton-suave px-3 py-1.5 text-xs"><CalendarClock size={14} /> Reprogramar</button>
                <button onClick={() => cambiar('completado', 'Turno marcado como hecho')} className="boton-suave px-3 py-1.5 text-xs hover:!border-emerald-300 hover:!text-emerald-700"><Check size={14} /> Hecho</button>
                <button onClick={() => cambiar('ausente', 'Marcado como "no vino"')} className="boton-suave px-3 py-1.5 text-xs"><UserX size={14} /> No vino</button>
                <button onClick={() => cambiar('cancelado', 'Turno cancelado')} className="boton-suave px-3 py-1.5 text-xs hover:!border-red-200 hover:!text-red-600"><Ban size={14} /> Cancelar</button>
              </>
            )}
            {!activo && (
              <button onClick={() => cambiar('confirmado', 'Turno vuelto a confirmado')} className="boton-suave px-3 py-1.5 text-xs"><RotateCcw size={14} /> Volver a confirmado</button>
            )}
            {!editandoNotas && (
              <button onClick={() => setEditandoNotas(true)} className="boton px-2.5 py-1.5 text-xs text-slate-500 hover:text-marca-600"><StickyNote size={14} /> Nota</button>
            )}
          </div>
        </div>
      </div>

      {reprogramando && <ReprogramarModal turno={turno} onCerrar={() => setReprogramando(false)} />}
    </div>
  )
}
