import express from 'express';
import cors from 'cors';
import { randomBytes } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFile, mkdir } from 'node:fs/promises';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '../frontend/.env') });

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error('Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en frontend/.env.');
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});
const app = express();
const PORT = Number(process.env.PORT || 3000);
app.use(cors());
app.use(express.json({ limit: '8mb' }));
app.use('/images', express.static(join(__dirname, '../images')));

function respuestaError(res, error, status = 500) {
  console.error(error);
  return res.status(status).json({ mensaje: error?.message || 'Ocurrió un error al consultar Supabase.' });
}

function clienteDeSesion(token) {
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } }
  });
}

async function requiereSesion(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ mensaje: 'Inicia sesión para realizar esta acción.' });
  const db = clienteDeSesion(token);
  const { data: authData, error: authError } = await db.auth.getUser(token);
  if (authError || !authData.user) return res.status(401).json({ mensaje: 'La sesión expiró. Inicia sesión otra vez.' });
  const { data: perfil, error: perfilError } = await db.from('perfiles')
    .select('id,nombre,rol').eq('id', authData.user.id).maybeSingle();
  if (perfilError) return respuestaError(res, perfilError, 500);
  req.db = db;
  req.usuario = {
    id: authData.user.id,
    correo: authData.user.email,
    nombre: perfil?.nombre || authData.user.user_metadata?.nombre || authData.user.email,
    rol: perfil?.rol || 'usuario'
  };
  next();
}

function requiereAdmin(req, res, next) {
  if (req.usuario?.rol !== 'administrador') {
    return res.status(403).json({ mensaje: 'No tienes permisos para realizar esta acción.' });
  }
  next();
}

function mapearTour(tour) {
  return tour ? { ...tour, imagen: tour.imagen || '' } : tour;
}

function mapearReserva(reserva) {
  return {
    id: reserva.id,
    usuarioId: reserva.usuario_id,
    usuarioCorreo: reserva.usuario_correo || reserva.correo,
    tourId: reserva.tour_id,
    tourNombre: reserva.tours?.nombre || reserva.tour_nombre || '',
    nombre: reserva.nombre,
    correo: reserva.correo,
    fecha: reserva.fecha,
    personas: reserva.personas,
    total: Number(reserva.total),
    pagado: reserva.pagado,
    estado: reserva.estado || 'pendiente'
  };
}

