// Ganancias: comparación entre meses, cortes por día y qué servicio deja más plata.
// Solo cuentan los turnos marcados como "Hecho".
import { useEffect, useState } from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts'
import { ChevronLeft, ChevronRight, Wallet, Scissors, Receipt, UserX } from 'lucide-react'
import Encabezado from '../../components/Encabezado'
import TarjetaDato from '../../components/TarjetaDato'
import { api } from '../../api'
import { mesActual, sumarMeses, nombreMes, mesCorto, plata, variacion, fechaCorta, fechaLarga } from '../../utils/fechas'

const AZUL = '#1f51ff'
const AZUL_SUAVE = '#bdd0ff'

// Recuadro que aparece al pasar el mouse por una barra
function Globo({ active, payload, titulo }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="rounded-xl bg-tinta px-3.5 py-2.5 text-xs text-white shadow-xl">
      <p className="mb-1 font-semibold text-slate-300">{titulo(d)}</p>
      <p className="numeros text-sm font-bold">{plata(d.ingresos)}</p>
      <p className="numeros text-slate-300">{d.cortes} cortes</p>
    </div>
  )
}

const ejePlata = (v) => (v >= 1000000 ? `$${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${v}`)

export default function Ganancias() {
  const [mes, setMes] = useState(mesActual())
  const [comparar, setComparar] = useState(sumarMeses(mesActual(), -1))
  const [meses, setMeses] = useState([])
  const [detalle, setDetalle] = useState(null)
  const [verPor, setVerPor] = useState('ingresos') // gráfico por día: ingresos o cortes

  useEffect(() => { api('/panel/estadisticas/meses?cantidad=12').then(setMeses).catch(() => {}) }, [])
  useEffect(() => { api(`/panel/estadisticas/mes?mes=${mes}`).then(setDetalle).catch(() => {}) }, [mes])

  if (!detalle) return <p className="text-slate-400">Cargando…</p>

  const { totales, anterior } = detalle
  // Si el mes a comparar es el mismo que el elegido, usamos el anterior
  const comp = comparar === mes ? sumarMeses(mes, -1) : comparar
  const datoComparado = meses.find((m) => m.mes === comp)
  const datoElegido = meses.find((m) => m.mes === mes) || { mes, ...totales }
  const totalServicios = detalle.porServicio.reduce((s, x) => s + x.ingresos, 0)
  const diasConCortes = detalle.porDia.filter((d) => d.cortes > 0)

  return (
    <>
      <Encabezado titulo="Ganancias" subtitulo="Calculadas con los turnos marcados como hechos">
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
          <button onClick={() => setMes(sumarMeses(mes, -1))} className="grid size-8 place-items-center rounded-lg hover:bg-slate-100"><ChevronLeft size={18} /></button>
          <span className="min-w-36 text-center text-sm font-bold text-slate-800">{nombreMes(mes)}</span>
          <button onClick={() => setMes(sumarMeses(mes, 1))} disabled={mes >= mesActual()} className="grid size-8 place-items-center rounded-lg hover:bg-slate-100 disabled:opacity-30"><ChevronRight size={18} /></button>
        </div>
      </Encabezado>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TarjetaDato destacada titulo="Ganancia del mes" icono={Wallet} valor={plata(totales.ingresos)}
          cambio={variacion(totales.ingresos, anterior.ingresos)} detalle={mes === mesActual() ? `mes en curso · vs. ${nombreMes(anterior.mes, false).toLowerCase()} completo` : `vs. ${nombreMes(anterior.mes, false).toLowerCase()}`} />
        <TarjetaDato titulo="Cortes realizados" icono={Scissors} valor={totales.cortes}
          cambio={variacion(totales.cortes, anterior.cortes)} detalle={`${anterior.cortes} el mes anterior`} />
        <TarjetaDato titulo="Ticket promedio" icono={Receipt} valor={plata(totales.ticketPromedio)}
          cambio={variacion(totales.ticketPromedio, anterior.ticketPromedio)} detalle="por cliente" />
        <TarjetaDato titulo="No vinieron / cancelaron" icono={UserX} valor={totales.ausentes + totales.cancelados}
          detalle={`${totales.ausentes} ausentes · ${totales.cancelados} cancelados`} />
      </div>

      {/* Últimos 12 meses */}
      <section className="tarjeta mt-6 p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-bold text-slate-900">Ganancia por mes</h2>
            <p className="text-xs text-slate-500">Últimos 12 meses · tocá una barra para ver ese mes</p>
          </div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={meses} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barCategoryGap="22%">
              <CartesianGrid vertical={false} stroke="#eef1f6" />
              <XAxis dataKey="mes" tickFormatter={mesCorto} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
              <YAxis tickFormatter={ejePlata} tickLine={false} axisLine={false} width={52} tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip cursor={{ fill: '#f1f5fe' }} content={<Globo titulo={(d) => nombreMes(d.mes)} />} />
              <Bar dataKey="ingresos" radius={[4, 4, 0, 0]} onClick={(d) => setMes(d.mes)} className="cursor-pointer">
                {meses.map((m) => <Cell key={m.mes} fill={m.mes === mes ? AZUL : AZUL_SUAVE} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* Por día */}
        <section className="tarjeta p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-bold text-slate-900">Día por día</h2>
              <p className="text-xs text-slate-500">{nombreMes(mes)}</p>
            </div>
            <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
              {[['ingresos', 'Plata'], ['cortes', 'Cortes']].map(([v, t]) => (
                <button key={v} onClick={() => setVerPor(v)} className={`rounded-md px-3 py-1.5 ${verPor === v ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>{t}</button>
              ))}
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={detalle.porDia} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barCategoryGap="18%">
                <CartesianGrid vertical={false} stroke="#eef1f6" />
                <XAxis dataKey="fecha" tickFormatter={(f) => Number(f.slice(8))} tickLine={false} axisLine={false} interval={1} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tickFormatter={verPor === 'ingresos' ? ejePlata : undefined} allowDecimals={false} tickLine={false} axisLine={false} width={verPor === 'ingresos' ? 52 : 32} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip cursor={{ fill: '#f1f5fe' }} content={<Globo titulo={(d) => fechaLarga(d.fecha)} />} />
                <Bar dataKey={verPor} fill={AZUL} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Por servicio */}
        <section className="tarjeta p-5 sm:p-6">
          <h2 className="font-bold text-slate-900">Por servicio</h2>
          <p className="mb-5 text-xs text-slate-500">Qué deja más plata este mes</p>
          {detalle.porServicio.length === 0 && <p className="text-sm text-slate-400">Sin cortes registrados.</p>}
          <ul className="space-y-4">
            {detalle.porServicio.map((s) => {
              const parte = totalServicios ? Math.round((s.ingresos / totalServicios) * 100) : 0
              return (
                <li key={s.servicio}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-semibold text-slate-800">{s.servicio}</span>
                    <span className="numeros font-bold text-slate-900">{plata(s.ingresos)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-marca-500" style={{ width: `${parte}%` }} />
                  </div>
                  <p className="numeros mt-1 text-xs text-slate-500">{s.cortes} cortes · {parte}% del total</p>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1.6fr]">
        {/* Comparar dos meses */}
        <section className="tarjeta p-5 sm:p-6">
          <h2 className="font-bold text-slate-900">Comparar meses</h2>
          <p className="mb-4 text-xs text-slate-500">{nombreMes(mes)} contra el mes que elijas</p>
          <select className="campo mb-5" value={comp} onChange={(e) => setComparar(e.target.value)}>
            {meses.filter((m) => m.mes !== mes).map((m) => <option key={m.mes} value={m.mes}>{nombreMes(m.mes)}</option>)}
          </select>
          {datoComparado && (
            <table className="numeros w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
                  <th className="pb-2 font-semibold"></th>
                  <th className="pb-2 text-right font-semibold">{mesCorto(mes)}</th>
                  <th className="pb-2 text-right font-semibold">{mesCorto(comp)}</th>
                  <th className="pb-2 text-right font-semibold">Dif.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[['Ganancia', 'ingresos', plata], ['Cortes', 'cortes', (v) => v], ['Ticket prom.', 'ticketPromedio', plata], ['No vinieron', 'ausentes', (v) => v]].map(([t, campo, fmt]) => {
                  const dif = variacion(datoElegido[campo], datoComparado[campo])
                  const bueno = campo === 'ausentes' ? dif <= 0 : dif >= 0
                  return (
                    <tr key={campo}>
                      <td className="py-2.5 text-slate-500">{t}</td>
                      <td className="py-2.5 text-right font-bold text-slate-900">{fmt(datoElegido[campo])}</td>
                      <td className="py-2.5 text-right text-slate-600">{fmt(datoComparado[campo])}</td>
                      <td className={`py-2.5 text-right font-bold ${dif === null ? 'text-slate-400' : bueno ? 'text-emerald-600' : 'text-red-600'}`}>
                        {dif === null ? '—' : `${dif > 0 ? '+' : ''}${dif}%`}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </section>

        {/* Registro diario */}
        <section className="tarjeta overflow-hidden">
          <div className="p-5 pb-3 sm:px-6">
            <h2 className="font-bold text-slate-900">Registro de cortes por día</h2>
            <p className="text-xs text-slate-500">{diasConCortes.length} días trabajados · {totales.cortes} cortes</p>
          </div>
          <div className="max-h-80 overflow-y-auto">
            <table className="numeros w-full text-sm">
              <thead className="sticky top-0 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-6 py-2 font-semibold">Día</th>
                  <th className="px-6 py-2 text-right font-semibold">Cortes</th>
                  <th className="px-6 py-2 text-right font-semibold">Ganancia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {diasConCortes.map((d) => (
                  <tr key={d.fecha} className="hover:bg-marca-50/40">
                    <td className="px-6 py-2.5 text-slate-700">{fechaLarga(d.fecha)} <span className="text-slate-400">({fechaCorta(d.fecha)})</span></td>
                    <td className="px-6 py-2.5 text-right font-semibold text-slate-800">{d.cortes}</td>
                    <td className="px-6 py-2.5 text-right font-bold text-slate-900">{plata(d.ingresos)}</td>
                  </tr>
                ))}
                {diasConCortes.length === 0 && <tr><td colSpan={3} className="px-6 py-6 text-center text-slate-400">Sin cortes registrados este mes.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  )
}
