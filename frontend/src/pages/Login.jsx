import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Login() {
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(event) {
    event.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await iniciarSesion(correo, password);
      navigate(location.state?.from || '/tours', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return <section className="login-panel">
    <span className="eyebrow">Bienvenido de vuelta</span>
    <h1 className="page-title">Iniciar sesión</h1>
    <p>Inicia sesión para acceder a las funciones de tu cuenta.</p>
    {error && <div className="alert alert-danger" role="alert">{error}</div>}
    <form className="row g-3" onSubmit={enviar}>
      <div className="col-12">
        <label className="form-label" htmlFor="login-correo">Correo electrónico</label>
        <input className="form-control" id="login-correo" type="email" autoComplete="username"
          value={correo} onChange={event => setCorreo(event.target.value)} required />
      </div>
      <div className="col-12">
        <label className="form-label" htmlFor="login-password">Contraseña</label>
        <input className="form-control" id="login-password" type="password" autoComplete="current-password"
          value={password} onChange={event => setPassword(event.target.value)} required />
      </div>
      <div className="col-12">
        <button className="btn btn-primary btn-lg w-100" disabled={enviando}>
          {enviando ? 'Ingresando...' : 'Ingresar'}
        </button>
      </div>
    </form>
    <p className="login-hint">Cuenta de demostración: <strong>admin@rutasimbabura.com</strong><br />
      Contraseña: <strong>Imbabura123</strong></p>
    <p className="mt-3 mb-0">¿Aún no tienes cuenta? <Link to="/crear-cuenta" className="link-arrow">Crear una cuenta</Link></p>
    <p><Link to="/tours" className="link-arrow">Volver al catálogo</Link></p>
  </section>;
}
