// Portada de la DEMO publicada: elegís qué interfaz ver. En el sistema real no aparece.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Zap, LayoutDashboard, CalendarCheck, ArrowRight, RotateCcw } from 'lucide-react'

export default function DemoInicio() {
  const [reiniciado, setReiniciado] = useState(false)

  async function reiniciar() {
    const { reiniciarDemo } = await import('../demo/servidorDemo')
    await reiniciarDemo()
    setReiniciado(true)
  }

  const Opcion = ({ a, icono: Icono, titulo, texto, extra }) => (
    <Link to={a} className="group flex items-start gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-marca-400 hover:bg-white/10">
      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-marca-500 text-white"><Icono size={22} /></span>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-white">{titulo}</p>
        <p className="mt-0.5 text-sm text-slate-400">{texto}</p>
        {extra}
      </div>
      <ArrowRight className="mt-3 shrink-0 text-slate-500 transition group-hover:translate-x-1 group-hover:text-marca-400" />
    </Link>
  )

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-tinta px-4 py-10">
      <div className="pointer-events-none absolute -top-40 left-1/2 size-[560px] -translate-x-1/2 rounded-full bg-marca-500/30 blur-[120px]" />
      <div className="relative w-full max-w-lg">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-2xl bg-marca-500 shadow-[0_0_32px] shadow-marca-500/60">
            <Zap size={24} className="fill-white text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white">Sistema de turnos para peluquerías</h1>
            <p className="text-sm text-slate-400">Demo de SolvUp · datos de ejemplo</p>
          </div>
        </div>
        <div className="space-y-3">
          <Opcion a="/panel" icono={LayoutDashboard} titulo="Panel de la peluquería" texto="Calendario, turnos, recordatorios, precios y ganancias"
            extra={<p className="mt-2 inline-block rounded-md bg-white/10 px-2 py-1 font-mono text-xs text-marca-200">Clave: peluqueria123</p>} />
          <Opcion a="/reservar" icono={CalendarCheck} titulo="Página de reservas del cliente" texto="Lo que ve el cliente cuando le mandan el link" />
        </div>
        <button onClick={reiniciar} className="mt-6 flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white">
          <RotateCcw size={15} /> {reiniciado ? 'Datos de ejemplo restaurados' : 'Restaurar los datos de ejemplo'}
        </button>
        <p className="mt-4 text-xs text-slate-500">Los cambios se comparten entre tus dispositivos: lo que configures en el panel lo ve la página de reservas.</p>
      </div>
    </div>
  )
}
