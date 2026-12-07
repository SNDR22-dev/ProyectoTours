import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

const API = 'http://localhost:3000';
const urlImagen = imagen => imagen?.startsWith('/') ? API + imagen : imagen;

export default function EditarTour() {
  const { id } = useParams();
  const { sesion } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [archivo, setArchivo] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    fetch(API + '/tours/' + id)
      .then(response => {
        if (!response.ok) throw new Error('No se encontró el tour.');
        return response.json();
      })
      .then(tour => {
        setForm({
          nombre: tour.nombre,
          canton: tour.canton,
          tipo: tour.tipo,
          precio: tour.precio,
          cupos: tour.cupos,
          descripcion: tour.descripcion,
          imagen: tour.imagen || ''
        });
        setPreview(urlImagen(tour.imagen || ''));
      })
      .catch(err => setError(err.message));
  }, [id]);

  function cambiar(event) {
    setForm(actual => ({ ...actual, [event.target.name]: event.target.value }));
  }

  async function guardar(event) {
    event.preventDefault();
    setError('');
    setGuardando(true);
    try {
      const imagen = archivo ? await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
        reader.readAsDataURL(archivo);
      }) : form.imagen.trim();
      const response = await fetch(API + '/tours/' + id, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + sesion.token
        },
        body: JSON.stringify({ ...form, precio: Number(form.precio), cupos: Number(form.cupos), imagen })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.mensaje || 'No se pudo guardar el tour.');
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  if (error && !form) return <div className="alert alert-warning" role="alert">{error} <Link to="/admin">Volver</Link></div>;
  if (!form) return <p aria-live="polite">Cargando tour...</p>;

  return <section className="form-panel">
    <span className="eyebrow">Administración</span>
    <h1 className="page-title">Editar tour</h1>
    {error && <div className="alert alert-danger" role="alert">{error}</div>}
    <form className="row g-3" onSubmit={guardar}>
      <div className="col-12">
        <label className="form-label" htmlFor="editar-nombre">Nombre</label>
        <input className="form-control" id="editar-nombre" name="nombre" value={form.nombre} onChange={cambiar} required />
      </div>
      <div className="col-12 col-md-6">
        <label className="form-label" htmlFor="editar-canton">Cantón</label>
        <input className="form-control" id="editar-canton" name="canton" value={form.canton} onChange={cambiar} required />
      </div>
      <div className="col-12 col-md-6">
        <label className="form-label" htmlFor="editar-tipo">Tipo</label>
        <select className="form-select" id="editar-tipo" name="tipo" value={form.tipo} onChange={cambiar}>
          {['Lago', 'Cascada', 'Mercado', 'Montaña', 'Cultura', 'Naturaleza'].map(tipo => <option key={tipo}>{tipo}</option>)}
        </select>
      </div>
      <div className="col-12 col-md-6">
        <label className="form-label" htmlFor="editar-precio">Precio por persona ($)</label>
        <input className="form-control" id="editar-precio" name="precio" type="number" min="0.01" step="0.01" value={form.precio} onChange={cambiar} required />
      </div>
      <div className="col-12 col-md-6">
        <label className="form-label" htmlFor="editar-cupos">Cupos disponibles</label>
        <input className="form-control" id="editar-cupos" name="cupos" type="number" min="0" step="1" value={form.cupos} onChange={cambiar} required />
      </div>
      <div className="col-12">
        <label className="form-label" htmlFor="editar-descripcion">Descripción</label>
        <textarea className="form-control" id="editar-descripcion" name="descripcion" rows="4" value={form.descripcion} onChange={cambiar} required />
      </div>
      <div className="col-12">
        <label className="form-label" htmlFor="editar-imagen-url">Enlace de imagen (opcional)</label>
        <input className="form-control" id="editar-imagen-url" name="imagen" type="text" placeholder="https://ejemplo.com/foto.jpg o /images/foto.jpg" value={form.imagen} onChange={event => {
          cambiar(event);
          setArchivo(null);
          setPreview(urlImagen(event.target.value));
        }} />
      </div>
      <div className="col-12">
        <label className="form-label" htmlFor="editar-imagen-archivo">O selecciona una imagen JPG, PNG o WEBP (máximo 5 MB)</label>
        <input className="form-control" id="editar-imagen-archivo" type="file" accept="image/jpeg,image/png,image/webp" onChange={event => {
          const seleccion = event.target.files?.[0] || null;
          if (seleccion && seleccion.size > 5 * 1024 * 1024) {
            setError('La imagen no puede superar 5 MB.');
            event.target.value = '';
            return;
          }
          setError('');
          setArchivo(seleccion);
          if (seleccion) {
            setForm(actual => ({ ...actual, imagen: '' }));
            setPreview(URL.createObjectURL(seleccion));
          }
        }} />
        {preview && <img className="tour-upload-preview mt-3" src={preview} alt="Vista previa de la imagen del tour" />}
      </div>
      <div className="col-12 d-flex flex-wrap gap-2">
        <button className="btn btn-primary btn-lg" type="submit" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar cambios'}</button>
        <Link to="/admin" className="btn btn-outline-secondary btn-lg">Cancelar</Link>
      </div>
    </form>
  </section>;
}
