# Casos de uso — ProyectoTours

## Actores

- **Visitante:** persona que consulta los tours y aún no ha iniciado sesión.
- **Usuario:** persona con una cuenta activa; puede reservar y consultar sus propias reservas.
- **Administrador:** cuenta especial que gestiona tours y estados de pago.
- **Sistema:** frontend React y API Express que validan y procesan las solicitudes.

## UC-01 — Consultar y buscar tours

- **Actor:** Visitante o usuario registrado.
- **Precondición:** El servidor backend está activo.
- **Flujo principal:**
  1. El actor abre el catálogo.
  2. El sistema solicita los tours a la API.
  3. El sistema muestra nombre, cantón, categoría, precio, cupos e imagen disponible.
  4. El actor escribe un nombre o cantón en el buscador.
  5. El sistema muestra los resultados coincidentes.
- **Alternativa:** Si no hay coincidencias, el sistema informa que no encontró tours.

## UC-02 — Consultar detalle de un tour

- **Actor:** Visitante o usuario registrado.
- **Precondición:** El tour existe en el catálogo.
- **Flujo principal:**
  1. El actor selecciona un tour.
  2. El sistema consulta el tour por su identificador.
  3. El sistema muestra su descripción, ubicación, precio, cupos e imagen.
- **Alternativa:** Si el identificador no existe, el sistema informa que el tour no fue encontrado.

## UC-03 — Crear una cuenta

- **Actor:** Visitante.
- **Precondición:** No existe una cuenta con el mismo correo.
- **Flujo principal:**
  1. El visitante abre «Crear una cuenta».
  2. Ingresa nombre, correo y contraseña, y confirma la contraseña.
  3. El sistema valida el nombre, formato del correo, longitud de contraseña y coincidencia.
  4. El sistema guarda la cuenta con la contraseña protegida mediante hash.
  5. El sistema inicia la sesión y lleva al usuario al catálogo.
- **Alternativa:** Si el correo ya está registrado o los datos no son válidos, el sistema muestra un mensaje y no crea la cuenta.

## UC-04 — Iniciar y cerrar sesión

- **Actor:** Visitante o usuario registrado.
- **Precondición para iniciar sesión:** Existe una cuenta con ese correo.
- **Flujo principal para iniciar sesión:**
  1. El actor ingresa correo y contraseña.
  2. El sistema valida las credenciales.
  3. Si son correctas, genera una sesión y habilita las acciones protegidas.
- **Alternativa:** Si son incorrectas, el sistema muestra un error.
- **Flujo para cerrar sesión:** El usuario selecciona «Cerrar sesión» y el sistema invalida su token.

## UC-05 — Reservar un tour

- **Actor:** Usuario registrado.
- **Precondiciones:** El usuario inició sesión; el tour existe y tiene cupos disponibles.
- **Flujo principal:**
  1. El usuario elige un tour y selecciona reservar.
  2. Si no tiene sesión, el sistema lo dirige al inicio de sesión y luego lo devuelve a la reserva.
  3. El usuario ingresa nombre, correo, fecha y número de personas.
  4. El sistema valida los datos y la disponibilidad.
  5. El sistema calcula el total, registra la reserva y descuenta los cupos.
  6. El sistema muestra la confirmación y el código de reserva.
- **Alternativa:** Si los datos son inválidos o no hay cupos suficientes, el sistema no crea la reserva y muestra el motivo.

## UC-06 — Consultar una reserva

- **Actor:** Usuario o administrador.
- **Precondición:** El actor inició sesión; el usuario solo puede consultar sus reservas y el administrador puede consultar todas.
- **Flujo principal:**
  1. El actor ingresa el código de reserva.
  2. El sistema busca la reserva por su identificador.
  3. El sistema muestra tour, viajero, fecha, personas y total.
- **Alternativa:** Si no existe una reserva con ese código, el sistema informa que no fue encontrada.

## UC-07 — Registrar un tour con imagen

- **Actor:** Administrador.
- **Precondiciones:** El usuario inició sesión y el servidor puede escribir en las carpetas del proyecto.
- **Flujo principal:**
  1. El usuario abre «Registrar tour».
  2. Ingresa nombre, cantón, tipo, precio, cupos y descripción.
  3. Opcionalmente selecciona una imagen JPG, PNG o WEBP de hasta 5 MB y revisa la vista previa.
  4. El sistema valida los campos y la imagen.
  5. El sistema guarda la imagen en `images/` y agrega el tour al catálogo.
- **Alternativa:** Si falta un dato, el precio o cupo no es válido, o la imagen no cumple el formato/tamaño, el sistema muestra un error.

## UC-08 — Administrar tours y pagos

- **Actor:** Administrador.
- **Precondición:** El administrador inició sesión.
- **Flujo principal:**
  1. El administrador abre el panel de administración.
  2. El sistema muestra los tours con su precio y cupos disponibles, junto con las reservas registradas.
  3. El administrador elige un tour y modifica sus datos, incluida la imagen mediante URL o archivo.
  4. El administrador marca una reserva como pagada o pendiente.
  5. La API valida el rol de administrador y guarda los cambios durante la ejecución actual.
- **Alternativa:** Si un usuario normal intenta modificar un tour o un pago, la API rechaza la acción con un error de permisos.

## Límites de la versión actual

Las cuentas se guardan localmente en `backend/usuarios.json`, pero las sesiones, tours, cupos y reservas están en memoria. Por eso, al reiniciar el backend se cierran las sesiones y se reinician los tours y las reservas. Las imágenes guardadas permanecen en `images/`.