async function guardarImagen(imagen) {
  if (!imagen) return '';
  const coincidencia = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(imagen);
  if (coincidencia) {
    const extension = coincidencia[1] === 'jpeg' ? 'jpg' : coincidencia[1];
    const contenido = Buffer.from(coincidencia[2], 'base64');
    if (contenido.length > 5 * 1024 * 1024) throw new Error('La imagen no puede superar 5 MB.');
    const directorio = join(__dirname, '../images');
    await mkdir(directorio, { recursive: true });
    const nombreArchivo = `tour-${Date.now()}-${randomBytes(4).toString('hex')}.${extension}`;
    await writeFile(join(directorio, nombreArchivo), contenido);
    return `/images/${nombreArchivo}`;
  }
  if (imagen.startsWith('/images/') && !imagen.includes('..')) return imagen;
  try {
    const url = new URL(imagen);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch { /* valida abajo */ }
  throw new Error('La imagen debe ser una URL HTTP/HTTPS o JPG, PNG o WEBP de hasta 5 MB.');
}

app.get('/', (_req, res) => res.json({
  mensaje: 'API Turismo Imbabura conectada a Supabase',
  rutas: ['/tours', '/tours/:id', 'POST /tours', 'PATCH /tours/:id', '/reservas', 'POST /reservas', 'PATCH /reservas/:id/pago']
}));

app.get('/tours', async (req, res) => {
  let query = supabase.from('tours').select('*').order('id');
  const texto = String(req.query.buscar || '').trim();
  if (texto) query = query.or(`nombre.ilike.%${texto}%,canton.ilike.%${texto}%`);
  const { data, error } = await query;
  if (error) return respuestaError(res, error);
  res.json(data.map(mapearTour));
});

app.get('/tours/:id', async (req, res) => {
  const { data, error } = await supabase.from('tours').select('*').eq('id', req.params.id).maybeSingle();
  if (error) return respuestaError(res, error);
  if (!data) return res.status(404).json({ mensaje: 'Tour no encontrado.' });
  res.json(mapearTour(data));
});

app.post('/tours', requiereSesion, requiereAdmin, async (req, res) => {
  const { nombre, canton, tipo, precio, cupos, descripcion, imagen } = req.body;
  if (!nombre || !canton || !tipo || !descripcion) return res.status(400).json({ mensaje: 'Completa todos los campos.' });
  if (!Number.isFinite(Number(precio)) || Number(precio) <= 0) return res.status(400).json({ mensaje: 'El precio debe ser mayor a 0.' });
  if (!Number.isInteger(Number(cupos)) || Number(cupos) < 1) return res.status(400).json({ mensaje: 'Los cupos deben ser un entero positivo.' });
  try {
    const imagenUrl = await guardarImagen(imagen);
    const { data, error } = await req.db.from('tours').insert({
      nombre: nombre.trim(), canton: canton.trim(), tipo: tipo.trim(), precio: Number(precio),
      cupos: Number(cupos), descripcion: descripcion.trim(), imagen: imagenUrl
    }).select().single();
    if (error) return respuestaError(res, error);
    res.status(201).json(mapearTour(data));
  } catch (error) { respuestaError(res, error, 400); }
});

app.patch('/tours/:id', requiereSesion, requiereAdmin, async (req, res) => {
  const { data: actual, error: consultaError } = await req.db.from('tours').select('*').eq('id', req.params.id).maybeSingle();
  if (consultaError) return respuestaError(res, consultaError);
  if (!actual) return res.status(404).json({ mensaje: 'Tour no encontrado.' });
  const nombre = String(req.body.nombre ?? actual.nombre).trim();
  const canton = String(req.body.canton ?? actual.canton).trim();
  const tipo = String(req.body.tipo ?? actual.tipo).trim();
  const descripcion = String(req.body.descripcion ?? actual.descripcion).trim();
  const precio = Number(req.body.precio ?? actual.precio);
  const cupos = Number(req.body.cupos ?? actual.cupos);
  if (!nombre || !canton || !tipo || !descripcion) return res.status(400).json({ mensaje: 'Completa todos los campos del tour.' });
  if (!Number.isFinite(precio) || precio <= 0) return res.status(400).json({ mensaje: 'El precio debe ser mayor a 0.' });
  if (!Number.isInteger(cupos) || cupos < 0) return res.status(400).json({ mensaje: 'Los cupos deben ser un entero igual o mayor que 0.' });
  try {
    const imagen = req.body.imagen === undefined ? actual.imagen : await guardarImagen(req.body.imagen);
    const { data, error } = await req.db.from('tours').update({ nombre, canton, tipo, descripcion, precio, cupos, imagen })
      .eq('id', req.params.id).select().single();
    if (error) return respuestaError(res, error);
    res.json(mapearTour(data));
  } catch (error) { respuestaError(res, error, 400); }
});

app.get('/reservas', requiereSesion, async (req, res) => {
  let query = req.db.from('reservas').select('*, tours(nombre)').order('id', { ascending: false });
  const verTodas = req.query.todas === 'true' && req.usuario.rol === 'administrador';
  if (!verTodas) query = query.eq('usuario_id', req.usuario.id);
  const { data, error } = await query;
  if (error) return respuestaError(res, error);
  res.json(data.map(mapearReserva));
});

app.get('/reservas/:id', requiereSesion, async (req, res) => {
  let query = req.db.from('reservas').select('*, tours(nombre)').eq('id', req.params.id);
  if (req.usuario.rol !== 'administrador') query = query.eq('usuario_id', req.usuario.id);
  const { data, error } = await query.maybeSingle();
  if (error) return respuestaError(res, error);
  if (!data) return res.status(404).json({ mensaje: 'Reserva no encontrada.' });
  res.json(mapearReserva(data));
});

app.patch('/reservas/:id', requiereSesion, requiereAdmin, async (req, res) => {
  const { nombre, correo, fecha, personas } = req.body;
  const nombreLimpio = String(nombre || '').trim();
  const correoLimpio = String(correo || '').trim();
  const numPersonas = Number(personas);
  if (nombreLimpio.length < 3) return res.status(400).json({ mensaje: 'El nombre debe tener al menos 3 caracteres.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) return res.status(400).json({ mensaje: 'El correo no es válido.' });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(fecha))) return res.status(400).json({ mensaje: 'La fecha no es válida.' });
  if (!Number.isInteger(numPersonas) || numPersonas < 1) return res.status(400).json({ mensaje: 'El número de personas debe ser positivo.' });
  const { data, error } = await req.db.rpc('modificar_reserva', {
    p_reserva_id: Number(req.params.id), p_nombre: nombreLimpio, p_correo: correoLimpio,
    p_fecha: fecha, p_personas: numPersonas
  });
  if (error) return respuestaError(res, error, error.message?.includes('cupos') ? 400 : 500);
  const reserva = Array.isArray(data) ? data[0] : data;
  const { data: tour, error: tourError } = await req.db.from('tours').select('nombre').eq('id', reserva.tour_id).single();
  if (tourError) return respuestaError(res, tourError);
  res.json(mapearReserva({ ...reserva, tours: tour }));
});

app.delete('/reservas/:id', requiereSesion, async (req, res) => {
  const { data, error } = await req.db.rpc('cancelar_reserva', { p_reserva_id: Number(req.params.id) });
  if (error) return respuestaError(res, error, error.message?.includes('no encontrada') ? 404 : 403);
  const reserva = Array.isArray(data) ? data[0] : data;
  const { data: tour, error: tourError } = await req.db.from('tours').select('nombre').eq('id', reserva.tour_id).maybeSingle();
  if (tourError) return respuestaError(res, tourError);
  res.json(mapearReserva({ ...reserva, tours: tour }));
});

app.post('/reservas', requiereSesion, async (req, res) => {
  const { tourId, nombre, correo, fecha, personas } = req.body;
  const numPersonas = Number(personas);
  const correoContacto = String(correo || '').trim();
  if (!nombre || String(nombre).trim().length < 3) return res.status(400).json({ mensaje: 'El nombre debe tener al menos 3 caracteres.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoContacto)) return res.status(400).json({ mensaje: 'El correo no es válido.' });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(fecha)) || fecha < new Date().toISOString().slice(0, 10)) return res.status(400).json({ mensaje: 'La fecha no es válida.' });
  if (!Number.isInteger(numPersonas) || numPersonas < 1) return res.status(400).json({ mensaje: 'El número de personas debe ser positivo.' });
  const { data, error } = await req.db.rpc('crear_reserva', {
    p_tour_id: Number(tourId), p_nombre: String(nombre).trim(), p_correo: correoContacto,
    p_fecha: fecha, p_personas: numPersonas
  });
  if (error) return respuestaError(res, error, error.message?.includes('cupos') ? 400 : 500);
  const reserva = Array.isArray(data) ? data[0] : data;
  const { data: tour, error: tourError } = await req.db.from('tours').select('*').eq('id', reserva.tour_id).single();
  if (tourError) return respuestaError(res, tourError);
  res.status(201).json({ mensaje: 'Reserva registrada correctamente.', reserva: mapearReserva({ ...reserva, tours: { nombre: tour.nombre } }), tour: mapearTour(tour) });
});

app.patch('/reservas/:id/pago', requiereSesion, requiereAdmin, async (req, res) => {
  if (typeof req.body.pagado !== 'boolean') return res.status(400).json({ mensaje: 'El estado de pago debe ser verdadero o falso.' });
  const { data, error } = await req.db.from('reservas').update({ pagado: req.body.pagado })
    .eq('id', req.params.id).select('*, tours(nombre)').maybeSingle();
  if (error) return respuestaError(res, error);
  if (!data) return res.status(404).json({ mensaje: 'Reserva no encontrada.' });
  res.json(mapearReserva(data));
});

app.listen(PORT, () => console.log(`API Turismo Imbabura disponible en http://localhost:${PORT}`));
