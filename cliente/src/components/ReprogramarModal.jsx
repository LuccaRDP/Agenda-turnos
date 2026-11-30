// Mover un turno a otra fecha/hora, mirando solo los horarios que quedan libres.
import { useState } from 'react'
import { ArrowRight, Send } from 'lucide-react'
import Modal from './Modal'
import SelectorHoras from './SelectorHoras'
import { useTurnos } from '../stores/useTurnos'
import { useConfig } from '../stores/useConfig'
import { avisar } from '../stores/useAvisos'
import { fechaLarga, hoy } from '../utils/fechas'
import { linkWhatsapp, linkInstagram } from '../utils/mensajes'

export default function ReprogramarModal({ turno, onCerrar }) {
  const reprogramar = useTurnos((s) => s.reprogramar)
  const general = useConfig((s) => s.general)
  const [fecha, setFecha] = useState(turno.fecha < hoy() ? hoy() : turno.fecha)
  const [hora, setHora] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [listo, setListo] = useState(false)

  async function confirmar() {
    setGuardando(true)
    try {
      await reprogramar(turno.id, fecha, hora)
      setListo(true)
    } catch (e) {
      avisar(e.message, 'error')
    } finally {
      setGuardando(false)
    }
  }

  // Después de reprogramar, ofrecemos avisarle al cliente el nuevo horario
  const mensaje = `¡Hola ${turno.cliente_nombre.split(' ')[0]}! Tu turno en ${general?.nombre || 'la peluquería'} quedó reprogramado para el ${fechaLarga(fecha).toLowerCase()} a las ${hora}. Código: ${turno.codigo}. ¡Te esperamos!`
  const porInstagram = turno.canal === 'instagram' && turno.cliente_instagram
  const linkChat = porInstagram ? linkInstagram(turno.cliente_instagram) : linkWhatsapp(turno.cliente_telefono, mensaje)
  function alAvisar() {
    if (porInstagram) {
      navigator.clipboard?.writeText(mensaje).catch(() => {})
      avisar('Mensaje copiado: pegalo en el chat de Instagram')
    }
    onCerrar()
  }

  if (listo) {
    return (
      <Modal titulo="Turno reprogramado" subtitulo={`${turno.codigo} · ${turno.cliente_nombre}`} onCerrar={onCerrar}>
        <p className="text-sm text-slate-600">Nuevo horario: <b>{fechaLarga(fecha)} a las {hora}</b>.</p>
        <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{mensaje}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button className="boton-suave" onClick={onCerrar}>Listo</button>
          <a className="boton-principal" href={linkChat} target="_blank" rel="noreferrer" onClick={alAvisar}><Send size={16} /> Avisar al cliente</a>
        </div>
      </Modal>
    )
  }

  return (
    <Modal titulo="Reprogramar turno" subtitulo={`${turno.codigo} · ${turno.cliente_nombre} · ${turno.servicio_nombre}`} onCerrar={onCerrar}>
      <div className="mb-4 flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm">
        <span className="text-slate-500">Ahora:</span>
        <b className="text-slate-800">{fechaLarga(turno.fecha)} · {turno.hora}</b>
        {hora && <><ArrowRight size={16} className="text-marca-500" /><b className="text-marca-600">{fechaLarga(fecha)} · {hora}</b></>}
      </div>

      <label className="etiqueta">Nueva fecha</label>
      <input type="date" className="campo mb-4" min={hoy()} value={fecha} onChange={(e) => { setFecha(e.target.value); setHora('') }} />

      <label className="etiqueta">Horarios libres</label>
      <SelectorHoras fecha={fecha} duracion={turno.duracion_min} excluir={turno.id} valor={hora} onElegir={setHora} />

      <div className="mt-6 flex justify-end gap-2">
        <button className="boton-suave" onClick={onCerrar}>Cancelar</button>
        <button className="boton-principal" disabled={!hora || guardando} onClick={confirmar}>
          {guardando ? 'Guardando…' : 'Confirmar cambio'}
        </button>
      </div>
    </Modal>
  )
}
