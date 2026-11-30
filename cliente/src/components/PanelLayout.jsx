// Marco del panel: menú lateral + la página activa (Outlet).
import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard, CalendarDays, ListChecks, Scissors, TrendingUp, Settings, LogOut, ExternalLink, Menu, X, Zap,
} from 'lucide-react'
import { useSesion } from '../stores/useSesion'
import { linkReservas } from '../utils/mensajes'
import { useConfig } from '../stores/useConfig'

const MENU = [
  { a: '/panel', texto: 'Inicio', icono: LayoutDashboard, exacto: true },
  { a: '/panel/calendario', texto: 'Calendario', icono: CalendarDays },
  { a: '/panel/turnos', texto: 'Turnos', icono: ListChecks },
  { a: '/panel/servicios', texto: 'Servicios y precios', icono: Scissors },
  { a: '/panel/ganancias', texto: 'Ganancias', icono: TrendingUp },
  { a: '/panel/configuracion', texto: 'Configuración', icono: Settings },
]

export default function PanelLayout() {
  const salir = useSesion((s) => s.salir)
  const { general, cargar } = useConfig()
  const [menuAbierto, setMenuAbierto] = useState(false)

  useEffect(() => {
    cargar().catch(() => {})
  }, [cargar])

  const menu = (
    <nav className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 pb-6 pt-6">
        <div className="grid size-10 place-items-center rounded-xl bg-marca-500 shadow-[0_0_24px] shadow-marca-500/50">
          <Zap size={20} className="fill-white text-white" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold text-white">{general?.nombre || 'Peluquería'}</p>
          <p className="text-xs text-slate-400">Panel de turnos</p>
        </div>
      </div>

      <div className="flex-1 space-y-1 px-3">
        {MENU.map(({ a, texto, icono: Icono, exacto }) => (
          <NavLink
            key={a}
            to={a}
            end={exacto}
            onClick={() => setMenuAbierto(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-marca-500 text-white shadow-[0_8px_24px_-8px] shadow-marca-500/70'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icono size={18} />
            {texto}
          </NavLink>
        ))}
      </div>

      <div className="space-y-1 border-t border-white/5 p-3">
        <a
          href={linkReservas()}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-marca-300 hover:bg-white/5"
        >
          <ExternalLink size={18} /> Ver página de reservas
        </a>
        <button
          onClick={salir}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white"
        >
          <LogOut size={18} /> Salir
        </button>
      </div>
    </nav>
  )

  return (
    <div className="min-h-screen lg:pl-64">
      {/* Menú fijo en computadora */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-tinta lg:block">{menu}</aside>

      {/* Barra superior en celular */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-tinta px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2 text-white">
          <Zap size={18} className="fill-marca-500 text-marca-500" />
          <span className="font-bold">{general?.nombre || 'Peluquería'}</span>
        </div>
        <button onClick={() => setMenuAbierto(true)} className="text-white"><Menu /></button>
      </header>
      {menuAbierto && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setMenuAbierto(false)}>
          <div className="absolute inset-0 bg-black/50" />
          <aside className="absolute inset-y-0 left-0 w-72 bg-tinta" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setMenuAbierto(false)} className="absolute right-3 top-6 text-slate-400"><X /></button>
            {menu}
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
        <Outlet />
      </main>
    </div>
  )
}
