import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';

const API = 'http://localhost:3000';

function ReservaCard({ reserva, onCancelar }) {
  return <article className="reservation-card">
    <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
      <div><span className="eyebrow">Código de reserva</span><h2 className="h4 page-title mb-1">#{reserva.id} · {reserva.tourNombre}</h2></div>
      <span className="reservation-status">{reserva.estado === 'cancelada' ? 'Cancelada' : reserva.pagado ? 'Pagado' : 'Pendiente de pago'}</span>
    </div>
    <div className="reservation-details">
      <p><strong>Viajero:</strong> {reserva.nombre}</p><p><strong>Correo:</strong> {reserva.correo}</p>
      <p><strong>Fecha:</strong> {reserva.fecha}</p><p><strong>Personas:</strong> {reserva.personas}</p>
      <p><strong>Total:</strong> ${Number(reserva.total).toFixed(2)}</p>
    </div>
    {reserva.estado !== 'cancelada' && <button className="btn btn-outline-danger" type="button" onClick={() => onCancelar(reserva)}>
      Cancelar reserva
    </button>}
  </article>;
}

export default function MisReservas() {
  const { sesion } = useAuth();
  const [reservas, setReservas] = useState([]);
  const [id, setId] = useState('');
  const [resultado, setResultado] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState(false);
  const [cargando, setCargando] = useState(true);

  const cargarReservas = useCallback(async () => {
    setCargando(true);
    try {
      const response = await fetch(`${API}/reservas`, {
        headers: { Authorization: 'Bearer ' + sesion.token }
      });
      if (!response.ok) throw new Error('No se pudieron cargar las reservas.');
      setReservas(await response.json());
      setMensaje('');
    } catch (err) {
      setMensaje(err.message || 'No se pudo conectar con el servidor.');
      setError(true);
    } finally { setCargando(false); }
  }, [sesion.token]);

  useEffect(() => { cargarReservas(); }, [cargarReservas]);

  async function cancelar(reserva) {
    if (!window.confirm(`¿Cancelar la reserva #${reserva.id}? Se devolverán los cupos al tour.`)) return;
    try {
      const response = await fetch(`${API}/reservas/${reserva.id}`, {
        method: 'DELETE', headers: { Authorization: 'Bearer ' + sesion.token }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.mensaje || 'No se pudo cancelar la reserva.');
      setReservas(actuales => actuales.map(item => item.id === data.id ? data : item));
      setResultado(actual => actual?.id === data.id ? data : actual);
      setMensaje('La reserva se canceló correctamente.');
      setError(false);
    } catch (err) {
      setMensaje(err.message || 'No se pudo cancelar la reserva.');
      setError(true);
    }
  }

  async function consultar(e) {
    e.preventDefault(); setMensaje(''); setResultado(null); setError(false);
    try {
      const response = await fetch(`${API}/reservas/${encodeURIComponent(id.trim())}`, {
        headers: { Authorization: 'Bearer ' + sesion.token }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.mensaje || 'No se encontró la reserva.');
      setResultado(data);
    } catch (err) {
      setMensaje(err.message || 'No se pudo consultar la reserva.'); setError(true);
    }
  }

  return <section>
    <span className="eyebrow">Tu viaje, a mano</span>
    <h1 className="page-title">Mis reservas</h1>
    <p className="text-secondary">Consulta con el código de reserva o revisa las reservas registradas durante esta sesión.</p>
    <div className="search-box mb-4">
      <h2 className="h5 page-title">Consultar por código</h2>
      <form className="d-flex flex-column flex-sm-row gap-2" onSubmit={consultar}>
        <label className="visually-hidden" htmlFor="reserva-id">Código de reserva</label>
        <input id="reserva-id" className="form-control" type="number" min="1" step="1" value={id} onChange={e => setId(e.target.value)} placeholder="Ej. 1" required />
        <button className="btn btn-primary flex-shrink-0" type="submit">Consultar reserva</button>
      </form>
      {mensaje && <p className={`alert alert-${error ? 'warning' : 'success'} mt-3 mb-0`} role="alert">{mensaje}</p>}
      {resultado && <div className="mt-3"><ReservaCard reserva={resultado} onCancelar={cancelar} /></div>}
    </div>
    <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
      <h2 className="h3 page-title mb-0">Reservas registradas</h2>
      <button className="btn btn-outline-secondary" type="button" onClick={cargarReservas} disabled={cargando}>Actualizar</button>
    </div>
    {cargando ? <p aria-live="polite">Cargando reservas...</p> : reservas.length === 0
      ? <div className="empty-state"><span aria-hidden="true">🧭</span><h3 className="h5">Todavía no hay reservas</h3><p>Cuando reserves un tour, aparecerá aquí con su código de consulta.</p></div>
      : <div className="reservation-list">{reservas.map(reserva => <ReservaCard key={reserva.id} reserva={reserva} onCancelar={cancelar} />)}</div>}
  </section>;
}
