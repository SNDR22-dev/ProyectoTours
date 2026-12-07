import { useEffect, useState } from 'react';
import TarjetaTour from '../components/TarjetaTour.jsx';

const API = 'http://localhost:3000';
export default function Tours() {
  const [buscar, setBuscar] = useState(''); 
  const [tours, setTours] = useState([]); 
  const [cargando, setCargando] = useState(true); 
  const [error, setError] = useState('');

  useEffect(() => { 
    setCargando(true); 
    setError(''); 
    fetch(`${API}/tours?buscar=${encodeURIComponent(buscar)}`).then(r => { 
      if(!r.ok) throw new Error(); 
        return r.json(); 
      }).then(setTours).catch(() => setError('No se pudo cargar el listado. Verifica que el servidor esté encendido.')).finally(() => setCargando(false)); }, [buscar]);
  
  return <section>
    <div className="section-heading mb-4"><span className="eyebrow">Catálogo de experiencias</span>
    <h1 className="page-title">Nuestros tours
      </h1>
      <p>Busca por nombre o cantón y elige tu experiencia.</p>
      </div>

    <div className="search-box mb-4">
      <label htmlFor="buscar-tour" className="form-label fw-semibold">Buscar tour o cantón</label>
      <input id="buscar-tour" className="form-control form-control-lg" type="search" placeholder="Ej. Cuicocha, Otavalo..." value={buscar} onChange={e => setBuscar(e.target.value)}/>
    
    </div>
    {cargando && <p aria-live="polite">Cargando tours...</p>}
    {error && <p role="alert" className="alert alert-danger">{error}</p>}
    {!cargando && !error && tours.length === 0 && <p className="alert alert-info">No encontramos tours con esa búsqueda.</p>}
    {!cargando && !error && <div className="row g-3">{tours.map(t => <div className="col-12 col-md-6 col-lg-4" key={t.id}><TarjetaTour tour={t}/></div>)}</div>}
  </section>;
}
