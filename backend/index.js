
import express from 'express';
import cors from 'cors';
import { randomBytes } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFile } from 'node:fs/promises';

const app = express();
const PORT = 3000;
const __dirname = dirname(fileURLToPath(import.meta.url));

app.use(cors());
app.use(express.json({ limit: '8mb' }));
app.use('/images', express.static(join(__dirname, '../images')));

// Cuenta de demostración; se puede cambiar con ADMIN_EMAIL y ADMIN_PASSWORD.
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@rutasimbabura.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Imbabura123';
const sesiones = new Set();

function requiereSesion(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token || !sesiones.has(token)) {
    return res.status(401).json({ mensaje: 'Inicia sesión para realizar esta acción.' });
  }
  next();
}

let listaTours = [
  {
    id: 1,
    nombre: 'Ruta de Yahuarcocha',
    canton: 'Ibarra',
    tipo: 'Lago',
    precio: 18,
    cupos: 12,
    imagen: '/images/Yahuarcocha.jpg',
    descripcion: 'Recorrido por la laguna, miradores y espacios para disfrutar del paisaje.'
  },
  {
    id: 2,
    nombre: 'Laguna de Cuicocha',
    canton: 'Cotacachi',
    tipo: 'Lago',
    precio: 25,
    cupos: 10,
    imagen: '/images/Cuicocha.jpg',
    descripcion: 'Visita a la laguna de origen volcánico y sus miradores naturales.'
  },
  {
    id: 3,
    nombre: 'Cascada de Peguche',
    canton: 'Otavalo',
    tipo: 'Cascada',
    precio: 12,
    cupos: 15,
    imagen: '/images/Peguche.jpg',
    descripcion: 'Caminata entre árboles y visita a la cascada, un lugar de valor cultural.'
  },
  {
    id: 4,
    nombre: 'Mercado artesanal de Otavalo',
    canton: 'Otavalo',
    tipo: 'Mercado',
    precio: 10,
    cupos: 20,
    imagen: '/images/Otavalo%20MErcado.jpg',
    descripcion: 'Explora artesanías, textiles y productos tradicionales del mercado local.'
  },
  {
    id: 5,
    nombre: 'Volcán Imbabura y senderos',
    canton: 'Ibarra',
    tipo: 'Montaña',
    precio: 35,
    cupos: 8,
    imagen: '/images/Imbabura.jpg',
    descripcion: 'Experiencia de montaña para disfrutar de los senderos y vistas de la provincia.'
  },
  {
    id: 6,
    nombre: 'Taller de artesanías de San Antonio',
    canton: 'Ibarra',
    tipo: 'Cultura',
    precio: 15,
    cupos: 14,
    descripcion: 'Conoce el trabajo de artesanos locales y sus tallados tradicionales.'
  },
  {
    id: 7,
    nombre: 'Fábrica y ruta del cuero',
    canton: 'Cotacachi',
    tipo: 'Cultura',
    precio: 16,
    cupos: 10,
    descripcion: 'Paseo por el centro de Cotacachi y visita a espacios de tradición artesanal.'
  },
  {
    id: 8,
    nombre: 'Parque Cóndor y miradores',
    canton: 'Otavalo',
    tipo: 'Naturaleza',
    precio: 20,
    cupos: 10,
    imagen: '/images/parque%20Condor.jpg',
    descripcion: 'Conoce un espacio de conservación y disfruta de panorámicas del entorno.'
  }
];

let listaReservas = [];
let siguienteTourId = 9;
let siguienteReservaId = 1;

app.get('/', (req, res) => {
  res.json({
    mensaje: 'API Turismo Imbabura activa',
    rutas: ['/tours', '/tours/:id', 'POST /tours', 'POST /reservas']
  });
});

