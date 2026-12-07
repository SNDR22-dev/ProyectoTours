import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

const API = 'http://localhost:3000';

export default function AdminPanel() {
  const { sesion } = useAuth();
  const [tours, setTours] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const headers = { Authorization: 'Bearer ' + sesion.token };
      const [respuestaTours, respuestaReservas] = await Promise.all([
        fetch(API + '/tours', { headers }),
        fetch(API + '/reservas', { headers })
      ]);
      if (!respuestaTours.ok || !respuestaReservas.ok) throw new Error('No se pudo cargar la información administrativa.');
      setTours(await respuestaTours.json());
      setReservas(await respuestaReservas.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, [sesion.token]);

  useEffect(() => { cargar(); }, [cargar]);

  async function cambiarPago(reserva) {
    setError('');
    try {
      const response = await fetch(API + '/reservas/' + reserva.id + '/pago', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + sesion.token
        },
        body: JSON.stringify({ pagado: !reserva.pagado })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.mensaje || 'No se pudo actualizar el pago.');
      setReservas(actuales => actuales.map(item => item.id === data.id ? data : item));
    } catch (err) {
      setError(err.message);
    }
  }

  return <section>
    <span className="eyebrow">Gestión de la agencia</span>
    <h1 className="page-title">Panel de administración</h1>
    <p className="text-secondary">Revisa la disponibilidad, modifica tours y actualiza los pagos de las reservas.</p>
    {error && <div className="alert alert-danger" role="alert">{error}</div>}
    <div className="d-flex flex-wrap gap-2 mb-4">
      <Link to="/nuevo" className="btn btn-primary">Registrar tour</Link>
      <button className="btn btn-outline-secondary" onClick={cargar} disabled={cargando}>Actualizar datos</button>
    </div>

    <div className="section-heading"><h2 className="page-title">Estado de los tours</h2></div>
    {cargando ? <p aria-live="polite">Cargando panel...</p> : <div className="admin-grid mb-5">
      {tours.map(tour => <article className="admin-item" key={tour.id}>
        <div>
          <span className="tag tag-light">{tour.tipo} · {tour.canton}</span>
          <h3 className="h5 card-tour-title mt-2">{tour.nombre}</h3>
          <span className="reservation-status">{tour.cupos > 0 ? 'Disponible' : 'Sin cupos'}</span>
          <p className="mb-1">Precio: <strong>${Number(tour.precio).toFixed(2)}</strong></p>
          <p className="mb-0">Cupos disponibles: <strong>{tour.cupos}</strong></p>
        </div>
        <Link className="btn btn-outline-secondary" to={'/admin/tours/' + tour.id + '/editar'}>Editar tour</Link>
      </article>)}
    </div>}

    <div className="section-heading">
      <h2 className="page-title">Reservas y pagos</h2>
      <p>Marca cada reserva como pagada o pendiente.</p>
    </div>
    {!cargando && reservas.length === 0
      ? <div className="empty-state"><h3 className="h5">No hay reservas todavía</h3></div>
      : <div className="reservation-list">{reservas.map(reserva => <article className="reservation-card" key={reserva.id}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span className="eyebrow">Reserva #{reserva.id}</span>
            <h3 className="h5 card-tour-title mb-1">{reserva.tourNombre}</h3>
            <p className="text-secondary mb-0">{reserva.nombre} · {reserva.correo} · {reserva.fecha} · {reserva.personas} persona(s)</p>
            <strong className="price">${Number(reserva.total).toFixed(2)}</strong>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="reservation-status">{reserva.pagado ? 'Pagado' : 'Pendiente de pago'}</span>
            <button className="btn btn-outline-secondary" onClick={() => cambiarPago(reserva)}>
              Marcar como {reserva.pagado ? 'pendiente' : 'pagado'}
            </button>
          </div>
        </div>
      </article>)}</div>}
  </section>;
}
