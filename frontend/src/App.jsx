import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import PuntoVenta from './pages/puntoVenta/PuntoVenta'
import Inventario from './pages/inventario/Inventario'
import Contabilidad from './pages/contabilidad/Contabilidad'
import Login from './pages/Login'
import Configuracion from './pages/Configuracion'
import Deudas from './pages/Deudas/Deudas'

export default function App() {
  const [estaAutenticado, setEstaAutenticado] = useState(
    () => Boolean(localStorage.getItem('access_token'))
  )

  if (!estaAutenticado) {
    return <Login setEstaAutenticado={setEstaAutenticado} />
  }

  return (
    <BrowserRouter>
      <Layout setEstaAutenticado={setEstaAutenticado}>
        <Routes>
          <Route path="/" element={<PuntoVenta />} />
          <Route path="/inventario" element={<Inventario />} />
          <Route path="/contabilidad" element={<Contabilidad />} />
          <Route path="/configuracion" element={<Configuracion />} />
          <Route path="/deudas" element={<Deudas />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
