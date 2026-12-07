# ProyectoTours - Rutas Imbabura


Proyecto de clase adaptado a la guía **Caso de estudio: Turismo en Imbabura**. Es una versión sencilla para estudiar, modificar y explicar.


## Tecnologías
- Frontend: React + Vite + React Router + Bootstrap 5.
- Backend: Node.js + Express.
- Datos: array en memoria (los datos se reinician cuando se detiene el backend).

## Estructura
- `frontend/`: aplicación React, páginas, componentes y estilos.
- `backend/`: API Express con tours de ejemplo y reservas.
- `postman/`: colección de Postman para las rutas principales y validaciones.

## Cómo ejecutar
Necesitas Node.js y npm instalados.

### 1. Iniciar backend
En una terminal:
```bash
cd backend
npm install
npm run dev
```
La API escucha en `http://localhost:3000`.

### 2. Iniciar frontend
Abre otra terminal:
```bash
cd frontend
npm install
npm run dev
```
Vite mostrará la dirección de la página (normalmente `http://localhost:5173`).

## Rutas API
| Método | Ruta | Función |
|---|---|---|
| POST | `/auth/login` | Inicia sesión y entrega un token |
| POST | `/auth/logout` | Cierra la sesión actual |
| GET | `/tours` | Lista todos los tours |
| GET | `/tours?buscar=texto` | Busca por nombre o cantón |
| GET | `/tours/:id` | Devuelve un tour o 404 |
| POST | `/tours` | Registra un tour (requiere iniciar sesión) |
| POST | `/reservas` | Registra una reserva (requiere iniciar sesión), calcula total y resta cupos |

## Inicio de sesión e imágenes
- Cuenta local de demostración: `admin@rutasimbabura.com` / `Imbabura123`.
- Se pueden definir otras credenciales usando las variables de entorno `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
- Las imágenes de ejemplo están en `images/` y se sirven desde el backend.
- Al registrar un tour se puede subir una imagen JPG, PNG o WEBP de hasta 5 MB; se guarda en `images/`.
- Las sesiones y los datos de tours y reservas se mantienen en memoria; al reiniciar el backend, estos datos vuelven a su estado inicial.

## Datos de muestra
Se incluyeron ocho experiencias de ejemplo en Ibarra, Otavalo y Cotacachi. Son registros ilustrativos para la aplicación; confirmar horarios, precios y condiciones con operadores locales antes de usarlos para un viaje real.

## Nota de persistencia
Esta entrega usa un arreglo en memoria, permitido por la guía. Si se reinicia el backend, las reservas, tours agregados y cupos modificados vuelven a los datos iniciales. Supabase no está configurado.

## Accesibilidad y usabilidad que se contemplaron
- `lang="es"`, UTF-8, meta viewport y descripción en HTML.
- Navegación por enlaces, etiquetas de formulario asociadas a campos y foco visible.
- Mensajes de error/success con `role="alert"` y mensajes de carga.
- Diseño responsive para celular, tablet y computadora.
- Botones con acciones descritas y textos legibles.

## Verificaciones antes de entregar
- Ejecutar frontend y backend en dos terminales.
- Probar cada ruta en Postman (colección incluida).
- Revisar errores de consola y el HTML generado en W3C Validator.
- Ejecutar Lighthouse y guardar evidencia de accesibilidad. No se incluyeron capturas, porque deben generarse al correr el proyecto en el equipo.
- Completar el informe con integrantes, requisitos, historias de usuario, bocetos, modelo de datos, casos de uso, matriz de trazabilidad, capturas y bitácora real de uso de IA.
