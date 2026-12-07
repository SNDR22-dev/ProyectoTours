import { Link } from 'react-router-dom';
export default function NoEncontrada(){
    return <section className="text-center py-5">
        <h1 className="page-title">Página no encontrada</h1>
        <p>La página que buscas no existe o cambió de dirección</p>
        <Link className="btn btn-primary" to="/">Volver al inicio</Link>
        </section>
        
        ;}
