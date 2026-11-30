// Mapa de pantallas. Dos mundos:
//   /reservar  -> página pública donde el CLIENTE saca su turno
//   /panel     -> interfaz de la PELUQUERÍA (pide clave)
import { Routes, Route, Navigate } from 'react-router-dom'
import RutaProtegida from './components/RutaProtegida'
import PanelLayout from './components/PanelLayout'
import Avisos from './components/Avisos'
import DemoInicio from './pages/DemoInicio'
import { ES_DEMO } from './api'

import Login from './pages/panel/Login'
import Inicio from './pages/panel/Inicio'
import Calendario from './pages/panel/Calendario'
import Turnos from './pages/panel/Turnos'
import Servicios from './pages/panel/Servicios'
import Ganancias from './pages/panel/Ganancias'
import Configuracion from './pages/panel/Configuracion'

import Reservar from './pages/publico/Reservar'
import Confirmacion from './pages/publico/Confirmacion'

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={ES_DEMO ? <DemoInicio /> : <Navigate to="/panel" replace />} />

        {/* Cliente */}
        <Route path="/reservar" element={<Reservar />} />
        <Route path="/reservar/turno/:codigo" element={<Confirmacion />} />

        {/* Peluquería */}
        <Route path="/panel/login" element={<Login />} />
        <Route path="/panel" element={<RutaProtegida><PanelLayout /></RutaProtegida>}>
          <Route index element={<Inicio />} />
          <Route path="calendario" element={<Calendario />} />
          <Route path="turnos" element={<Turnos />} />
          <Route path="servicios" element={<Servicios />} />
          <Route path="ganancias" element={<Ganancias />} />
          <Route path="configuracion" element={<Configuracion />} />
        </Route>

        <Route path="*" element={<Navigate to="/panel" replace />} />
      </Routes>
      <Avisos />
    </>
  )
}
