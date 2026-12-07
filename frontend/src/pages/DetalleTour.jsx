import { useEffect, useState } from 'react'; import { Link, useParams } from 'react-router-dom';

const API='http://localhost:3000';
const rutaImagen = imagen => imagen?.startsWith('/') ? API + imagen : imagen;
export default function DetalleTour(){
 const {id}=useParams(); const [tour,setTour]=useState(null); 
 const [cargando,setCargando]=useState(true); 
 const [error,setError]=useState('');
 useEffect(()=>{fetch(`${API}/tours/${id}`).then(r=>{if(!r.ok) throw new Error('Tour no encontrado');
  return r.json();

}).then(setTour).catch(e=>setError(e.message==='Tour no encontrado'?e.message:'No se pudo conectar con el servidor.')).finally(()=>setCargando(false));},[id]);
 
if(cargando) 
  return <p aria-live="polite">Cargando información del tour...</p>;

 if(error) 
  return <p role="alert" className="alert alert-warning">{error} <Link to="/tours">Volver a tours</Link></p>;
    return <article className="detail-panel">
  
  <div className="detail-art">
    {tour.imagen
      ? <img className="detail-photo" src={rutaImagen(tour.imagen)} alt={tour.nombre} />
      : <span aria-hidden="true">🌄</span>}
  </div>
  <div 
  className="detail-content"><span className="tag">{tour.tipo} · {tour.canton}
    </span>
      <h1 className="page-title mt-2">{tour.nombre}
        </h1>
        <p className="lead">{tour.descripcion}
        </p>
   <div className="detail-info row g-3 my-4">
    <div className="col-6 col-md-4">
      <div className="info-box">
        <small>Precio por persona</small>
        <strong>${Number(tour.precio).toFixed(2)}
          </strong>
            </div>
              </div>
          
          <div className="col-6 col-md-4">
            <div className="info-box">
              <small>Cupos disponibles</small>
              <strong>{tour.cupos}</strong>
              </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="info-box">
                  <small>Ubicación</small>
                  <strong>{tour.canton}</strong>
                  </div>
                  </div>
                  </div>
   {tour.cupos>0 ? 
   <Link to={`/reserva/${tour.id}`} className="btn btn-primary btn-lg">Reservar este tour</Link>:
   <p className="alert alert-secondary">No hay cupos disponibles por el momento.</p>
   }
   <Link to="/tours" className="btn btn-outline-secondary ms-2">Volver a tours</Link>
  </div>
  </article>;
}
