import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import TarjetaTour from '../components/TarjetaTour.jsx';

const API = 'http://localhost:3000';
export default function Inicio() {
  const [tours, setTours] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { fetch(`${API}/tours`).then(r => { if (!r.ok) throw new Error('No se pudo cargar el catálogo.'); 
    return r.json(); 
    }).then(setTours).catch(() => setError('No se pudo conectar con el servidor de tours.'));   
  }, []);
  
  return <>
    <section className="hero-section rounded-4 p-4 p-lg-5 mb-5">
      <div className="hero-copy">
        <span className="eyebrow">Descubre el norte del Ecuador</span>
        <h1>Vive Imbabura<br/>
        <span>con gente local</span>
        </h1>
        <p>Explora lagunas, montañas, mercados y tradiciones. Encuentra tu próxima experiencia en nuestra provincia.</p>
        <Link to="/tours" className="btn btn-primary btn-lg mt-2">Explorar tours</Link>
      </div>
      <div className="hero-landscape" role="img" aria-label="Ilustración decorativa de montañas y lago de Imbabura">
        <span className="sun"/>
        <span className="mountain mountain-back"/>
          <span className="mountain mountain-front"/>
           <span className="lake"/>
              <span className="trail"/>
              </div>

    </section>
    <section aria-labelledby="featured-title">
      <div className="section-heading d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
        <div><span className="eyebrow">Ideas para tu viaje</span> 
          <h2 id="featured-title" className="h2 mb-0">Tours destacados
            </h2> 
            </div>
        <Link to="/tours" className="link-arrow">Ver todos los tours →</Link>
      </div>
      {error && <p role="alert" className="alert alert-warning">{error}</p>}
      <div className="row g-3">{tours.slice(0,3).map(t =>   
        <div className="col-12 col-md-6 col-lg-4" key={t.id}>
          <TarjetaTour tour={t}/></div>)}
      </div>
    </section>
  </>;
}
