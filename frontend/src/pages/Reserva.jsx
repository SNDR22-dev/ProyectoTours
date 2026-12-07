import { useEffect, useState } from 'react'; import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

const API='http://localhost:3000';
export default function Reserva(){
 const { sesion } = useAuth();

 const {id}=useParams(); 
 const [tour,setTour]=useState(null); 
 const [nombre,setNombre]=useState(''); 
 const [correo,setCorreo]=useState(''); 
 const [fecha,setFecha]=useState(''); 
 const [personas,setPersonas]=useState('1'); 
 const [mensaje,setMensaje]=useState(''); 
 const [tipoMensaje,setTipoMensaje]=useState('success'); 
 const [cargando,setCargando]=useState(true); 
 const [enviando,setEnviando]=useState(false);

 useEffect(()=>{fetch(`${API}/tours/${id}`).then(r=>{if(!r.ok)throw new Error();return r.json();


 }).then(setTour).catch(()=>setMensaje('No se pudo cargar el tour.')).finally(()=>setCargando(false));},[id]);
 const hoy=new Date().toISOString().slice(0,10); 
 const total=tour?Number(tour.precio)*Number(personas||0):0;

 async function enviar(e){e.preventDefault();
    setMensaje('');
    setEnviando(true);
  try {
  const res=await fetch(`${API}/reservas`,
    {method:'POST',
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+sesion.token},
        body:JSON.stringify({tourId:Number(id),
            nombre,
            correo,
            fecha,
            personas:Number(personas)})});
  const data=await res.json();if(!res.ok)throw new Error(data.mensaje||'No se pudo registrar la reserva.');

  setMensaje(`¡Reserva registrada! Código ${data.reserva.id}. Total a pagar: $${Number(data.reserva.total).toFixed(2)}.`);
  setTipoMensaje('success');
  setNombre('');
  setCorreo('');
  setFecha('');
  setPersonas('1');
  setTour(data.tour);}
  catch(err){
    setMensaje(err.message);
    setTipoMensaje('danger');
    }finally{
        setEnviando(false);
    }}
    
    if(cargando) return <p aria-live="polite">Cargando formulario...</p>;
        if(!tour) return <p role="alert" className="alert alert-warning">{mensaje||'Tour no encontrado.'} <Link to="/tours">Volver</Link></p>;
        return <section className="form-panel">
            <span className="eyebrow">Confirma tu experiencia</span>
                <h1 className="page-title">Reservar: {tour.nombre}
                    </h1>
                    <p>Precio por persona: <strong>${Number(tour.precio).toFixed(2)}</strong> · Cupos actuales: {tour.cupos}</p>
        
        {mensaje&&
        <div role="alert" className={`alert alert-${tipoMensaje}`}>{mensaje}
        </div>}

        <form onSubmit={enviar} className="row g-3" noValidate>
        <div className="col-12">
            <label className="form-label" htmlFor="res-nombre">Nombre completo
                </label>
                <input className="form-control" id="res-nombre" type="text" value={nombre} onChange={e=>setNombre(e.target.value)} required minLength="3" autoComplete="name"/>
                </div>
        <div className="col-12">
            <label className="form-label" htmlFor="res-correo">Correo electrónico</label>
            <input className="form-control" id="res-correo" type="email" value={correo} onChange={e=>setCorreo(e.target.value)} required autoComplete="email"/>
            </div>
        <div className="col-12 col-md-6">
            <label className="form-label" htmlFor="res-fecha">Fecha del tour</label>
            <input className="form-control" id="res-fecha" type="date" min={hoy} value={fecha} onChange={e=>setFecha(e.target.value)} required/>
            </div>
        <div className="col-12 col-md-6">
            <label className="form-label" htmlFor="res-personas">Número de personas (máx. {tour.cupos})</label>
            <input className="form-control" id="res-personas" type="number" min="1" max={tour.cupos} value={personas} onChange={e=>setPersonas(e.target.value)} required/>
            </div>
        <div className="col-12">
            <div className="total-box">
                <span>Total estimado</span>
                <strong>${total.toFixed(2)}
                    </strong>
                    <small>Precio × número de personas</small>
                    </div>
                    </div>
        <div className="col-12 d-flex flex-wrap gap-2">
            <button className="btn btn-primary btn-lg" type="submit" disabled={enviando||tour.cupos<1}>{enviando?'Registrando...':'Confirmar reserva'}</button>
            <Link to={`/tour/${id}`} className="btn btn-outline-secondary btn-lg">Cancelar</Link>
            </div>
        </form>
        </section>;
}