app.post('/auth/login', (req, res) => {
  const correo = String(req.body.correo || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (correo !== ADMIN_EMAIL.toLowerCase() || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos.' });
  }
  const token = randomBytes(32).toString('hex');
  sesiones.add(token);
  res.status(200).json({ token, usuario: { correo: ADMIN_EMAIL } });
});

app.post('/auth/logout', requiereSesion, (req, res) => {
  sesiones.delete(req.headers.authorization.replace(/^Bearer\s+/i, ''));
  res.status(200).json({ mensaje: 'Sesión cerrada.' });
});

app.get('/tours', (req, res) => {
  const texto = (req.query.buscar || '').toLowerCase().trim();
  let resultado = listaTours;
  if (texto) {
    resultado = listaTours.filter(tour =>
      tour.nombre.toLowerCase().includes(texto) ||
      tour.canton.toLowerCase().includes(texto)
    );
  }
  res.status(200).json(resultado);
});
app.get('/reservas', (req, res) => {
  res.status(200).json(listaReservas);
});

app.get('/reservas/:id', (req, res) => {
  const id = Number(req.params.id);
  const reserva = listaReservas.find(item => item.id === id);
  if (!Number.isInteger(id) || !reserva) {
    return res.status(404).json({ mensaje: 'Reserva no encontrada.' });
  }
  res.status(200).json(reserva);
});

app.get('/tours/:id', (req, res) => {
  const id = Number(req.params.id);
  const tour = listaTours.find(t => t.id === id);
  if (!tour) {
    return res.status(404).json({
      mensaje: 'Tour no encontrado.'
    });
  }
  res.status(200).json(tour);
});

app.post('/tours', requiereSesion, async (req, res) => {
  const { nombre, canton, tipo, precio, cupos, descripcion, imagen } = req.body;
  if (!nombre || !canton || !tipo || !descripcion) {
    return res.status(400).json({
      mensaje: 'Completa todos los campos.'
    });
  }
  if (Number(precio) <= 0 || !Number.isFinite(Number(precio))) {
    return res.status(400).json({
      mensaje: 'El precio debe ser mayor a 0.'
    });
  }
  if (!Number.isInteger(Number(cupos)) || Number(cupos) < 1) {
    return res.status(400).json({
      mensaje: 'Los cupos deben ser un entero positivo.'
    });
  }

  let imagenUrl = '';
  if (imagen) {
    const coincidencia = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(imagen);
    if (!coincidencia) {
      return res.status(400).json({ mensaje: 'La imagen debe ser JPG, PNG o WEBP.' });
    }
    const extension = coincidencia[1] === 'jpeg' ? 'jpg' : coincidencia[1];
    const contenido = Buffer.from(coincidencia[2], 'base64');
    if (contenido.length > 5 * 1024 * 1024) {
      return res.status(400).json({ mensaje: 'La imagen no puede superar 5 MB.' });
    }
    const nombreArchivo = 'tour-' + Date.now() + '-' + randomBytes(4).toString('hex') + '.' + extension;
    await writeFile(join(__dirname, '../images', nombreArchivo), contenido);
    imagenUrl = '/images/' + nombreArchivo;
  }
  const nuevoTour = {
    id: siguienteTourId,
    nombre: nombre.trim(),
    canton: canton.trim(),
    tipo,
    precio: Number(precio),
    cupos: Number(cupos),
    descripcion: descripcion.trim(),
    imagen: imagenUrl
  };
  siguienteTourId++;
  listaTours.push(nuevoTour);
  res.status(201).json(nuevoTour);
});

app.post('/reservas', requiereSesion, (req, res) => {
  const { tourId, nombre, correo, fecha, personas } = req.body;
  const tour = listaTours.find(t => t.id === Number(tourId));
  if (!tour) {
    return res.status(404).json({
      mensaje: 'El tour indicado no existe.'
    });
  }
  const numPersonas = Number(personas);
  const fechaHoy = new Date().toISOString().slice(0, 10);

  const correoValido = correo &&
    correo.includes('@') &&
    correo.includes('.');
  if (!nombre || nombre.trim().length < 3) {
    return res.status(400).json({
      mensaje: 'El nombre debe tener al menos 3 caracteres.'
    });
  }
  if (!correoValido) {
    return res.status(400).json({
      mensaje: 'El correo no es válido.'
    });
  }
  if (!fecha || fecha < fechaHoy) {
    return res.status(400).json({
      mensaje: 'La fecha no es válida.'
    });
  }
  if (!Number.isInteger(numPersonas) || numPersonas < 1) {
    return res.status(400).json({
      mensaje: 'El número de personas debe ser positivo.'
    });
  }
  if (numPersonas > tour.cupos) {
    return res.status(400).json({
      mensaje: `Solo quedan ${tour.cupos} cupos disponibles.`
    });
  }

  const reserva = {
    id: siguienteReservaId,
    tourId: tour.id,
    tourNombre: tour.nombre,
    nombre: nombre.trim(),
    correo: correo.trim(),
    fecha,
    personas: numPersonas,
    total: tour.precio * numPersonas
  };
  siguienteReservaId++;
  listaReservas.push(reserva);
  tour.cupos -= numPersonas;
  res.status(201).json({
    mensaje: 'Reserva registrada correctamente.',
    reserva,
    tour
  });
});
// Iniciar servidor
app.listen(PORT, () => {
  console.log(`API Turismo Imbabura disponible en http://localhost:${PORT}`);
});
