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
| POST | `/auth/register` | Crea una cuenta y la inicia automáticamente |
| POST | `/auth/logout` | Cierra la sesión actual |
| GET | `/tours` | Lista todos los tours |
| GET | `/tours?buscar=texto` | Busca por nombre o cantón |
| GET | `/tours/:id` | Devuelve un tour o 404 |
| POST | `/tours` | Registra un tour (solo administrador) |
| PATCH | `/tours/:id` | Edita los datos de un tour (solo administrador) |
| POST | `/reservas` | Registra una reserva (requiere iniciar sesión), calcula total y resta cupos |
| PATCH | `/reservas/:id/pago` | Actualiza el estado de pago (solo administrador) |

## Inicio de sesión e imágenes
- Cuenta local de demostración: `admin@rutasimbabura.com` / `Imbabura123`.
- En el primer arranque se crea esa cuenta de demostración; sus credenciales iniciales se pueden definir con `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
- Las nuevas cuentas se guardan en `backend/usuarios.json`; las contraseñas se almacenan como hashes.
- Las cuentas creadas desde la página de registro reciben el rol `usuario`: pueden reservar y consultar sus propias reservas.
- Solo el rol `administrador` puede crear/editar tours y cambiar el estado de pago de cualquier reserva.
- Las imágenes de ejemplo están en `images/` y se sirven desde el backend.
- Al registrar o editar un tour se puede pegar una URL de imagen o subir JPG, PNG o WEBP de hasta 5 MB; el archivo se guarda en `images/`.
- Las sesiones, tours y reservas se mantienen en memoria; al reiniciar el backend, las sesiones se cierran y tours y reservas vuelven a su estado inicial. Las cuentas registradas se conservan en `backend/usuarios.json`.

Los casos de uso del sistema están descritos en [CASOS_DE_USO.md](CASOS_DE_USO.md).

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
