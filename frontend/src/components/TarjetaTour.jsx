import { Link } from 'react-router-dom';
const API = 'http://localhost:3000';
const rutaImagen = imagen => imagen?.startsWith('/') ? API + imagen : imagen;
const icons = { Lago: '🌊', 
  Cascada: '💧', 
  Mercado: '🧺', 
  Montaña: '⛰', 
  Cultura: '🎭', 
  Naturaleza: '🌿' 
};
export default function TarjetaTour({ tour }) {
  return <article className="tour-card h-100">

    <div className="tour-art">
      {tour.imagen
        ? <img className="tour-photo" src={rutaImagen(tour.imagen)} alt={tour.nombre} loading="lazy" />
        : <span aria-hidden="true">{icons[tour.tipo] || '🌿'}</span>}
    </div>

    <div className="p-3 p-lg-4 d-flex flex-column h-100">
      <div className="d-flex flex-wrap gap-2 mb-2">
        <span className="tag">{tour.tipo}</span>
        <span className="tag tag-light">{tour.canton}</span>
      </div>

      <h2 className="h5 card-tour-title">{tour.nombre}</h2>
      <p className="text-muted small">{tour.descripcion}</p>
      <div className="mt-auto d-flex justify-content-between align-items-center gap-2 pt-2">
        <div> 
          <strong className="price">${Number(tour.precio).toFixed(2)}</strong>
          <span className="small text-muted"> / persona</span>
          <p className="small mb-0">Cupos: {tour.cupos}</p>
        </div>
        
        <Link className="btn btn-primary" to={`/tour/${tour.id}`}>Ver tour</Link>
      </div>
    </div>
  </article>;
}
