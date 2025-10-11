# Proyecto CrediSalud - Blueprint

Este documento describe la estructura, componentes y plan de desarrollo para la aplicación CrediSalud.

## 1. Autenticación de Usuarios (Completo)
- [x] Configuración de Firebase Authentication.
- [x] Creación de formulario de registro (`SignUp`).
- [x] Creación de formulario de inicio de sesión (`SignIn`).
- [x] Lógica de redirección post-autenticación.
- [x] Perfil de usuario (`/dashboard/profile`).
- [x] Rutas protegidas para el dashboard.

## 2. Dashboard de Paciente (Completo)
- [x] **Página Principal del Dashboard:** Muestra bienvenida, Credi-Pulso (placeholder) y acciones rápidas.
- [x] **Agendar Cita (Flujo de UI Completo):**
    - [x] Página para seleccionar especialidad.
    - [x] Página para seleccionar doctor por especialidad.
    - [x] Página para seleccionar fecha y hora con un calendario.
- [x] **Ver Citas Próximas:** Un componente que muestra al usuario sus citas pendientes. (Página creada, lógica de datos pendiente).

## 3. Lógica de Negocio (En Progreso)
- **3.1. Crear Cita en Firestore (En Progreso)**
    - [ ] Capturar datos del formulario de agendamiento.
    - [ ] Implementar función para escribir una nueva cita en la colección `appointments`.
    - [ ] Redirigir a "Mis Citas" después de la confirmación.
- **3.2. Leer Citas de Firestore**
    - [ ] Implementar función para leer las citas del usuario actual.
    - [ ] Mostrar las citas en la página `/dashboard/my-appointments`.

## 4. Dashboard de Administrador (Pendiente)
- [ ] Crear la Página de Gestión de Citas (`/dashboard/admin/appointments`).
- [ ] Visualizar Todas las Citas en una tabla.
- [ ] Implementar acciones de gestión (Cancelar, Confirmar, Reprogramar).
- [ ] Añadir filtros y búsqueda.

## 5. Estructura de Datos (Firestore)
- **Colección `profiles`**: Almacena información del usuario (nombre, apellido, rol: `patient` o `admin`). (Implícitamente usada por Firebase Auth).
- **Colección `specialties`**: Almacena las especialidades médicas. (Datos de prueba en `src/lib/doctors.ts`).
- **Colección `doctors`**: Almacena el perfil de los doctores y su especialidad. (Datos de prueba en `src/lib/doctors.ts`).
- **Colección `appointments`**: Almacena los detalles de cada cita (doctor, paciente, fecha, hora, estado).
