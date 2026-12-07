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

function RequiereSesion({ children }) {
  const { sesion } = useAuth();
  const location = useLocation();
  return sesion ? children : <Navigate to="/login" replace state={{ from: location.pathname }} />;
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
          <Route path="/mis-reservas" element={<MisReservas />} />
          <Route path="/nuevo" element={<RequiereSesion><NuevoTour /></RequiereSesion>} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>
      <PiePagina />
    </AuthProvider>
  </BrowserRouter>;
}
