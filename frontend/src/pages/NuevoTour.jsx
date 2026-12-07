import { useState } from 'react'; import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
const API='http://localhost:3000';

export default function NuevoTour(){
 const { sesion } = useAuth();
 const [form,setForm]=useState({nombre:'',
    canton:'',
    tipo:'Lago',
    precio:'',
    cupos:'',
    descripcion:''});
    const [mensaje,setMensaje]=useState('');
    const [clase,setClase]=useState('success');
    const [enviando,setEnviando]=useState(false);
    const [archivo,setArchivo]=useState(null);
    const [preview,setPreview]=useState('');
    const [imagenUrl,setImagenUrl]=useState('');

 function cambiar(e){setForm({...form,[e.target.name]:e.target.value});
}
 async function enviar(e){e.preventDefault();setMensaje('');
    setEnviando(true);
    try{
        const imagenArchivo = archivo ? await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
            reader.readAsDataURL(archivo);
        }) : '';
        const imagen = imagenArchivo || imagenUrl.trim();
        const r=await fetch(`${API}/tours`,
            {method:'POST',
                headers:{'Content-Type':'application/json',Authorization:'Bearer '+sesion.token},
                body:JSON.stringify({...form,precio:Number(form.precio),
                    cupos:Number(form.cupos),imagen})});
                    const data=await r.json();
                    if(!r.ok)throw new Error(data.mensaje||'No se pudo registrar.');
                    setMensaje(`Tour registrado con código ${data.id}.`);
                    setClase('success');
                    setForm({nombre:'',
                        canton:'',
                        tipo:'Lago',
                        precio:'',
                        cupos:'',
                        descripcion:''});
                    setArchivo(null);
                    setPreview('');
                    setImagenUrl('');
                        
                    }catch(err){
                        setMensaje(err.message);
                        setClase('danger');

                    }finally{
                        setEnviando(false);
                    }}
 return <section className="form-panel">
    <span className="eyebrow">Panel sencillo para la agencia</span>
        <h1 className="page-title">Registrar un tour
            </h1>
            <p>Completa los datos para agregar una nueva experiencia al catálogo.</p>
            {mensaje&&<div role="alert" className={`alert alert-${clase}`}>{mensaje}</div>}

    <form className="row g-3" onSubmit={enviar}>
    <div className="col-12">
        <label htmlFor="tour-nombre" className="form-label">Nombre del tour</label>
            <input id="tour-nombre" name="nombre" className="form-control" value={form.nombre} onChange={cambiar} required/></div>
    <div className="col-12 col-md-6">
        <label htmlFor="tour-canton" className="form-label">Cantón</label>
        <input id="tour-canton" name="canton" className="form-control" value={form.canton} onChange={cambiar} required placeholder="Ej. Ibarra"/>
    </div>
    <div className="col-12 col-md-6">
        <label htmlFor="tour-tipo" className="form-label">Tipo</label>
        <select id="tour-tipo" name="tipo" className="form-select" value={form.tipo} onChange={cambiar}>
            <option>Lago</option>
            <option>Cascada</option>
            <option>Mercado</option>
            <option>Montaña</option>
            <option>Cultura</option>
            <option>Naturaleza</option>
        </select>
    </div>
    <div className="col-12 col-md-6">
        <label htmlFor="tour-precio" className="form-label">Precio por persona ($)</label>
        <input id="tour-precio" name="precio" type="number" min="0.01" step="0.01" className="form-control" value={form.precio} onChange={cambiar} required/>
    </div>
    <div className="col-12 col-md-6">
        <label htmlFor="tour-cupos" className="form-label">Cupos disponibles</label>
        <input id="tour-cupos" name="cupos" type="number" min="1" className="form-control" value={form.cupos} onChange={cambiar} required/>
    </div>
    <div className="col-12">
        <label htmlFor="tour-descripcion" className="form-label">Descripción</label>
        <textarea id="tour-descripcion" name="descripcion" rows="4" className="form-control" value={form.descripcion} onChange={cambiar} required/>
    </div>
    <div className="col-12">
        <label htmlFor="tour-imagen-url" className="form-label">Enlace de la imagen (opcional)</label>
        <input id="tour-imagen-url" className="form-control" type="text" placeholder="https://ejemplo.com/foto.jpg"
          value={imagenUrl} onChange={e => {
            setImagenUrl(e.target.value);
            setArchivo(null);
            setPreview(e.target.value);
          }}/>
    </div>
    <div className="col-12">
        <label htmlFor="tour-imagen" className="form-label">O sube una fotografía (JPG, PNG o WEBP, máximo 5 MB)</label>
        <input id="tour-imagen" className="form-control" type="file" accept="image/jpeg,image/png,image/webp"
          onChange={e => {
            const seleccion = e.target.files?.[0] || null;
            if (seleccion && seleccion.size > 5 * 1024 * 1024) {
              setMensaje('La imagen no puede superar 5 MB.');
              setClase('danger');
              e.target.value = '';
              setArchivo(null);
              setPreview('');
              return;
            }
            setArchivo(seleccion);
            if (seleccion) setImagenUrl('');
            setPreview(seleccion ? URL.createObjectURL(seleccion) : '');
            setMensaje('');
          }}/>
        {preview && <img className="tour-upload-preview mt-3" src={preview} alt="Vista previa de la imagen seleccionada"/>}
    </div>
    <div className="col-12 d-flex gap-2 flex-wrap">
        <button className="btn btn-primary btn-lg" type="submit" disabled={enviando}>{enviando?'Guardando...':'Guardar tour'}</button>
        <Link to="/tours" className="btn btn-outline-secondary btn-lg">Volver al catálogo</Link>
    </div>
    </form></section>;
}
