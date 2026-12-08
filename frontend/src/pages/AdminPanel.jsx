import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

const API = 'http://localhost:3000';
const hoy = new Date().toISOString().slice(0, 10);

export default function AdminPanel() {
  const { sesion } = useAuth();
  const [tours, setTours] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [edicion, setEdicion] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const headers = { Authorization: 'Bearer ' + sesion.token };
      const [respuestaTours, respuestaReservas] = await Promise.all([
        fetch(API + '/tours', { headers }),
        fetch(API + '/reservas?todas=true', { headers })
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

  function editar(reserva) {
    setEdicion({
      id: reserva.id, nombre: reserva.nombre, correo: reserva.correo,
      fecha: reserva.fecha, personas: reserva.personas
    });
  }

  async function guardarEdicion(event) {
    event.preventDefault();
    setError('');
    try {
      const response = await fetch(API + '/reservas/' + edicion.id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + sesion.token },
        body: JSON.stringify({ ...edicion, personas: Number(edicion.personas) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.mensaje || 'No se pudo actualizar la reserva.');
      setReservas(actuales => actuales.map(item => item.id === data.id ? data : item));
      setEdicion(null);
    } catch (err) { setError(err.message); }
  }

  async function cancelar(reserva) {
    if (!window.confirm(`¿Cancelar la reserva #${reserva.id}? Se devolverán los cupos al tour.`)) return;
    setError('');
    try {
      const response = await fetch(API + '/reservas/' + reserva.id, {
        method: 'DELETE', headers: { Authorization: 'Bearer ' + sesion.token }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.mensaje || 'No se pudo cancelar la reserva.');
      setReservas(actuales => actuales.map(item => item.id === data.id ? data : item));
      if (edicion?.id === data.id) setEdicion(null);
      await cargar();
    } catch (err) { setError(err.message); }
  }

  async function cambiarPago(reserva) {
    setError('');
    try {
      const response = await fetch(API + '/reservas/' + reserva.id + '/pago', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + sesion.token },
        body: JSON.stringify({ pagado: !reserva.pagado })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.mensaje || 'No se pudo actualizar el pago.');
      setReservas(actuales => actuales.map(item => item.id === data.id ? data : item));
    } catch (err) { setError(err.message); }
  }

  return <section>
    <span className="eyebrow">Gestión de la agencia</span>
    <h1 className="page-title">Panel de administración</h1>
    <p className="text-secondary">Revisa los tours y todas las reservas, modifica sus datos y actualiza pagos.</p>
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
      <p>Aquí aparecen las reservas de todos los usuarios.</p>
    </div>
    {!cargando && reservas.length === 0
      ? <div className="empty-state"><h3 className="h5">No hay reservas todavía</h3></div>
      : <div className="reservation-list">{reservas.map(reserva => <article className="reservation-card" key={reserva.id}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span className="eyebrow">Reserva #{reserva.id} · Cuenta: {reserva.usuarioCorreo}</span>
            <h3 className="h5 card-tour-title mb-1">{reserva.tourNombre}</h3>
            <p className="text-secondary mb-0">Contacto: {reserva.nombre} · {reserva.correo} · {reserva.fecha} · {reserva.personas} persona(s)</p>
            <strong className="price">${Number(reserva.total).toFixed(2)}</strong>
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <span className="reservation-status">{reserva.estado === 'cancelada' ? 'Cancelada' : reserva.pagado ? 'Pagado' : 'Pendiente de pago'}</span>
            {reserva.estado !== 'cancelada' && <>
              <button className="btn btn-outline-secondary" onClick={() => cambiarPago(reserva)}>
                Marcar como {reserva.pagado ? 'pendiente' : 'pagado'}
              </button>
              <button className="btn btn-outline-primary" onClick={() => editar(reserva)}>Modificar</button>
              <button className="btn btn-outline-danger" onClick={() => cancelar(reserva)}>Cancelar</button>
            </>}
          </div>
        </div>
        {edicion?.id === reserva.id && <form className="row g-2 mt-3" onSubmit={guardarEdicion}>
          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor={`res-nombre-${reserva.id}`}>Nombre de contacto</label>
            <input id={`res-nombre-${reserva.id}`} className="form-control" minLength="3" required value={edicion.nombre}
              onChange={e => setEdicion(actual => ({ ...actual, nombre: e.target.value }))} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor={`res-correo-${reserva.id}`}>Correo de contacto</label>
            <input id={`res-correo-${reserva.id}`} className="form-control" type="email" required value={edicion.correo}
              onChange={e => setEdicion(actual => ({ ...actual, correo: e.target.value }))} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor={`res-fecha-${reserva.id}`}>Fecha</label>
            <input id={`res-fecha-${reserva.id}`} className="form-control" type="date" min={hoy} required value={edicion.fecha}
              onChange={e => setEdicion(actual => ({ ...actual, fecha: e.target.value }))} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor={`res-personas-${reserva.id}`}>Personas</label>
            <input id={`res-personas-${reserva.id}`} className="form-control" type="number" min="1" required value={edicion.personas}
              onChange={e => setEdicion(actual => ({ ...actual, personas: e.target.value }))} />
          </div>
          <div className="col-12 d-flex gap-2">
            <button className="btn btn-primary" type="submit">Guardar cambios</button>
            <button className="btn btn-outline-secondary" type="button" onClick={() => setEdicion(null)}>Cerrar</button>
          </div>
        </form>}
      </article>)}</div>}
  </section>;
}
