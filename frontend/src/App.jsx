import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import Encabezado from './components/Encabezado.jsx';
import PiePagina from './components/PiePagina.jsx';
import Inicio from './pages/Inicio.jsx';
import Tours from './pages/Tours.jsx';
import DetalleTour from './pages/DetalleTour.jsx';
import Reserva from './pages/Reserva.jsx';
import NuevoTour from './pages/NuevoTour.jsx';
import NoEncontrada from './pages/NoEncontrada.jsx';
import MisReservas from './pages/MisReservas.jsx';
import Login from './pages/Login.jsx';
import CrearCuenta from './pages/CrearCuenta.jsx';
import AdminPanel from './pages/AdminPanel.jsx';
import EditarTour from './pages/EditarTour.jsx';

function RequiereSesion({ children }) {
  const { sesion } = useAuth();
  const location = useLocation();
  return sesion ? children : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}

function RequiereRol({ rol, children }) {
  const { sesion } = useAuth();
  const location = useLocation();
  if (!sesion) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return sesion.usuario?.rol === rol ? children : <Navigate to="/tours" replace />;
}

export default function App() {
  return <BrowserRouter>
    <AuthProvider>
      <Encabezado />
      <main id="contenido-principal" className="container py-4 py-md-5">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/tours" element={<Tours />} />
          <Route path="/tour/:id" element={<DetalleTour />} />
          <Route path="/reserva/:id" element={<RequiereSesion><Reserva /></RequiereSesion>} />
          <Route path="/mis-reservas" element={<RequiereSesion><MisReservas /></RequiereSesion>} />
          <Route path="/nuevo" element={<RequiereRol rol="administrador"><NuevoTour /></RequiereRol>} />
          <Route path="/admin" element={<RequiereRol rol="administrador"><AdminPanel /></RequiereRol>} />
          <Route path="/admin/tours/:id/editar" element={<RequiereRol rol="administrador"><EditarTour /></RequiereRol>} />
          <Route path="/login" element={<Login />} />
          <Route path="/crear-cuenta" element={<CrearCuenta />} />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>
      <PiePagina />
    </AuthProvider>
  </BrowserRouter>;
}
