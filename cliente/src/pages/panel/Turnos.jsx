// Lista de turnos con filtros (hoy, mañana, semana...) y buscador por ID, nombre o teléfono.
import { useEffect, useState } from 'react'
import { Search, Plus } from 'lucide-react'
import Encabezado from '../../components/Encabezado'
import TarjetaTurno from '../../components/TarjetaTurno'
import NuevoTurnoModal from '../../components/NuevoTurnoModal'
import { api } from '../../api'
import { useTurnos } from '../../stores/useTurnos'
import { hoy, sumarDias, fechaLarga } from '../../utils/fechas'

const RANGOS = {
  hoy: { texto: 'Hoy', desde: () => hoy(), hasta: () => hoy() },
  manana: { texto: 'Mañana', desde: () => sumarDias(hoy(), 1), hasta: () => sumarDias(hoy(), 1) },
  semana: { texto: 'Próximos 7 días', desde: () => hoy(), hasta: () => sumarDias(hoy(), 7) },
  mes: { texto: 'Próximos 30 días', desde: () => hoy(), hasta: () => sumarDias(hoy(), 30) },
  pasados: { texto: 'Últimos 7 días', desde: () => sumarDias(hoy(), -7), hasta: () => sumarDias(hoy(), -1) },
}
const ESTADOS = [['todos', 'Todos'], ['confirmado', 'Confirmados'], ['completado', 'Hechos'], ['ausente', 'No vinieron'], ['cancelado', 'Cancelados']]

export default function Turnos() {
  const [rango, setRango] = useState('semana')
  const [estado, setEstado] = useState('todos')
  const [busqueda, setBusqueda] = useState('')
  const [turnos, setTurnos] = useState([])
  const [nuevo, setNuevo] = useState(false)
  const cambios = useTurnos((s) => s.cambios)

  useEffect(() => {
    // Si hay algo escrito, buscamos; si no, mostramos el rango elegido.
    // El setTimeout espera a que dejes de escribir para no pedir en cada letra.
    const espera = setTimeout(() => {
      const ruta = busqueda.trim()
        ? `/panel/turnos/buscar?q=${encodeURIComponent(busqueda.trim())}`
        : `/panel/turnos?desde=${RANGOS[rango].desde()}&hasta=${RANGOS[rango].hasta()}`
      api(ruta).then(setTurnos).catch(() => setTurnos([]))
    }, 250)
    return () => clearTimeout(espera)
  }, [rango, busqueda, cambios])

  const filtrados = turnos.filter((t) => estado === 'todos' || t.estado === estado)

  // Agrupamos por fecha para mostrar un título por día
  const porDia = filtrados.reduce((grupos, t) => {
    (grupos[t.fecha] ||= []).push(t)
    return grupos
  }, {})

  return (
    <>
      <Encabezado titulo="Turnos" subtitulo="Cada turno tiene su ID único, los datos del cliente y por dónde se comunicó">
        <button className="boton-principal" onClick={() => setNuevo(true)}><Plus size={16} /> Cargar turno</button>
      </Encabezado>

      <div className="tarjeta mb-6 space-y-4 p-4">
        <div className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="campo pl-10" placeholder="Buscar por ID (T-…), nombre o teléfono" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!busqueda && Object.entries(RANGOS).map(([clave, r]) => (
            <button key={clave} onClick={() => setRango(clave)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${rango === clave ? 'bg-tinta text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              {r.texto}
            </button>
          ))}
          <select className="campo ml-auto w-auto py-1.5" value={estado} onChange={(e) => setEstado(e.target.value)}>
            {ESTADOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </div>
      </div>

      {filtrados.length === 0 ? (
        <div className="tarjeta p-10 text-center text-slate-500">No hay turnos para mostrar.</div>
      ) : (
        <div className="space-y-7">
          {Object.entries(porDia).map(([fecha, lista]) => (
            <section key={fecha}>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-500">
                {fechaLarga(fecha)} {fecha === hoy() && <span className="rounded-full bg-marca-500 px-2 py-0.5 text-[10px] text-white">HOY</span>}
                <span className="font-medium normal-case text-slate-400">· {lista.length} turnos</span>
              </h2>
              <div className="grid gap-3 lg:grid-cols-2">{lista.map((t) => <TarjetaTurno key={t.id} turno={t} />)}</div>
            </section>
          ))}
        </div>
      )}

      {nuevo && <NuevoTurnoModal onCerrar={() => setNuevo(false)} />}
    </>
  )
}
