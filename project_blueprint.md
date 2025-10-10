#strador (En Progreso)
- **3.1. Crear la Página de Gestión de Citas (Completo)**
    - [x] Crear una nueva ruta y página en `/dashboard/admin/appointments`.
- **3.2. Visualizar Todas las Citas (Completo)**
    - [x] Crear un componente de tabla de datos (`DataTable`) para mostrar las citas.
    - [x] Cargar los datos desde Firestore (citas, perfiles, especialidades).
- **3.3. Gestionar Citas Individuales (En Progreso)**
    - [ ] **Acción: Cancelar Cita**
        - [ ] Añadir menú de acciones a la tabla.
        - [ ] Implementar Proyecto CrediSalud - Blueprint

Este documento describe la estructura, componentes y plan de desarrollo para la aplicación CrediSalud.

## 1. Autenticación de Usuarios (Completo)
- [x] Configuración de Firebase Authentication.
- [x] Creación de formulario de registro (`SignUp`).
- [x] Creación de formulario de inicio de sesión (`SignIn`).
- [x] Lógica de redirección post-autenticación.
- [x] Perfil de usuario (`/dashboard/profile`).

## 2. Dashboard de Paciente (Completo)
- [x] **Agendar Cita:** Un flujo de varios pasos para que el paciente pueda reservar una cita.
- [x] **Ver Citas Próximas:** Un componente que muestra al usuario sus citas pendientes.

## 3. Dashboard de Admini diálogo de confirmación.
        - [ ] Actualizar estado de la cita en Firestore.
        - [ ] Refrescar UI.
    - [ ] **Acción: Confirmar Cita**
    - [ ] **Acción: Reprogramar Cita**
- **3.4. Filtros y Búsqueda**
    - [ ] Añadir filtros para buscar por doctor, paciente, estado o fecha.

## 4. Estructura de Datos (Firestore)
- **Colección `profiles`**: Almacena información del usuario (nombre, apellido, rol: `patient` o `admin`).
- **Colección `specialties`**: Almacena las especialidades médicas.
- **Colección `doctors`**: Almacena el perfil de los doctores y su especialidad.
- **Colección `appointments`**: Almacena los detalles de cada cita.

