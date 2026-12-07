import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function CrearCuenta() {
  const { crearCuenta } = useAuth();
  const navigate = useNavigate();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(event) {
    event.preventDefault();
    setError('');
    if (password !== confirmacion) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setEnviando(true);
    try {
      await crearCuenta(nombre, correo, password);
      navigate('/tours', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return <section className="login-panel">
    <span className="eyebrow">Únete a la comunidad</span>
    <h1 className="page-title">Crear una cuenta</h1>
    <p>Regístrate para reservar experiencias. La gestión de tours está reservada a la cuenta administradora.</p>
    {error && <div className="alert alert-danger" role="alert">{error}</div>}
    <form className="row g-3" onSubmit={enviar}>
      <div className="col-12">
        <label className="form-label" htmlFor="cuenta-nombre">Nombre completo</label>
        <input className="form-control" id="cuenta-nombre" autoComplete="name" minLength="3"
          value={nombre} onChange={event => setNombre(event.target.value)} required />
      </div>
      <div className="col-12">
        <label className="form-label" htmlFor="cuenta-correo">Correo electrónico</label>
        <input className="form-control" id="cuenta-correo" type="email" autoComplete="email"
          value={correo} onChange={event => setCorreo(event.target.value)} required />
      </div>
      <div className="col-12">
        <label className="form-label" htmlFor="cuenta-password">Contraseña</label>
        <input className="form-control" id="cuenta-password" type="password" autoComplete="new-password"
          minLength="8" value={password} onChange={event => setPassword(event.target.value)} required />
        <small className="form-text text-light">Usa al menos 8 caracteres.</small>
      </div>
      <div className="col-12">
        <label className="form-label" htmlFor="cuenta-confirmacion">Confirmar contraseña</label>
        <input className="form-control" id="cuenta-confirmacion" type="password" autoComplete="new-password"
          minLength="8" value={confirmacion} onChange={event => setConfirmacion(event.target.value)} required />
      </div>
      <div className="col-12">
        <button className="btn btn-primary btn-lg w-100" type="submit" disabled={enviando}>
          {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
        </button>
      </div>
    </form>
    <p className="mt-3 mb-0">¿Ya tienes cuenta? <Link to="/login" className="link-arrow">Inicia sesión</Link></p>
  </section>;
}
