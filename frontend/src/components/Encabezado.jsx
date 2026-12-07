import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
export default function Encabezado() {
  const { sesion, cerrarSesion } = useAuth();
  return <>
    <header className="site-header">
      <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">
        <Link to="/" className="brand text-decoration-none" aria-label="Rutas Imbabura, ir a inicio">
          <span className="brand-icon" aria-hidden="true">⛰</span>
          <span>Rutas <strong>Imbabura</strong></span>
        </Link>
        <nav aria-label="Navegación principal" className="main-nav">
          <NavLink to="/" end>Inicio</NavLink>
          <NavLink to="/tours">Tours</NavLink>
          {sesion && <NavLink to="/mis-reservas">Mis reservas</NavLink>}
          {sesion?.usuario?.rol === 'administrador' && <NavLink to="/admin">Administración</NavLink>}
          {sesion?.usuario?.rol === 'administrador' && <NavLink to="/nuevo">Registrar tour</NavLink>}
          {sesion
            ? <button type="button" className="nav-session-button" onClick={cerrarSesion}>Cerrar sesión</button>
            : <NavLink to="/login">Iniciar sesión</NavLink>}
        </nav>
      </div>
    </header>
  </>;
}
