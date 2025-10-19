# Estado del Proyecto CrediSalud (Respaldo para GitHub)

**Fecha de Respaldo:** 2024-10-19

Este documento es una instantánea completa de todos los archivos de tu proyecto **CrediSalud**. Sigue estas instrucciones para crear una copia local y subirla a tu repositorio de GitHub.

## Instrucciones

1.  **Crea una carpeta para el proyecto** en tu computadora.
2.  Dentro de esa carpeta, **crea cada archivo** con la ruta y el nombre exacto como se especifica a continuación (por ejemplo, `src/app/page.tsx`).
3.  **Copia y pega el contenido** correspondiente de este documento en cada archivo que crees.
4.  Una vez que tengas todos los archivos, sigue las instrucciones de la línea de comandos de GitHub para inicializar un repositorio y subir tu proyecto.

---

## Listado Completo de Archivos y Contenido

---
### `PROJECT_README.md`
```markdown
Este es el proyecto CrediSalud` que contiene una instantánea de todos los archivos. Puedes copiar el contenido de cada archivo y crearlo en tu computadora local. Una vez que tengas todos los archivos, podrás seguir las instrucciones de la línea de comandos de GitHub para subir tu proyecto.

Este es el estado actual y completo de nuestro proyecto CrediSalud.
```
---
### `PROJECT_STATUS.md`
```markdown
# Estado del Proyecto - Desarrollo de Funcionalidades

**Última actualización:** Final del día, 24 de Mayo de 2024.

## Resumen de la Sesión

El objetivo de hoy fue implementar la funcionalidad de **"Agregar Presupuesto"** desde el calendario de citas. Se ha avanzado significativamente, pero nos hemos topado con un error persistente que debe ser la prioridad número uno en la próxima sesión.

### ✅ Progreso Realizado:

1.  **Flujo de Creación de Propuestas:**
    *   El botón **"Agregar Presupuesto"** en el panel de detalles de una cita ahora está funcional.
    *   Al hacer clic, se crea correctamente un nuevo documento en la colección `proposals` de Firestore con un estado inicial de `draft`.
    *   La aplicación redirige al usuario a una nueva página dinámica (`/dashboard/admin/proposals/[id]`) para editar la propuesta recién creada.

2.  **Página de Edición de Propuestas:**
    *   Se ha creado la estructura básica de la página de edición (`.../proposals/[id]/page.tsx`).
    *   Actualmente, la página es capaz de leer el `id` de la URL, buscar el documento correspondiente en Firestore y mostrar sus datos en modo de solo lectura.

### ‼️ Bloqueador Actual / Problema Principal:

*   **Error recurrente de carga de citas:** La página del calendario (`/dashboard/admin/calendar`) vuelve a mostrar el error **"No se pudieron cargar las citas"**. Esto indica que la lógica para obtener y procesar los datos de la colección `appointments` no es lo suficientemente robusta para manejar todos los formatos de datos presentes. Las correcciones anteriores no han cubierto todos los casos.

## 📋 Siguientes Pasos (Para la próxima sesión)

1.  **Resolver el Bloqueador (Máxima Prioridad):**
    *   Diagnosticar la causa raíz del error de carga de citas. Esto implicará añadir registros de errores más detallados para identificar exactamente qué documento o campo está causando el fallo.
    *   Reescribir la función `fetchAppointments` para que sea completamente defensiva y no falle, incluso si algunos documentos de citas tienen campos nulos, faltantes o con formato incorrecto.

2.  **Continuar con la Edición de Propuestas:**
    *   Una vez que el calendario sea estable, transformar la página de "Editar Propuesta" (que ahora es de solo lectura) en un formulario interactivo.
    *   Los campos clave a implementar serán: "Monto del Presupuesto", "Porcentaje Inicial Mínimo" y "Meses de Financiación Sugeridos".

3.  **Implementar la Lógica de Guardado:**
    *   Crear la función que se ejecutará al hacer clic en "Guardar Cambios" en el formulario de la propuesta, la cual actualizará el documento correspondiente en Firestore con la nueva información.

--- 

Descansa. Mañana continuaremos con energía renovada y resolveremos el problema pendiente. ¡Buen trabajo hoy!
```
---
### `architecture_manifesto.md`
```markdown
# CrediSalud 2.0 - Manifiesto de Arquitectura y Visión de Producto

**Misión:** Democratizar el acceso a la salud a través de un ecosistema inteligente y gamificado que conecte a pacientes, proveedores y financiadores de forma eficiente y humana.

---

## Épica 1: La Fundación - Plataforma Conectada

*El MVP se centra en establecer el núcleo funcional de la plataforma. La IA se introduce sutilmente para mejorar la experiencia desde el inicio.*

1.  **Autenticación Inteligente y Perfiles Dinámicos: (Completo)**
    *   **Inicio de Sesión Social y Biométrico:** Login con Email/Password implementado.
        *   **IA de Verificación de Perfil (Pendiente):** Un flujo de Genkit validará en tiempo real la completitud y coherencia del perfil de un doctor o clínica al registrarse, sugiriendo campos faltantes para acelerar la aprobación.
            *   **Perfiles Evolutivos (Iniciado):** La estructura de los perfiles (paciente, doctor, vendedor, admin) no será rígida. Se usarán colecciones flexibles en Firestore para añadir nuevos campos dinámicamente a medida que la plataforma crece.

            2.  **Marketplace y Agendamiento Base: (En Progreso)**
                *   **Marketplace de Servicios (Iniciado):** Visualización de especialidades y doctores.
                    *   **Motor de Agendamiento (En Progreso):** Flujo de UI para agendamiento completo (selección de especialidad, doctor, fecha y hora). **Próximo paso: guardar citas en Firestore.**
                        *   **Roles y Permisos Modulares (Pendiente):** Sistema granular basado en "claims" de Firebase Auth para un control de acceso total y escalable a cada función de la plataforma.
                                *   `SuperAdmin`: Control total del sistema.
                                        *   `Admin`: Gestión operativa y financiera.
                                                *   `Doctor`: Gestiona su perfil, agenda y finanzas.
                                                        *   `Asistente`: Gestiona agenda y presupuestos del doctor.
                                                                *   `Paciente`: Usuario final, agenda y gestiona su salud.
                                                                        *   `Vendedor`: Refiere pacientes, participa en el sistema de gamificación.

                                                                        ---

                                                                        ## Épica 2: El Cerebro - IA Generativa y Gamificación (Pendiente)

                                                                        *Esta fase transforma la plataforma de una herramienta funcional a un asistente proactivo y motivador.*
                                                                        
                                                                        1. **El Corazón del Sistema: Credi-Pulso**
                                                                            *   **Concepto:** Credi-Pulso es el indicador de la salud y confiabilidad de un miembro dentro del ecosistema CrediSalud. No es solo un puntaje, es una representación visual de su compromiso. Se visualiza como un corazón que cambia de color y ritmo según el estado del miembro.
                                                                            *   **Gamificación:** El objetivo es incentivar el comportamiento positivo (puntualidad, pagos, referidos) y crear una red de responsabilidad comunitaria.

                                                                        2.  **Nano Banana - El Artista de la Salud:**
                                                                            *   **Módulo de Creación de Imágenes:** Se integrará una IA generativa de imágenes (nombre clave: "Nano Banana") para que los doctores puedan crear visualizaciones explicativas de procedimientos complejos para sus pacientes. Ejemplo: "Crea una imagen de una endodoncia simplificada para un niño".

                                                                        3.  **Agendamiento Inteligente:**
                                                                                *   **IA Optimizadora de Agenda:** Un agente de IA que, opcionalmente, podrá reorganizar la agenda de un doctor para minimizar huecos, agrupar procedimientos similares y maximizar la eficiencia, aprendiendo de las preferencias del doctor.
                                                                                    *   **Sugerencias Proactivas:** La IA sugerirá al paciente los 3 mejores horarios basándose en su historial, la urgencia y la disponibilidad cruzada de doctores y equipos.

                                                                        ---
                                                                        
                                                                        ## El Sistema Credi-Pulso: Reglas y Lógica de Gamificación

Este sistema es la piedra angular de la comunidad CrediSalud. Un Credi-Pulso alto desbloquea mejores beneficios y condiciones de financiamiento.

### **Niveles y Beneficios (Escala de Producción: 1-1000 pts)**

| Nivel                 | Rango de Puntos | Color del Pulso | Beneficios Clave                                                                        |
| --------------------- | --------------- | --------------- | --------------------------------------------------------------------------------------- |
| **Nuevo Amigo**       | 0 - 249         | ⚪️ Gris (Tenue) | Acceso al marketplace, agendamiento y financiamiento básico con condiciones estándar.     |
| **Miembro Confiable** | 250 - 499       | 🟢 Verde (Estable) | Pequeño descuento en comisiones, acceso prioritario a promociones.                      |
| **Embajador Saludable** | 500 - 999       | 🔵 Azul (Vibrante) | Mejores tasas de financiamiento, bonificaciones por referidos de alto valor.        |
| **Socio VIP**         | 1000+           | 🟣 Púrpura (Radiante) | Comisiones mínimas, acceso a servicios exclusivos, atención de conserje.             |

                                                                        ---

                                                                        ### **Sistema de Puntuación: Ganar y Perder Credi-Pulso**

                                                                        #### **Acciones para GANAR puntos:**

| Acción                                            | Puntos Otorgados | Notas                                                                                                |
| ------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------- |
| **Registro Completo**                             | +25 pts          | Por completar el perfil al 100% (nombre, teléfono, etc.).                                            |
| **Crear Primera Cita**                            | +10 pts          | Un pequeño impulso para empezar.                                                                     |
| **Asistencia Confirmada y Puntual**               | +30 pts          | Se otorga cuando la cita es marcada como "atendida".                                                 |
| **Valoración Post-Consulta**                      | +20 pts          | Incentiva el feedback y confirma la asistencia.                                                      |
| **Referido Registrado**                           | +15 pts          | Cuando un nuevo usuario se registra con tu código.                                                   |
| **Referido Completa Primera Cita**                | +50 pts          | Recompensa por traer un miembro activo al ecosistema.                                                |
| **Formalización de Plan (Pago de Gastos Adm.)**   | +100 pts         | Un hito importante que demuestra compromiso financiero.                                              |
| **Pago de Cuota a Tiempo**                        | +20 pts/cuota    | La base para mantener un pulso saludable.                                                            |
| **Tu Referido Paga su Cuota a Tiempo**            | +5 pts/cuota     | Fomenta la responsabilidad compartida. Se aplica al "padrino" del referido.                          |
| **Cancelación de Plan Completo**                  | +150 pts         | La mayor recompensa por completar un ciclo de financiamiento.                                        |

                                                                        #### **Acciones para PERDER puntos:**

| Acción                                            | Puntos Perdidos  | Notas                                                                                                |
| ------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------- |
| **Inasistencia a Cita Confirmada**                | -50 pts          | Penaliza la falta de compromiso y el impacto en la agenda del doctor.                                |
| **Retraso en Pago de Cuota (1-5 días)**           | -15 pts          | El pulso se vuelve 🟠 **Naranja (Advertencia)**.                                                        |
| **Retraso en Pago de Cuota (+5 días)**            | -40 pts          | El pulso se vuelve 🔴 **Rojo (Crítico)**.                                                              |
| **Tu Referido se Retrasa en una Cuota**           | -10 pts          | El "padrino" asume una pequeña parte de la responsabilidad.                                          |
| **Cancelación de Cita (menos de 24h antes)**      | -10 pts          | Penalización menor que la inasistencia.                                                              |

                                                                        ---

                                                                        ## Épica 3: El Oráculo - IA Médica y Asistencial (Pendiente)

                                                                        *Esta es la fase más ambiciosa. CrediSalud se convierte en una herramienta de apoyo clínico, sin reemplazar jamás el juicio del profesional.*

                                                                        1.  **Integración de IA Médica (API Externa Segura):**
                                                                                                *   **Asistente de Pre-diagnóstico:** El paciente podrá describir sus síntomas en un chat seguro y una IA entrenada (consumida vía API, como Med-PaLM) ofrecerá un listado de posibles condiciones y la especialidad médica recomendada, agilizando el triaje.
                                                                                                    *   **Análisis de Documentos:** IA para procesar y extraer información clave de resultados de laboratorio e informes, presentándola de forma estructurada al paciente y al doctor.

                                                                                                    2.  **IA de Soporte al Doctor:**
                                                                                                        *   **Sugerencia de Planes de Tratamiento:** Basado en el diagnóstico y el historial del paciente, la IA podrá sugerir protocolos y planes de tratamiento estandarizados para que el doctor los revise, modifique y apruebe.
                                                                                                            *   **Alerta de Interacciones:** El sistema alertará al doctor sobre posibles interacciones medicamentosas o contraindicaciones basándose en el historial completo del paciente.

                                                                                                            ---

                                                                                                            ## Arquitectura Tecnológica

                                                                                                            *   **Frontend:** Next.js y TypeScript.
                                                                                                            *   **UI:** Tailwind CSS + shadcn/ui.
                                                                                                            *   **Backend y DB:** Firebase (Firestore, Auth, Cloud Functions, Storage).
                                                                                                            *   **IA y Automatización:**
                                                                                                                *   **Google Genkit:** Orquestador principal para todos los flujos de IA (verificación de perfiles, notificaciones, procesado de documentos).
                                                                                                                    *   **Google Vertex AI / APIs de Terceros:** Para los modelos de IA Médica y generación de imágenes (Nano Banana).
                                                                                                                    
```
---
### `firebase.json`
```json
{
  "hosting": {
    "source": ". resilient-functions_firebase-auth-sessions",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "frameworksBackend": {
      "region": "us-central1"
    }
  },
  "functions": {
    "source": "functions",
    "runtime": "nodejs22"
  }
}
```
---
### `functions/lib/index.js`
```javascript
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendAppointmentConfirmationEmail = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
// La función ya no es necesaria, la lógica se movió a una Server Action.
// Dejamos el archivo vacío para deshabilitarla.
admin.initializeApp();
exports.sendAppointmentConfirmationEmail = functions.firestore
    .document('appointments/{appointmentId}')
    .onCreate(async (snap, context) => {
    console.log('Función `sendAppointmentConfirmationEmail` deshabilitada. La lógica ahora vive en una Server Action.');
    return;
});
//# sourceMappingURL=index.js.map
```
---
### `functions/package.json`
```json
{
  "name": "credipulso-functions",
  "version": "1.0.0",
  "main": "lib/index.js",
  "scripts": {
    "build": "tsc",
    "serve": "npm run build && firebase emulators:start --only functions",
    "shell": "npm run build && firebase functions:shell",
    "start": "npm run shell",
    "deploy": "firebase deploy --only functions",
    "logs": "firebase functions:log"
  },
  "dependencies": {
    "firebase-admin": "^13.5.0",
    "firebase-functions": "^4.0.0"
  },
  "devDependencies": {
    "typescript": "^4.8.0",
    "firebase-functions-test": "^2.0.0",
    "@types/nodemailer": "^6.4.6"
  }
}
```
---
### `functions/src/index.ts`
```typescript
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

// La función ya no es necesaria, la lógica se movió a una Server Action.
// Dejamos el archivo vacío para deshabilitarla.

admin.initializeApp();

export const sendAppointmentConfirmationEmail = functions.firestore
  .document('appointments/{appointmentId}')
  .onCreate(async (snap, context) => {
      console.log('Función `sendAppointmentConfirmationEmail` deshabilitada. La lógica ahora vive en una Server Action.');
      return;
  });
```
---
### `functions/tsconfig.json`
```json
{
  "compilerOptions": {
    "module": "commonjs",
    "noImplicitReturns": true,
    "noUnusedLocals": true,
    "outDir": "lib",
    "sourceMap": true,
    "strict": true,
    "target": "es2017",
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "compileOnSave": true,
  "include": [
    "src"
  ]
}
```
---
### `next-env.d.ts`
```typescript
/// <reference types="next" />
/// <reference types="next/image-types/global" />

// NOTE: This file should not be edited
// see https://nextjs.org/docs/basic-features/typescript for more information.
```
---
### `next.config.js`
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'storage.googleapis.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'encrypted-tbn0.gstatic.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

module.exports = nextConfig;
```
---
### `package.json`
```json
{
  "name": "credisalud-app",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "db:seed": "tsc -p tsconfig.scripts.json && node scripts/seed-firestore.js"
  },
  "dependencies": {
    "@radix-ui/react-alert-dialog": "^1.1.15",
    "@radix-ui/react-avatar": "^1.1.10",
    "@radix-ui/react-checkbox": "^1.0.4",
    "@radix-ui/react-dialog": "^1.1.15",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-label": "^2.0.2",
    "@radix-ui/react-progress": "^1.1.7",
    "@radix-ui/react-select": "^2.2.6",
    "@radix-ui/react-slot": "^1.0.2",
    "@radix-ui/react-switch": "^1.1.0",
    "@radix-ui/react-tabs": "^1.1.13",
    "@radix-ui/react-toast": "^1.2.15",
    "@tanstack/react-table": "^8.17.3",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.1",
    "date-fns": "^3.6.0",
    "firebase": "^10.12.2",
    "framer-motion": "^12.23.24",
    "googleapis": "^162.0.0",
    "lucide-react": "^0.395.0",
    "next": "14.2.4",
    "nodemailer": "^6.9.14",
    "react": "^18",
    "react-big-calendar": "^1.19.4",
    "react-day-picker": "^8.10.1",
    "react-dom": "^18",
    "react-hot-toast": "^2.6.0",
    "react-icons": "^5.2.1",
    "tailwind-merge": "^2.3.0",
    "tailwindcss-animate": "^1.0.7"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/nodemailer": "^6.4.15",
    "@types/react": "^18",
    "@types/react-big-calendar": "^1.16.3",
    "@types/react-dom": "^18",
    "autoprefixer": "^10.4.19",
    "eslint": "^8",
    "eslint-config-next": "14.2.4",
    "firebase-admin": "^13.5.0",
    "postcss": "^8.4.38",
    "tailwindcss": "^3.4.1",
    "ts-node": "^10.9.2",
    "typescript": "^5"
  }
}
```
---
### `postcss.config.js`
```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```
---
### `project_blueprint.md`
```markdown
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
```
---
### `src/app/dashboard/admin/appointments/columns.tsx`
```typescript
'use client'

import type { ColumnDef } from '@tanstack/react-table'
import type { AppointmentWithPatient } from '@/types'
import { Timestamp, doc, runTransaction, collection, addDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { ArrowUpDown, MoreHorizontal, CheckCircle, XCircle, CalendarClock, DollarSign, CheckSquare, RotateCcw, Eye, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';
import { useRouter } from 'next/navigation'

const capitalizeWords = (str: string | undefined): string => {
  if (!str) return 'N/A';
  return str.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
};


// Lógica de actualización de estado de cita y Credi-Pulso
const handleUpdateStatus = async (appointment: AppointmentWithPatient, status: 'confirmada' | 'cancelada' | 'completada' | 'paid_at_clinic', toast: (options: any) => void) => {
  if (!appointment.patientId) {
    console.error("Error: patientId no está definido en la cita.");
    toast({
        variant: "destructive",
        title: "Error de Datos",
        description: "No se pudo encontrar el ID del paciente para esta cita.",
    });
    return;
  }
  
  const appointmentRef = doc(db, 'appointments', appointment.id);
  const profileRef = doc(db, 'profiles', appointment.patientId);

  try {
    await runTransaction(db, async (transaction) => {
      const profileDoc = await transaction.get(profileRef);
      if (!profileDoc.exists()) {
        throw new Error("El perfil del paciente no fue encontrado.");
      }

      const currentStatus = appointment.status;
      const profileData = profileDoc.data();
      const currentPulse = (profileData.crediPulse || 0) as number;
      const referrerId = profileData.referrerId; 

      // Mapeo de estados de UI a estados de DB
      const newDbStatus = status === 'paid_at_clinic' ? 'confirmada' : status;
      transaction.update(appointmentRef, { status: newDbStatus });

      if (status === 'cancelada' && currentStatus !== 'cancelada') {
        const newPulse = Math.max(0, currentPulse - 50);
        transaction.update(profileRef, { crediPulse: newPulse });
        toast({
            title: "Cita Cancelada",
            description: `Se han restado 50 puntos al paciente. Nuevo pulso: ${newPulse}`,
        });
        if (referrerId) {
             toast({
                variant: "destructive",
                title: "Impacto al Referido (Simulación)",
                description: `Se restarían 10 puntos al padrino (${referrerId}) por la cancelación.`,
            });
        }
      } else if ((status === 'completada' || status === 'paid_at_clinic') && currentStatus !== 'completada') {
        // Unificamos el aumento de puntos para pago y completada
        const pointsToAdd = status === 'paid_at_clinic' ? 15 : 30; // +15 por pagar, +30 por asistir
        const newPulse = currentPulse + pointsToAdd;
        transaction.update(profileRef, { crediPulse: newPulse });
         toast({
            title: status === 'completada' ? "Cita Completada" : "Pago Registrado",
            description: `Se han sumado ${pointsToAdd} puntos al paciente. Nuevo pulso: ${newPulse}`,
        });
        if (referrerId) {
             toast({
                title: "Impacto al Referido (Simulación)",
                description: `Se sumarían puntos al padrino (${referrerId}) por la asistencia del referido.`,
            });
        }
      } else if (status === 'confirmada' && currentStatus !== 'confirmada') {
         toast({
            title: "Cita Confirmada",
            description: `El estado de la cita ha sido actualizado a 'Confirmada'.`,
        });
      }
    });

  } catch (error: any) {
    console.error("Error al actualizar el estado de la cita: ", error);
    toast({
        variant: "destructive",
        title: "Error en la transacción",
        description: error.message || "No se pudo completar la operación.",
    });
  }
};

const handleCreateProposal = async (appointment: AppointmentWithPatient, toast: (options: any) => void, router: any) => {
    if (!appointment.id) {
         toast({ variant: 'destructive', title: "Error", description: "Esta cita no tiene un ID válido para crear una propuesta." });
         return;
    }
    try {
        const proposalData: { [key: string]: any } = {
            appointmentId: appointment.id,
            patientUid: appointment.patientUid,
            doctorName: appointment.doctorName,
            status: 'draft',
            createdAt: Timestamp.now(),
        };

        if (appointment.patientName) proposalData.patientName = appointment.patientName;
        if (appointment.specialty) proposalData.specialty = appointment.specialty;
        
        const newProposalRef = await addDoc(collection(db, "proposals"), proposalData);

        toast({ title: "Propuesta creada", description: "Redirigiendo a la página de edición..." });
        router.push(`/dashboard/admin/proposals/${newProposalRef.id}`);
    } catch (error) {
        console.error("Error al crear la propuesta:", error);
        toast({ variant: 'destructive', title: "Error", description: "No se pudo crear la propuesta." });
    }
  };


// Convertir 'columns' en una función que recibe props.
export const getColumns = ({ onViewDetails }: { onViewDetails: (appointment: AppointmentWithPatient) => void }): ColumnDef<AppointmentWithPatient>[] => {
  const { toast } = useToast();
  const router = useRouter();

  return [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'patientName',
      header: 'Paciente',
      cell: ({ row }) => capitalizeWords(row.getValue('patientName')),
    },
    {
      accessorKey: 'specialty',
      header: 'Especialidad',
      cell: ({ row }) => capitalizeWords(row.getValue('specialty')),
    },
    {
      accessorKey: 'doctorName',
      header: 'Doctor',
      cell: ({ row }) => capitalizeWords(row.getValue('doctorName')),
    },
    {
      accessorKey: 'appointmentDate',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Fecha y Hora
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => {
        const timestamp = row.getValue('appointmentDate') as Timestamp
        if (!timestamp || typeof timestamp.toDate !== 'function') return <div className="text-left text-muted-foreground">Fecha inválida</div>;
        const date = timestamp.toDate()
        return <div className="text-left">{format(date, "d MMM yyyy, h:mm a", { locale: es })}</div>
      },
    },
    {
      accessorKey: 'status',
      header: 'Estado',
      cell: ({ row }) => {
        const status = row.getValue('status') as string;
        
        const statusTranslations: { [key: string]: string } = {
          programada: 'Programada',
          confirmada: 'Confirmada',
          cancelada: 'Cancelada',
          completada: 'Completada',
          clinic_payment_pending: 'Pend. Pago Clínica',
        };
        const translatedStatus = statusTranslations[status] || status;

        const statusClasses = cn('font-medium rounded-full px-2 py-1 text-xs inline-flex items-center gap-1', {
          'bg-blue-100 text-blue-800': status === 'programada',
          'bg-green-100 text-green-800': status === 'confirmada',
          'bg-red-100 text-red-800': status === 'cancelada',
          'bg-purple-100 text-purple-800': status === 'completada',
          'bg-yellow-100 text-yellow-800': status === 'clinic_payment_pending',
        });
        
        let Icon = CalendarClock;
        if (status === 'confirmada') Icon = CheckCircle;
        if (status === 'cancelada') Icon = XCircle;
        if (status === 'completada') Icon = CheckSquare;
        if (status === 'clinic_payment_pending') Icon = DollarSign;

        return (
          <span className={statusClasses}>
            <Icon className="h-3 w-3" />
            {translatedStatus}
          </span>
        )
      },
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const appointment = row.original

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => onViewDetails(appointment)}>
                <Eye className="mr-2 h-4 w-4" />
                Ver Detalles
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleCreateProposal(appointment, toast, router)}>
                <FileText className="mr-2 h-4 w-4" />
                Crear Presupuesto
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleUpdateStatus(appointment, 'confirmada', toast)}
                disabled={appointment.status === 'confirmada' || appointment.status === 'completada'}
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                {appointment.status === 'cancelada' ? 'Re-Activar Cita' : 'Confirmar Cita'}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleUpdateStatus(appointment, 'completada', toast)}
                disabled={appointment.status !== 'confirmada'}
              >
                <CheckSquare className="mr-2 h-4 w-4" />
                Marcar como Completada
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleUpdateStatus(appointment, 'cancelada', toast)}
                className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                disabled={['cancelada', 'completada'].includes(appointment.status)}
              >
                <XCircle className="mr-2 h-4 w-4" />
                Cancelar Cita
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(appointment.patientEmail)}
              >
                Copiar Email Paciente
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
```
---
### `src/app/dashboard/admin/appointments/data-table.tsx`
```typescript
'use client'

import * as React from 'react'
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
}

export function DataTable<TData, TValue>({
  columns,
  data,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [rowSelection, setRowSelection] = React.useState({})

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
     onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      rowSelection,
    },
  })

  return (
    <div className="rounded-lg border bg-card">
       <div className="flex items-center p-4">
        <Input
          placeholder="Filtrar por paciente..."
          value={(table.getColumn('patientName')?.getFilterValue() as string) ?? ''}
          onChange={(event) =>
            table.getColumn('patientName')?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />
      </div>
      <div className="border-t">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No hay resultados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
       <div className="flex items-center justify-end space-x-2 p-4 border-t">
         <div className="flex-1 text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length} de{' '}
            {table.getFilteredRowModel().rows.length} fila(s) seleccionada(s).
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Siguiente
        </Button>
      </div>
    </div>
  )
}
```
---
### `src/app/dashboard/admin/appointments/day/[date]/page.tsx`
```typescript
'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { collection, query, where, getDocs, Timestamp, orderBy, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, UserProfile } from '@/types';
import { format, parseISO, startOfDay, endOfDay, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, User, Phone, Clock, MapPin, Tag, Edit, Trash2, FileText, ChevronLeft, HeartPulse } from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";


interface AppointmentWithPatient extends Appointment {
  patientProfile?: UserProfile;
}

const AppointmentDayCard = ({ appointment }: { appointment: AppointmentWithPatient }) => {
  const router = useRouter();
  const { toast } = useToast();
  // Defensa contra Timestamps inválidos
  const date = (appointment.appointmentDate instanceof Timestamp) ? appointment.appointmentDate.toDate() : null;
  
  if (!date || !isValid(date)) return null;

  const handleCreateProposal = async () => {
    if (!appointment.id) {
         toast({ variant: 'destructive', title: "Error", description: "Esta cita no tiene un ID válido para crear una propuesta." });
         return;
    }
    try {
        // Lógica corregida y robusta para crear la propuesta
        const proposalData: { [key: string]: any } = {
            appointmentId: appointment.id,
            patientUid: appointment.patientUid,
            doctorName: appointment.doctorName,
            status: 'draft',
            createdAt: Timestamp.now(),
        };

        if (appointment.patientName) {
            proposalData.patientName = appointment.patientName;
        }
        if (appointment.specialty) {
            proposalData.specialty = appointment.specialty;
        }
        
        const newProposalRef = await addDoc(collection(db, "proposals"), proposalData);

        toast({ title: "Propuesta creada", description: "Redirigiendo a la página de edición..." });
        router.push(`/dashboard/admin/proposals/${newProposalRef.id}`);
    } catch (error) {
        console.error("Error al crear la propuesta:", error);
        toast({ variant: 'destructive', title: "Error", description: "No se pudo crear la propuesta." });
    }
  };


  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="text-blue-600">{appointment.specialty}</CardTitle>
        <p className="text-sm text-muted-foreground">Doctor(a): {appointment.doctorName}</p>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Columna de Paciente */}
        <div className="space-y-2">
          <h3 className="font-semibold text-lg border-b pb-2">Información del Paciente</h3>
          <p className="flex items-center"><User className="w-4 h-4 mr-2" /> {appointment.patientName}</p>
          <p className="flex items-center"><Phone className="w-4 h-4 mr-2" /> {appointment.patientPhone || 'No disponible'}</p>
        </div>

        {/* Columna de Cita */}
        <div className="space-y-2">
          <h3 className="font-semibold text-lg border-b pb-2">Detalles de la Cita</h3>
          <p className="flex items-center"><Clock className="w-4 h-4 mr-2" /> {format(date, 'h:mm a', { locale: es })}</p>
          <p className="flex items-center"><MapPin className="w-4 h-4 mr-2" /> {appointment.selectedCity}</p>
          <p className="flex items-center capitalize"><Tag className="w-4 h-4 mr-2" /> {appointment.status}</p>
        </div>

        {/* Columna de Acciones */}
        <div className="space-y-2 md:text-right">
            <h3 className="font-semibold text-lg border-b pb-2">Acciones</h3>
            <div className="flex flex-col items-stretch space-y-2">
                <Button size="sm" onClick={handleCreateProposal}>
                    <FileText className="w-4 h-4 mr-2" /> Agregar Presupuesto
                </Button>
                <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4 mr-2" /> Editar Cita
                </Button>
                <Button variant="destructive" size="sm">
                    <Trash2 className="w-4 h-4 mr-2" /> Anular
                </Button>
            </div>
        </div>
      </CardContent>
    </Card>
  );
};


export default function DayAppointmentsPage() {
  const [appointments, setAppointments] = useState<AppointmentWithPatient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const dateString = params.date as string;
  
  // Usamos useMemo para evitar que estas variables se recalculen en cada render
  const selectedDate = useMemo(() => dateString ? parseISO(dateString) : null, [dateString]);
  const formattedDate = useMemo(() => selectedDate ? format(selectedDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es }) : '', [selectedDate]);

  const fetchAppointments = useCallback(async () => {
    if (!selectedDate) return;
    
    setLoading(true);
    setError(null);

    try {
      const dayStart = startOfDay(selectedDate);
      const dayEnd = endOfDay(selectedDate);

      const q = query(
        collection(db, 'appointments'),
        where('appointmentDate', '>=', Timestamp.fromDate(dayStart)),
        where('appointmentDate', '<=', Timestamp.fromDate(dayEnd)),
        orderBy('appointmentDate', 'asc')
      );

      const appointmentSnapshot = await getDocs(q);

      const appointmentsData: AppointmentWithPatient[] = appointmentSnapshot.docs
        .map(doc => {
          const appData = doc.data() as Appointment;
          
          if (!appData.appointmentDate || !(appData.appointmentDate instanceof Timestamp)) {
            console.warn(`Cita ${doc.id} omitida por fecha inválida.`);
            return null;
          }

          return {
            ...appData,
            id: doc.id,
            // Ya no es necesario buscar el perfil, el nombre viene en la cita
          };
        })
        .filter((app): app is AppointmentWithPatient => app !== null); 

      setAppointments(appointmentsData);
    } catch (err: any) {
      console.error("Error fetching day's appointments:", err);
      const errorMessage = 'No se pudieron cargar las citas para este día.';
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Error de Carga",
        description: err.message || errorMessage,
      })
    } finally {
      setLoading(false);
    }
  }, [selectedDate, toast]); 

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center mb-6">
        <Button variant="outline" size="icon" onClick={() => router.push('/dashboard/admin/calendar')} className="mr-4">
            <ChevronLeft className="h-4 w-4" />
        </Button>
        <div>
            <h1 className="text-3xl font-bold">Citas del Día</h1>
            <p className="text-muted-foreground capitalize">{formattedDate}</p>
        </div>
      </div>
      
      {loading && (
        <div className="flex flex-col items-center justify-center text-center p-12 border rounded-lg bg-card">
            <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
            <p className="text-muted-foreground mt-4">Cargando citas...</p>
        </div>
      )}
      
      {error && <p className="text-destructive text-center p-8">{error}</p>}

      {!loading && !error && (
        appointments.length > 0 ? (
          <div className="space-y-6">
            {appointments.map(app => (
              <AppointmentDayCard key={app.id} appointment={app} />
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground p-8">No hay citas programadas para este día.</p>
        )
      )}
    </div>
  );
}
```
---
### `src/app/dashboard/admin/calendar/calendar.css`
```css
/* src/app/dashboard/admin/calendar/calendar.css */

/* Estilo general del contenedor del calendario */
.rbc-calendar {
  border-radius: 8px;
  border: 1px solid #e2e8f0; /* gris claro */
  font-family: var(--font-sans), sans-serif;
}

/* Barra de herramientas superior */
.rbc-toolbar {
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #f8fafc; /* un fondo muy ligero */
}

.rbc-toolbar .rbc-toolbar-label {
  font-size: 1.25rem; /* 20px */
  font-weight: 600;
  color: #1e293b; /* gris oscuro */
}

/* Estilo de los botones de la barra de herramientas (Hoy, Anterior, Siguiente) */
.rbc-toolbar button {
  color: #475569; /* gris medio */
  background-color: white;
  border: 1px solid #cbd5e1;
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}

.rbc-toolbar button:hover, .rbc-toolbar button:focus {
  background-color: #f1f5f9; /* gris muy claro al pasar el ratón */
  border-color: #94a3b8;
  color: #1e293b;
}

/* Botón activo (Hoy, o la vista actual) */
.rbc-toolbar button.rbc-active {
  background-color: #eff6ff; /* azul muy claro */
  border-color: #3b82f6; /* azul */
  color: #2563eb; /* azul oscuro */
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

/* Encabezados de día (lun, mar, mié...) */
.rbc-header {
  padding: 0.75rem 0;
  text-align: center;
  font-weight: 500;
  color: #475569;
  border-bottom: 1px solid #e2e8f0;
}

/* Celdas del calendario */
.rbc-month-view, .rbc-time-view {
  border: none;
}

.rbc-day-bg {
  border-left: 1px solid #e2e8f0;
}
.rbc-day-bg:first-child {
  border-left: none;
}

.rbc-month-row {
  border-bottom: 1px solid #e2e8f0;
}

/* Celda del día de hoy */
.rbc-today {
  background-color: #f0f9ff; /* azul extra claro */
}

/* Eventos (Citas) */
.rbc-event {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  color: white;
  font-weight: 500;
  border: none;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.rbc-event, .rbc-day-slot .rbc-background-event {
    border: none !important;
}

.rbc-event:focus {
    outline: none;
}
```
---
### `src/app/dashboard/admin/calendar/page.tsx`
```typescript
'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, dateFnsLocalizer, Event as BigCalendarEvent, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import { collection, onSnapshot, query, addDoc, doc, updateDoc, deleteDoc, Timestamp, getDoc, getDocs, runTransaction } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment as FirestoreAppointment, UserProfile } from '@/types';
import { syncGoogleCalendarEvent } from '../user-management/actions';

import 'react-big-calendar/lib/css/react-big-calendar.css';
import './calendar.css';

import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Search, HeartPulse, FileWarning, CalendarCheck2, Pencil, Save, Trash2, RefreshCw, Briefcase, Hash, Copy, FileText, DollarSign, CheckSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


const locales = { 'es': es };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek: (date: Date) => startOfWeek(date, { weekStartsOn: 1 }), getDay, locales });

interface CalendarEvent extends BigCalendarEvent {
    resource: FirestoreAppointment & { type: 'firestore' };
}

const getStatusColor = (status: string | undefined) => {
  if (!status) return '#6b7280';
  switch (status) {
    case 'confirmada': return '#10b981';
    case 'clinic_payment_pending': return '#f97316';
    case 'cancelada': return '#ef4444';
    case 'completada': return '#8b5cf6';
    default: return '#6b7280'; // 'programada' y otros
  }
};

const statusTranslations: { [key: string]: string } = {
  programada: 'Programada',
  confirmada: 'Confirmada',
  cancelada: 'Cancelada',
  completada: 'Completada',
  clinic_payment_pending: 'Pendiente de Pago en Clínica',
};


const ProcessPaymentForm = ({ appointment, onConfirm, onClose }: { appointment: FirestoreAppointment, onConfirm: (details: any) => void, onClose: () => void }) => {
    const [paymentMethod, setPaymentMethod] = useState<'cash_usd' | 'cash_ves'>('cash_usd');
    const [exchangeRate, setExchangeRate] = useState<string>('');
    const [notes, setNotes] = useState<string>('');

    const handleSubmit = () => {
        if (paymentMethod === 'cash_ves' && (!exchangeRate || parseFloat(exchangeRate) <= 0)) {
            alert('Por favor, introduce una tasa de cambio válida.');
            return;
        }
        onConfirm({
            paymentMethod,
            exchangeRate: paymentMethod === 'cash_ves' ? parseFloat(exchangeRate) : null,
            notes,
        });
    };

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Procesar Pago en Clínica</DialogTitle>
                    <DialogDescription>
                        Confirma los detalles del pago recibido para la cita de <strong>{appointment.patientName}</strong>.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="p-4 rounded-lg bg-secondary text-center">
                        <Label>Monto Total de la Consulta</Label>
                        <p className="text-3xl font-bold text-primary">${(appointment.consultationPrice || 0).toFixed(2)}</p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="payment-method">Método de Pago</Label>
                        <Select value={paymentMethod} onValueChange={(value: 'cash_usd' | 'cash_ves') => setPaymentMethod(value)}>
                            <SelectTrigger id="payment-method">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="cash_usd">Efectivo (USD)</SelectItem>
                                <SelectItem value="cash_ves">Efectivo (Bolívares)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    {paymentMethod === 'cash_ves' && (
                        <div className="space-y-2">
                            <Label htmlFor="exchange-rate">Tasa de Cambio (Bs. por USD)</Label>
                            <Input 
                                id="exchange-rate" 
                                type="number" 
                                placeholder="Ej: 36.50" 
                                value={exchangeRate}
                                onChange={(e) => setExchangeRate(e.target.value)}
                            />
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="payment-notes">Notas o Referencia (Opcional)</Label>
                        <Input 
                            id="payment-notes" 
                            placeholder="Ej: Pago parcial, billete de..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">Cancelar</Button>
                    </DialogClose>
                    <Button type="button" onClick={handleSubmit}>Confirmar Pago</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};


// Se exporta para poder usarlo en otras páginas como /dashboard/operations-center
export const AppointmentDetailPanel = ({ event, onClose }: { event: CalendarEvent | null, onClose: () => void }) => {
    const router = useRouter();
    const { toast } = useToast();
    const [isEditing, setIsEditing] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [editableResource, setEditableResource] = useState(event?.resource);
    const [patientProfile, setPatientProfile] = useState<UserProfile | null>(null);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);

    useEffect(() => {
        setEditableResource(event?.resource);
        setIsEditing(false);

        const fetchPatientProfile = async () => {
            if (event?.resource?.patientUid) {
                const uid = event.resource.patientUid;
                const profileRef = doc(db, 'profiles', uid);
                const profileSnap = await getDoc(profileRef);
                if (profileSnap.exists()) {
                    setPatientProfile(profileSnap.data() as UserProfile);
                } else {
                    setPatientProfile(null);
                }
            } else {
                setPatientProfile(null);
            }
        };

        fetchPatientProfile();
    }, [event]);

    if (!event || !editableResource) {
        return null;
    }
    
    const resource = editableResource;

    const handleSyncCalendar = async () => {
        if (!resource?.id || !event?.start) {
            toast({ variant: 'destructive', title: "Datos incompletos", description: "No se puede sincronizar sin un ID de cita y una fecha." });
            return;
        }

        setIsSyncing(true);

        const appointmentToSync = {
            id: resource.id,
            patientName: resource.patientName,
            doctorName: resource.doctorName,
            specialty: resource.specialty,
            appointmentDate: event.start,
            googleEventId: resource.googleEventId,
        };

        const result = await syncGoogleCalendarEvent(appointmentToSync as any);

        if (result.success && result.googleEventId) {
            toast({
                title: "Sincronización Exitosa",
                description: `La cita ha sido ${resource.googleEventId ? 'actualizada' : 'creada'} en Google Calendar.`,
            });
            onClose();
        } else {
            toast({
                variant: 'destructive',
                title: "Error de Sincronización",
                description: result.error || "Ocurrió un error inesperado.",
            });
        }
        setIsSyncing(false);
    };

    const handleCreateProposal = async () => {
        if (!resource.id) {
             toast({ variant: 'destructive', title: "Error", description: "Esta cita no tiene un ID válido para crear una propuesta." });
             return;
        }
        try {
            const proposalData: { [key: string]: any } = {
                appointmentId: resource.id,
                patientUid: resource.patientUid,
                doctorName: resource.doctorName,
                status: 'draft',
                createdAt: Timestamp.now(),
            };

            if (resource.patientName) proposalData.patientName = resource.patientName;
            if (resource.specialty) proposalData.specialty = resource.specialty;
            
            const newProposalRef = await addDoc(collection(db, "proposals"), proposalData);

            toast({ title: "Propuesta creada", description: "Redirigiendo a la página de edición..." });
            router.push(`/dashboard/admin/proposals/${newProposalRef.id}`);
        } catch (error) {
            console.error("Error al crear la propuesta:", error);
            toast({ variant: 'destructive', title: "Error", description: "No se pudo crear la propuesta." });
        }
    };
    
    const handleUpdateAppointment = async () => {
        if (!editableResource || !editableResource.id) return;
        const appointmentRef = doc(db, 'appointments', editableResource.id);
        try {
            await updateDoc(appointmentRef, {
                patientName: editableResource.patientName,
                doctorName: editableResource.doctorName,
                specialty: editableResource.specialty
            });
            toast({ title: "Cita Actualizada", description: "Los detalles de la cita se han guardado." });
            setIsEditing(false);
            onClose();
        } catch (error) {
            console.error("Error al actualizar la cita:", error);
            toast({ variant: 'destructive', title: "Error", description: "No se pudo actualizar la cita." });
        }
    };

    const handleDeleteAppointment = async () => {
        if (!resource.id) return;
        try {
            await deleteDoc(doc(db, 'appointments', resource.id));
            toast({ title: "Cita Eliminada", description: "La cita ha sido eliminada permanentemente." });
            onClose();
        } catch (error) {
            console.error("Error al eliminar la cita:", error);
            toast({ variant: 'destructive', title: "Error", description: "No se pudo eliminar la cita." });
        }
    };

    const handleProcessPayment = async (paymentDetails: any) => {
        if (!resource || !resource.id || !resource.patientUid) {
            toast({ variant: 'destructive', title: "Error", description: "Faltan datos para registrar el pago." });
            return;
        }

        const appointmentRef = doc(db, 'appointments', resource.id);
        const profileRef = doc(db, 'profiles', resource.patientUid);

        try {
            await runTransaction(db, async (transaction) => {
                const profileDoc = await transaction.get(profileRef);
                if (!profileDoc.exists()) {
                    throw new Error("El perfil del paciente no fue encontrado.");
                }
                const profileData = profileDoc.data();
                const currentPulse = (profileData.crediPulse || 0) as number;
                
                transaction.update(appointmentRef, { 
                    status: 'completada',
                    paymentMethod: paymentDetails.paymentMethod,
                    exchangeRate: paymentDetails.exchangeRate,
                    paymentNotes: paymentDetails.notes,
                    paidAt: Timestamp.now(),
                });
                transaction.update(profileRef, { crediPulse: currentPulse + 15 });
            });

            toast({ title: "Pago Procesado", description: "La cita se marcó como completada y la información de pago fue guardada." });
            setIsProcessingPayment(false);
            onClose();
        } catch (error: any) {
            console.error("Error al procesar el pago:", error);
            toast({ variant: 'destructive', title: "Error en la transacción", description: error.message || "No se pudo registrar el pago." });
            setIsProcessingPayment(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setEditableResource(prev => {
            if (!prev) return prev;
            return { ...prev, [name]: value };
        });
    };
    
    const handleCopyCode = (code: string | undefined) => {
        if (code) {
          navigator.clipboard.writeText(code);
          toast({title: '¡Copiado!', description: 'El código de referido ha sido copiado.'});
        }
    };

    const patientFullName = patientProfile ? `${patientProfile.nombre || ''} ${patientProfile.apellido || ''}`.trim() : resource.patientName;
    const translatedStatus = statusTranslations[resource.status] || resource.status;
    const startDate = resource.appointmentDate instanceof Timestamp ? resource.appointmentDate.toDate() : new Date(resource.appointmentDate);
    const canProcessPayment = resource.status === 'clinic_payment_pending' || resource.status === 'confirmada';
    const consultationPrice = resource.consultationPrice || 0;

    return (
        <>
        <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-xl z-50 p-6 flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Detalles de la Cita</h2>
                {!isEditing ? (
                    <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                        <Pencil className="h-4 w-4 mr-2" />
                        Editar
                    </Button>
                ) : (
                     <Button variant="default" size="sm" onClick={handleUpdateAppointment}>
                        <Save className="h-4 w-4 mr-2" />
                        Guardar Cambios
                    </Button>
                )}
            </div>

            <div className="flex-grow space-y-4 overflow-y-auto pr-2">
                 <div className="space-y-1">
                    <Label htmlFor="patientName">Paciente</Label>
                    {isEditing ? (
                        <Input id="patientName" name="patientName" value={ editableResource?.patientName || ''} onChange={handleInputChange} />
                    ) : (
                        <p className="text-muted-foreground">{patientFullName || 'Cargando...'}</p>
                    )}
                </div>
                <div className="space-y-1">
                    <Label htmlFor="doctorName">Doctor</Label>
                    {isEditing ? (
                        <Input id="doctorName" name="doctorName" value={editableResource?.doctorName || ''} onChange={handleInputChange} />
                    ) : (
                        <p className="text-muted-foreground">{resource.doctorName}</p>
                    )}
                </div>
                <div className="space-y-1">
                    <Label htmlFor="specialty">Especialidad</Label>
                     {isEditing ? (
                        <Input id="specialty" name="specialty" value={editableResource?.specialty || ''} onChange={handleInputChange} />
                    ) : (
                        <p className="text-muted-foreground">{resource.specialty || 'No especificada'}</p>
                    )}
                </div>
                 <div className="space-y-1">
                    <Label>Estado</Label>
                    <p className="text-muted-foreground capitalize">{translatedStatus}</p>
                </div>
                <div className="space-y-1">
                    <Label>Fecha</Label>
                    <p className="text-muted-foreground">{isValid(startDate) ? format(startDate, "d MMM yyyy, h:mm a", { locale: es }) : 'N/A'}</p>
                </div>
                <div className="space-y-1">
                    <Label>Tipo de Consulta</Label>
                    <div className="flex items-center text-muted-foreground">
                        <Briefcase className="h-4 w-4 mr-2"/>
                        <p className="capitalize">{resource.consultationType || 'No especificado'}</p>
                    </div>
                </div>
                <div className="space-y-1">
                    <Label>ID de Cita</Label>
                    <div className="flex items-center text-muted-foreground">
                        <Hash className="h-4 w-4 mr-2"/>
                        <p className="font-mono text-xs">{resource.id}</p>
                    </div>
                </div>
                <div className="space-y-1">
                    <Label>ADN Cliente (Referido)</Label>
                    <div className="flex items-center justify-between w-full p-2 rounded-md bg-secondary">
                        <p className="font-mono text-sm font-bold text-primary tracking-widest">{patientProfile?.referralCode || 'Cargando...'}</p>
                        <Button variant="ghost" size="icon" onClick={() => handleCopyCode(patientProfile?.referralCode)}>
                            <Copy className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>

            <div className="flex-shrink-0 space-y-2 mt-6 border-t pt-6">
                 {canProcessPayment && (
                     <Button className="w-full bg-green-600 hover:bg-green-700" disabled={isEditing || isSyncing} onClick={() => setIsProcessingPayment(true)}>
                        <DollarSign className="h-4 w-4 mr-2" /> Procesar Pago
                    </Button>
                 )}
                 <Button className="w-full" onClick={handleSyncCalendar} disabled={isEditing || isSyncing}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                    {isSyncing ? 'Sincronizando...' : (resource.googleEventId ? 'Refrescar en Google' : 'Crear en Google')}
                </Button>
                 <Button className="w-full" onClick={handleCreateProposal} disabled={isEditing || isSyncing}>
                    <FileText className="h-4 w-4 mr-2" /> Agregar Presupuesto
                </Button>
                <Button variant="outline" className="w-full" onClick={() => { setIsEditing(false); onClose(); }}>
                    {isEditing ? 'Cancelar Edición' : 'Cerrar'}
                </Button>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                         <Button variant="destructive" className="w-full" disabled={isEditing || isSyncing}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Eliminar Cita
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta acción es permanente y no se puede deshacer. La cita se eliminará
                                de la base de datos para siempre.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDeleteAppointment} className="bg-destructive hover:bg-destructive/90">
                                Sí, eliminar cita
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
        {isProcessingPayment && (
            <ProcessPaymentForm 
                appointment={resource}
                onConfirm={handleProcessPayment}
                onClose={() => setIsProcessingPayment(false)}
            />
        )}
        </>
    );
};

export default function GlobalCalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, 'appointments'));

    const unsubscribe = onSnapshot(q, async (appointmentSnapshot) => {
        let processingErrorOccurred = false;
        
        const profilesMap = new Map<string, UserProfile>();
        try {
            const profilesSnapshot = await getDocs(collection(db, 'profiles'));
            profilesSnapshot.forEach(doc => {
                profilesMap.set(doc.id, { id: doc.id, ...doc.data() } as UserProfile);
            });
        } catch (profileError) {
            console.error("Error crítico: no se pudieron cargar los perfiles de usuario.", profileError);
            setError("No se pudieron cargar los perfiles de usuario, los nombres pueden no aparecer.");
        }

        const appointmentEvents = appointmentSnapshot.docs.map(doc => {
            const apt = doc.data() as FirestoreAppointment;
            
            if (!apt.appointmentDate || !(apt.appointmentDate instanceof Timestamp)) {
                console.warn(`Cita con ID ${doc.id} omitida por fecha inválida o ausente.`);
                processingErrorOccurred = true;
                return null;
            }

            const startDate = apt.appointmentDate.toDate();
            if (!isValid(startDate)) {
                console.warn(`Cita con ID ${doc.id} omitida por conversión de fecha inválida.`);
                processingErrorOccurred = true;
                return null;
            }

            let patientName = apt.patientName || '';
            if ((!patientName || patientName === 'Paciente Sin Nombre') && apt.patientUid) {
                const profile = profilesMap.get(apt.patientUid);
                if (profile) {
                    patientName = `${profile.nombre || ''} ${profile.apellido || ''}`.trim();
                }
            }

            if (!patientName) {
                patientName = 'Cita sin nombre';
            }


            return {
                title: patientName,
                start: startDate,
                end: new Date(startDate.getTime() + 45 * 60000), // Duración de 45 min
                resource: { ...apt, id: doc.id, patientName: patientName, type: 'firestore' },
            };
        }).filter((event): event is CalendarEvent => event !== null);
        
        setEvents(appointmentEvents);
        
        if (processingErrorOccurred) {
            setError("Algunas citas no se pudieron cargar debido a datos de fecha incorrectos. Revisa la consola para más detalles.");
        } else {
            setError(null);
        }
        setLoading(false);
    }, (err) => {
        const firestoreError = "No se pudieron cargar las citas: " + (err.message || "Fallo en la conexión.");
        setError(firestoreError);
        toast({ variant: "destructive", title: "Error de Base de Datos", description: firestoreError });
        setLoading(false);
    });

    return () => unsubscribe();
  }, [toast]);
  
  const handleNavigate = useCallback((newDate: Date) => {
      setDate(newDate);
  }, []);
  
  const filteredEvents = useMemo(() => {
    if (!searchTerm) return events;
    return events.filter(event => 
      String(event.title || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [events, searchTerm]);

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedEvent(event);
  };

  const handleSelectSlot = useCallback((slotInfo: { start: Date; end: Date; action: 'select' | 'click' | 'doubleClick' }) => {
    if (slotInfo.action === 'click' || slotInfo.action === 'select') {
        const formattedDate = format(slotInfo.start, 'yyyy-MM-dd');
        router.push(`/dashboard/admin/appointments/day/${formattedDate}`);
        return;
    }
  }, [router]);


  const eventStyleGetter = (event: CalendarEvent) => {
    const status = event.resource.status;
    return { style: { backgroundColor: getStatusColor(status), borderColor: 'transparent' } };
  };

  return (
    <div className="p-4 md:p-8 bg-white rounded-lg shadow-md h-full flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <div>
            <h1 className="text-3xl font-bold flex items-center gap-3"><CalendarCheck2 /> Calendario Global</h1>
            <p className="text-muted-foreground">Visualiza y gestiona todas las citas de CrediSalud.</p>
        </div>
        <div className="relative">
             {(loading) && <HeartPulse className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground animate-pulse" />}
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
            type="search"
            placeholder="Buscar por nombre de paciente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full max-w-sm pl-10"
            />
        </div>
      </header>

      {error && (
        <div className="mb-4 p-4 text-center text-amber-800 bg-amber-50 border border-amber-200 rounded-lg">
            <FileWarning className="mx-auto h-8 w-8 text-amber-500" />
            <h3 className="font-bold text-md mt-2">Advertencia de Carga</h3>
            <p className="text-sm mt-1 whitespace-pre-wrap">{error}</p>
        </div>
      )}

      <div className="flex-grow" style={{ minHeight: '80vh' }}>
        <Calendar
          localizer={localizer}
          events={filteredEvents}
          onSelectEvent={handleSelectEvent}
          onSelectSlot={handleSelectSlot}
          selectable
          onNavigate={handleNavigate}
          startAccessor="start"
          endAccessor="end"
          culture="es"
          messages={{ allDay: "Todo el día", previous: "Anterior", next: "Siguiente", today: "Hoy", month: "Mes", week: "Semana", day: "Día", agenda: "Agenda" }}
          eventPropGetter={eventStyleGetter}
          defaultView={Views.MONTH}
          date={date}
        />
      </div>
      {selectedEvent && <AppointmentDetailPanel event={selectedEvent} onClose={() => setSelectedEvent(null)} />}
    </div>
  );
}
```
---
### `src/app/dashboard/admin/proposals/[id]/page.tsx`
```typescript
'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, Timestamp, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useParams, useRouter } from 'next/navigation';
import type { UserProfile } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Save, HeartPulse, Sparkles, TrendingDown, ArrowLeft, Send } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { sendProposalEmail } from '../../../admin/user-management/actions';
import { calculateFinancials, CREDIPULSE_BENEFIT_THRESHOLD } from '@/features/finance/services/financialService';

interface Proposal {
  id: string;
  appointmentId: string;
  patientName: string;
  patientUid: string;
  doctorName?: string;
  specialty?: string;
  status: 'draft' | 'sent' | 'approved' | 'rejected';
  createdAt: Timestamp;
  appointmentBudgetAmount?: number;
  doctorMinimumUpfrontPercent?: number;
  doctorSuggestedMonths?: number;
}


export default function ProposalEditPage() {
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [patientProfile, setPatientProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { id } = params;

  useEffect(() => {
    if (typeof id !== 'string') {
      setError("ID de propuesta inválido.");
      setLoading(false);
      return;
    }

    const fetchProposalAndPatient = async () => {
      try {
        const proposalRef = doc(db, 'proposals', id);
        const proposalSnap = await getDoc(proposalRef);

        if (proposalSnap.exists()) {
          const proposalData = { id: proposalSnap.id, ...proposalSnap.data() } as Proposal;
          setProposal(proposalData);

          if (proposalData.patientUid) {
            const patientRef = doc(db, 'profiles', proposalData.patientUid);
            const patientSnap = await getDoc(patientRef);
            if (patientSnap.exists()) {
              setPatientProfile(patientSnap.data() as UserProfile);
            }
          }
        } else {
          setError("No se encontró la propuesta.");
        }
      } catch (err) {
        console.error("Error al cargar los datos:", err);
        setError("Hubo un error al cargar los datos.");
      } finally {
        setLoading(false);
      }
    };

    fetchProposalAndPatient();
  }, [id]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (proposal) {
        const parsedValue = name === 'appointmentBudgetAmount' || name === 'doctorMinimumUpfrontPercent' || name === 'doctorSuggestedMonths' 
            ? parseFloat(value) || 0 
            : value;
        setProposal({ ...proposal, [name]: parsedValue });
    }
  };

  const handleSave = async (andSend: boolean = false) => {
    if (!proposal || !patientProfile) return;
    
    if (andSend) setIsSending(true);
    else setIsSaving(true);

    try {
      const proposalRef = doc(db, 'proposals', proposal.id);
      const dataToUpdate: any = {
        appointmentBudgetAmount: proposal.appointmentBudgetAmount || 0,
        doctorMinimumUpfrontPercent: proposal.doctorMinimumUpfrontPercent || 0,
        doctorSuggestedMonths: proposal.doctorSuggestedMonths || 0,
      };

      if (andSend) {
        dataToUpdate.status = 'sent';
      }

      await updateDoc(proposalRef, dataToUpdate);

      if (andSend) {
        const financials = calculateFinancials({
          doctorBudget: proposal.appointmentBudgetAmount,
          initialPercent: proposal.doctorMinimumUpfrontPercent,
          crediPulse: patientProfile?.crediPulse,
          months: proposal.doctorSuggestedMonths,
        });

        const emailResult = await sendProposalEmail({
            patientEmail: patientProfile.email,
            patientName: proposal.patientName,
            totalAmount: financials.finalTotal,
            initialPayment: financials.initialPayment.finalAmount,
            amountToFinance: financials.amountToFinance,
            suggestedMonths: proposal.doctorSuggestedMonths || 0,
            monthlyPayment: financials.monthlyPayment,
            adminFee: financials.adminFee,
        });

        if (emailResult.success) {
            toast({
                title: "Propuesta Enviada",
                description: "El presupuesto ha sido guardado y enviado al cliente.",
            });
             setProposal(prev => prev ? { ...prev, status: 'sent' } : null);
        } else {
            throw new Error(emailResult.error || "No se pudo enviar el correo.");
        }

      } else {
         toast({
            title: "Propuesta Guardada",
            description: "Los detalles del presupuesto han sido actualizados.",
        });
      }

    } catch (err) {
      console.error("Error en la operación:", err);
      toast({
        variant: "destructive",
        title: "Error",
        description: `No se pudieron guardar los cambios. ${err instanceof Error ? err.message : ''}`,
      });
    } finally {
      setIsSaving(false);
      setIsSending(false);
    }
  };
  
  const { 
    doctorBudget, 
    serviceFee, 
    finalTotal, 
    adminFee,
    adminFeeReferrerCommission,
    initialPayment,
    amountToFinance,
    monthlyPayment,
  } = calculateFinancials({
      doctorBudget: proposal?.appointmentBudgetAmount,
      initialPercent: proposal?.doctorMinimumUpfrontPercent,
      crediPulse: patientProfile?.crediPulse,
      months: proposal?.doctorSuggestedMonths,
  });

  const isProcessing = isSaving || isSending;

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /> <p className="ml-4">Cargando datos de la propuesta...</p></div>;
  }

  if (error) {
    return <div className="p-8 text-destructive bg-destructive/10 rounded-lg">Error: {error}</div>;
  }

  if (!proposal) {
    return <div className="p-8">No hay datos para mostrar.</div>;
  }
  
  const formattedStatus: {[key: string]: string} = {
      draft: 'Borrador',
      sent: 'Enviada al Cliente',
      approved: 'Aprobada',
      rejected: 'Rechazada',
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center mb-6">
        <Button variant="outline" size="icon" className="mr-4" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
            <h1 className="text-2xl md:text-3xl font-bold">Editar Propuesta de Presupuesto</h1>
            <p className="text-muted-foreground">Define los términos financieros para el tratamiento del paciente.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Columna de Formulario */}
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Información General</CardTitle>
                    <CardDescription>Detalles de la cita y paciente asociados a esta propuesta.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                    <p><strong>Paciente:</strong> {proposal.patientName || patientProfile?.nombre || 'No disponible'}</p>
                    <p><strong>Doctor:</strong> {proposal.doctorName || 'No disponible'}</p>
                    <p><strong>Especialidad:</strong> {proposal.specialty || 'No especificada'}</p>
                    <p><strong>Fecha Creación:</strong> {format(proposal.createdAt.toDate(), "d MMM yyyy", { locale: es })}</p>
                    <p><strong>Estado:</strong> <span className="font-mono bg-secondary px-2 py-1 rounded text-secondary-foreground">{formattedStatus[proposal.status] || proposal.status}</span></p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Definir Presupuesto del Doctor</CardTitle>
                    <CardDescription>Introduce los montos y condiciones de financiamiento base.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="appointmentBudgetAmount">Monto del Presupuesto (para el Doctor) ($)</Label>
                        <Input id="appointmentBudgetAmount" name="appointmentBudgetAmount" type="number" placeholder="Ej: 1500" value={proposal.appointmentBudgetAmount || ''} onChange={handleInputChange} disabled={isProcessing} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="doctorMinimumUpfrontPercent">Porcentaje Inicial Mínimo (%)</Label>
                            <Input id="doctorMinimumUpfrontPercent" name="doctorMinimumUpfrontPercent" type="number" placeholder="Ej: 20" value={proposal.doctorMinimumUpfrontPercent || ''} onChange={handleInputChange} disabled={isProcessing}/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="doctorSuggestedMonths">Meses de Financiación</Label>
                            <Input id="doctorSuggestedMonths" name="doctorSuggestedMonths" type="number" placeholder="Ej: 12" value={proposal.doctorSuggestedMonths || ''} onChange={handleInputChange} disabled={isProcessing}/>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="flex-col sm:flex-row items-center gap-4">
                    <Button onClick={() => handleSave(false)} disabled={isProcessing}>
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                    </Button>
                    <Button onClick={() => handleSave(true)} disabled={isProcessing}>
                        {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                        {isSending ? 'Enviando...' : 'Guardar y Enviar al Cliente'}
                    </Button>
                    <p className="text-xs text-muted-foreground text-center sm:text-left">El cliente recibirá un correo con el monto final y su inicial requerida.</p>
                </CardFooter>
            </Card>
        </div>

        {/* Columna de Análisis */}
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Cálculo de Financiamiento</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex justify-between items-center"><span className="text-muted-foreground">Presupuesto Doctor:</span> <span className="font-semibold">${doctorBudget.toFixed(2)}</span></div>
                    <div className="flex justify-between items-center"><span className="text-muted-foreground">Comisión Servicio (15%):</span> <span className="font-semibold">${serviceFee.toFixed(2)}</span></div>
                    <div className="flex justify-between items-center text-lg font-bold border-t pt-2 mt-2"><span className="text-foreground">Monto Final Cliente:</span> <span className="text-primary">${finalTotal.toFixed(2)}</span></div>
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between items-center text-sm"><span className="text-muted-foreground">+ G. Adm (4%):</span> <span className="font-semibold">${adminFee.toFixed(2)}</span></div>
                      <p className="text-xs text-muted-foreground text-right">A pagar al formalizar.</p>
                      {patientProfile && patientProfile.referrerId && (
                        <p className="text-xs text-green-600 text-right font-semibold">Comisión para referido: ${adminFeeReferrerCommission.toFixed(2)}</p>
                      )}
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary/90 to-primary text-primary-foreground">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><HeartPulse/> Análisis de Credi-Pulso</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm opacity-80">Puntuación del Paciente</p>
                    <p className="text-4xl font-bold">{patientProfile?.crediPulse ?? '...'}</p>
                    {patientProfile ? (
                        initialPayment.hasBenefit ? (
                             <div className="mt-4 flex items-start gap-3 bg-white/20 p-3 rounded-lg">
                                <Sparkles className="h-6 w-6 text-yellow-300 flex-shrink-0 mt-1" />
                                <div>
                                    <p className="font-bold">¡Beneficio Desbloqueado!</p>
                                    <p className="text-sm opacity-90">El paciente superó los {CREDIPULSE_BENEFIT_THRESHOLD} puntos. Puede abonar el 50% de la inicial para comenzar.</p>
                                </div>
                            </div>
                        ) : (
                             <div className="mt-4 flex items-start gap-3 bg-black/20 p-3 rounded-lg">
                                 <TrendingDown className="h-6 w-6 text-orange-300 flex-shrink-0 mt-1" />
                                <div>
                                    <p className="font-bold">A un paso del beneficio</p>
                                    <p className="text-sm opacity-90">Le faltan {Math.max(0, CREDIPULSE_BENEFIT_THRESHOLD - (patientProfile.crediPulse || 0))} puntos para desbloquear el descuento.</p>
                                </div>
                            </div>
                        )
                    ) : <p className="text-sm opacity-80 mt-2">Cargando perfil del paciente...</p>}
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Resumen del Plan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Pago Inicial</p>
                        {initialPayment.hasBenefit && <p className="text-xs font-semibold text-green-700 line-through">(Regular: ${initialPayment.regularAmount.toFixed(2)})</p>}
                        <p className="text-3xl font-bold text-green-600">${initialPayment.finalAmount.toFixed(2)}</p>
                    </div>
                    <div className="border-t pt-4 space-y-2">
                        <p className="text-sm text-muted-foreground">Monto a Financiar</p>
                        <p className="text-xl font-bold">${amountToFinance.toFixed(2)}</p>
                    </div>
                    <div className="border-t pt-4 space-y-2">
                        <p className="text-sm text-muted-foreground">Cuota Mensual Sugerida</p>
                        <p className="text-xl font-bold">${monthlyPayment.toFixed(2)} <span className="text-sm text-muted-foreground font-normal">x {proposal?.doctorSuggestedMonths || 0} meses</span></p>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
```
---
### `src/app/dashboard/admin/user-management/actions.ts`
```typescript
'use server';

import { google } from 'googleapis';
import { Timestamp, doc, updateDoc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config'; // Import db instance
import * as nodemailer from 'nodemailer'; // Importar Nodemailer

// Define the structure of an appointment from your app
interface Appointment {
  id: string; // ID is now mandatory
  patientName: string;
  doctorName: string;
  specialty: string;
  appointmentDate: Date | Timestamp;
  googleEventId?: string; // Optional: The ID of the Google Calendar event
}

// Define la estructura completa de los datos que la función de correo necesita
interface AppointmentEmailData {
    patientEmail?: string;
    patientName?: string;
    doctorName?: string;
    specialty?: string;
    appointmentDate: Date;
    consultationType?: string;
}

// NUEVA INTERFAZ PARA CORREO DE PRESUPUESTO
interface ProposalEmailData {
    patientEmail?: string;
    patientName?: string;
    totalAmount: number;
    initialPayment: number;
    amountToFinance: number;
    suggestedMonths: number;
    monthlyPayment: number;
    adminFee: number; // NUEVO: Gasto Administrativo
}

const capitalizeName = (name: string) => {
    if (!name) return '';
    return name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
};

const appointmentEmailConfig = {
    host: "mail.astrumweb.net",
    port: 465,
    secure: true,
    auth: {
        user: "citas@credisaludve.com",
        pass: "Clinica*25",
    },
};

const proposalEmailConfig = {
    host: "mail.astrumweb.net",
    port: 465,
    secure: true,
    auth: {
        user: "planes@credisaludve.com",
        pass: "Clinica*25",
    },
};

// --- NUEVA ACCIÓN DE SERVIDOR PARA ENVIAR CORREO DE PROPUESTA ---
export async function sendProposalEmail(proposalData: ProposalEmailData) {
    const { patientEmail, patientName, totalAmount, initialPayment, amountToFinance, suggestedMonths, monthlyPayment, adminFee } = proposalData;

    if (!patientEmail) {
        return { success: false, error: 'El correo del paciente es requerido.' };
    }

    const transporter = nodemailer.createTransport(proposalEmailConfig);
    
    const capitalizedPatientName = capitalizeName(patientName || 'paciente');
    const formatCurrency = (amount: number) => amount.toLocaleString('es-VE', { style: 'currency', currency: 'USD' });

    const mailOptions = {
        from: { 
            name: 'Planes CrediSalud', 
            address: 'planes@credisaludve.com'
        },
        to: patientEmail,
        subject: `¡Hola ${capitalizedPatientName}! Felicitaciones, tu presupuesto está listo`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; background-color: #fdfdfd;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <img src="https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/CrediSalud_1%20Logos%20y%20Variaciones.png?alt=media&token=59f65970-cdc4-42f5-b804-3ddee952c87c" alt="CrediSalud Logo" style="width: 150px;"/>
                </div>
                <h1 style="color: #2c3e50; text-align: center;">Tu Plan de Bienestar está a un Paso</h1>
                <p style="font-size: 16px;">Hola ${capitalizedPatientName},</p>
                <p style="font-size: 16px;">Hemos preparado tu presupuesto personalizado para que puedas dar el siguiente paso hacia tu bienestar. Aquí están los detalles:</p>
                
                <div style="background-color: #f0f9ff; padding: 20px; border-radius: 8px; border-left: 5px solid #3498db; text-align: left;">
                    <p style="margin: 5px 0; font-size: 16px; color: #555;">Monto Total del Plan: <strong style="float: right; color: #2c3e50;">${formatCurrency(totalAmount)}</strong></p>
                    <p style="margin: 5px 0; font-size: 14px; color: #777;">+ G. Admin (4%): <strong style="float: right; color: #777;">${formatCurrency(adminFee)}</strong> <em style="font-size:12px; display:block; text-align:right;">(A pagar al formalizar)</em></p>
                    <p style="margin: 15px 0; font-size: 16px; color: #555; border-top: 1px solid #ddd; padding-top: 15px;">Pago Inicial Requerido: <strong style="float: right; color: #16a085;">${formatCurrency(initialPayment)}</strong></p>
                    <p style="margin: 5px 0; font-size: 16px; color: #555;">Monto a Financiar: <strong style="float: right; color: #2c3e50;">${formatCurrency(amountToFinance)}</strong></p>
                    <p style="margin: 5px 0; font-size: 16px; color: #555;">Cuota Mensual Sugerida: <strong style="float: right; color: #2c3e50;">${formatCurrency(monthlyPayment)} x ${suggestedMonths} meses</strong></p>
                </div>

                <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px; margin-top: 20px; text-align: center;">
                    <h3 style="color: #2c3e50; margin-top:0;">¡Acelera tu Bienestar y Ahorra!</h3>
                    <p style="font-size: 14px; line-height: 1.6;">
                        Realiza un abono a capital o adelanta cuotas y obtén un <strong>5% de descuento</strong> por pronto pago. Además, cada pago adelantado <strong>aumenta tu Credi-Pulso</strong>, ¡desbloqueando más beneficios!
                    </p>
                     <a href="https://www.credisaludve.com/dashboard" style="display: inline-block; background-color: #e67e22; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 15px; font-weight: bold;">Ver mi propuesta</a>
                </div>

                <hr style="margin: 25px 0; border: none; border-top: 1px solid #eee;">

                <div style="text-align: center; background-color: #f0f9ff; padding: 20px; border-radius: 8px;">
                    <h2 style="color: #2c3e50; margin-top:0;">Próximos Pasos</h2>
                    <p style="font-size: 16px; line-height: 1.6;">
                        A medida que vayas avanzando en el proceso de formalización, nuestro equipo validará los requisitos necesarios para la aprobación final de tu plan. 
                        ¡Estás cada vez más cerca!
                    </p>
                     <a href="https://www.credisaludve.com/dashboard" style="display: inline-block; background-color: #16a085; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; margin-top: 20px; font-weight: bold;">Ir a mi Panel de Cliente</a>
                </div>
            </div>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error("Error al enviar el correo de propuesta:", error);
        return { success: false, error: error.message };
    }
}


// --- ACCIÓN DE SERVIDOR PARA ENVIAR CORREO DE CONFIRMACIÓN DE CITA ---
export async function sendAppointmentConfirmationEmail(appointmentData: AppointmentEmailData) {
    const { patientEmail, patientName, doctorName, specialty, appointmentDate, consultationType } = appointmentData;

    if (!patientEmail) {
        return { success: false, error: 'El correo del paciente es requerido.' };
    }

    const transporter = nodemailer.createTransport(appointmentEmailConfig);
    
    const formattedDate = new Date(appointmentDate).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const formattedTime = new Date(appointmentDate).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true });

    // Capitalizar el nombre del paciente para el saludo
    const capitalizedPatientName = capitalizeName(patientName || 'paciente');

    const mailOptions = {
        from: { 
            name: 'CrediSalud', 
            address: 'citas@credisaludve.com'
        },
        to: patientEmail,
        subject: `✅ ¡Tu Cita con ${doctorName || 'tu especialista'} está Confirmada!`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; background-color: #fdfdfd;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <img src="https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/CrediSalud_1%20Logos%20y%20Variaciones.png?alt=media&token=59f65970-cdc4-42f5-b804-3ddee952c87c" alt="CrediSalud Logo" style="width: 150px;"/>
                </div>
                <h1 style="color: #2c3e50; text-align: center;">¡Cita Agendada con Éxito!</h1>
                <p style="font-size: 16px;">Hola ${capitalizedPatientName},</p>
                <p style="font-size: 16px;">Gracias por unirte a la comunidad CrediSalud. Hemos confirmado tu cita. Aquí están los detalles:</p>
                <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; border-left: 5px solid #10b981;">
                    <p style="margin: 5px 0;"><strong>Doctor:</strong> ${doctorName || 'N/A'}</p>
                    <p style="margin: 5px 0;"><strong>Especialidad:</strong> ${specialty || 'N/A'}</p>
                    <p style="margin: 5px 0;"><strong>Fecha:</strong> ${formattedDate}</p>
                    <p style="margin: 5px 0;"><strong>Hora:</strong> ${formattedTime}</p>
                    <p style="margin: 5px 0;"><strong>Tipo:</strong> ${consultationType ? consultationType.charAt(0).toUpperCase() + consultationType.slice(1) : 'N/A'}</p>
                </div>

                <hr style="margin: 25px 0; border: none; border-top: 1px solid #eee;">

                <div style="text-align: center; background-color: #f0f9ff; padding: 20px; border-radius: 8px;">
                    <h2 style="color: #3498db; margin-top:0;">¡Felicidades! Has activado tu CrediPulso ❤️</h2>
                    <p style="font-size: 16px;">Tu CrediPulso inicial por agendar es de <strong>+10 puntos</strong>. ¡Estás en camino a grandes beneficios!</p>
                    <p style="color: #7f8c8d; font-size: 14px;">
                        <b>Asistir</b> a tu cita te dará <strong>+30 puntos</strong>, fortaleciendo tu pulso.
                        <br>
                        <b>No asistir</b> o cancelar a última hora restará <strong>-50 puntos</strong>.
                    </p>
                    <p style="margin-top: 15px; font-size: 14px;">Un CrediPulso saludable te da acceso a mejores condiciones de financiamiento y recompensas exclusivas.</p>
                    <a href="#" style="display: inline-block; background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; margin-top: 15px; font-weight: bold;">Descubre más sobre CrediPulso</a>
                </div>
            </div>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error("Error al enviar el correo de confirmación:", error);
        return { success: false, error: error.message };
    }
}


// --- ACTION TO SYNC (CREATE/UPDATE) A GOOGLE CALENDAR EVENT ---
export async function syncGoogleCalendarEvent(appointment: Appointment) {
    // --- INICIO: SOLUCIÓN TEMPORAL DE CREDENCIALES (NO USAR EN PRODUCCIÓN) ---
    const serviceAccountEmail = "clicksalud-calendar-writer@credisalud-agenda.iam.gserviceaccount.com";
    const privateKey = "-----BEGIN PRIVATE KEY-----\\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCkqPwDyozIqzaH\\nsAngkMsT2V2U39YvkoTq4Vxj/9PHuWINmoyuA31oC/F7QxdY4fyvKvoRYSDEMStZ\\nNia+ewh4PtTT+xVMvFZIUe9Ky2W9MxVyyZ9PiaSBp/PmBMcbdFZGH3ltsJE0hujg\\n6Rz2yfmbknAhSHQRmtkUf3C8pq5yEVIbORC/6j+zAWYQwNK6vUG0ULtR64v2xUD5\\nonmHiqtOXkhnB85QCavNob437cOGVfcLRtPrxnL7vteLwauZJj4hPzcTg6hmDLtP\\nzGp+1Mo6fml4FDMK79hFTghJzq9gBBeXetTKwu6LycQnvUL1dopWZ3yVcv1w4KI7\\n6sqGmAGxAgMBAAECggEABP38U4VZYLdbpjAcsYy0QnocaahCZTN2EQyzdVLvFdrh\\njZfoIFm53Gzhxa7cWykRVRJ6jcq2AIq81aXkFXHzmRkvEMz3yal7XHKS/J+Xal29\\nTotNN58swBNSbECsdHEx0SsQvnYMJfV546E/q/4GQbymJoUswzCgmJvvRCHxz6KZ\\nN0A7u32KLNq6nlN0Ywg1z6KEQKmkERrLR0TnD13QjH21Hep6rSTZnPZYaT7xKX99\\nIPA0J3O1BlpbXb74Uy+GzKBTD0hfxvvibekgk8soAEZ9H1qAgaeVa9Xmmk9jlAlW\\nxUA/XPN1hF1hYo+tFEHbvSgSCWyD/IsnB1qOp0j+YQKBgQDVRn/h4vQvt4VeVrF6\\n2XTMMGt8gUB3juckOU3/ux+p1nQ5aScfT+zKPshcZvCUbb/ARBqFg6G65NnMvjWo\\nFXM/TKGLB7xaP8WuvvlDZmaajyK5H1866S1fJHk7ECY/4QUkSHzYr+IJ7ctBuzp7\\nom3SPcOwv2oGkXFqIhaYJQCoEQKBgQDFpVMFnwJ9iyGFxFd7sxzyajCNN1pCK1Be\\nmOWzwCVYekG8xmIHUD+zGDUkQCZaRhKR6RqowMGFrjXKHolvkXjfrfSfyMHcrr+G\\n7VeBtqI/n1AS9nkwUZzXd3vmot274nCjPPO2CbeYbAyRv1cLAcZ8rqsI5k10hJEz\\nJ+K9JdBfoQKBgGnZOXLUfriH7qspf6Am+K62gUIjq+kqhVEXF70KE+boxnoP1BjY\\nQ/8ENdCWTmR8K6SyqC8Ha2ckWWwiIuMu8inCUJJ93l80M1pM8c0fr2CaFXOnPE4y\\nmBAWPAyyMSmW9kRRrZSlhhvDZxNSZu4haTvk55B7D5X+7TjtfiU4iCDhAoGBAJWi\\nae2aihckS7frg1QqseKyFJoFazcndcx4s4dYFK4cuUJDa5of3mooDKuqSZ8U6CBB\\nvCZA8QLVdvHUFrc6CqpGGCsUofkC8AwmCpcw/ztt0QDaS7wSPc0/L7XYXklN0Xs0\\nvUp3puEmBIofs7WonW5uCx1Mxx1M9GUncFlFlLGhAoGBAKX9YkSeVp80oEp4C3GL\\nnzckC/Yfv0zgrfKVbBk9IsKKMoGzyZjvVqD+PA9jqw0xeo1IU9RnwaxF7hPz7NT8\\neWWWEHLxlWdBKDHKstv6cX13clyCY6W/0JgD1hUqDy6jjNjAZ+8EusD/vWc2NvjK\\n1-fI+TmeT1fGXD3PQgKvCl1z\\n-----END PRIVATE KEY-----\\n";
    // --- FIN: SOLUCIÓN TEMPORAL DE CREDENCIALES ---

    if (!serviceAccountEmail || !privateKey) {
        const errorMsg = 'Las credenciales de la cuenta de servicio de Google no están configuradas en el servidor.';
        console.error(errorMsg);
        return { success: false, error: errorMsg };
    }

    const auth = new google.auth.GoogleAuth({
        credentials: {
            client_email: serviceAccountEmail,
            private_key: privateKey.replace(/\\n/g, '\n'),
        },
        scopes: ['https://www.googleapis.com/auth/calendar', 'https://www.googleapis.com/auth/calendar.events'],
    });

    const calendar = google.calendar({ version: 'v3', auth });

    // CORRECCIÓN: Lógica de conversión de fecha robustecida
    const startDate = appointment.appointmentDate instanceof Timestamp
        ? appointment.appointmentDate.toDate()
        : new Date(appointment.appointmentDate);

    // Si después de la conversión la fecha no es válida, detenemos la ejecución.
    if (isNaN(startDate.getTime())) {
        const errorMsg = "La fecha de la cita proporcionada no es válida.";
        console.error(errorMsg, "Valor recibido:", appointment.appointmentDate);
        return { success: false, error: errorMsg };
    }

    const endDate = new Date(startDate.getTime() + 45 * 60000);

    const eventDetails = {
        summary: `Cita: ${appointment.patientName} - Dr. ${appointment.doctorName}`,
        description: `Especialidad: ${appointment.specialty}\nID de la Cita en App: ${appointment.id}`,
        start: { dateTime: startDate.toISOString(), timeZone: 'America/Caracas' },
        end: { dateTime: endDate.toISOString(), timeZone: 'America/Caracas' },
    };

    try {
        let googleEvent;
        if (appointment.googleEventId) {
            // If event ID exists, update it
            googleEvent = await calendar.events.update({
                calendarId: 'primary',
                eventId: appointment.googleEventId,
                requestBody: eventDetails,
            });
        } else {
            // Otherwise, create a new event
            googleEvent = await calendar.events.insert({
                calendarId: 'primary',
                requestBody: eventDetails,
            });
        }

        const eventId = googleEvent.data.id;
        if (!eventId) {
            throw new Error("No event ID returned from Google Calendar API.");
        }

        // If the local appointment doesn't have the eventId, update it in Firestore
        if (!appointment.googleEventId) {
            const appointmentRef = doc(db, 'appointments', appointment.id);
            await updateDoc(appointmentRef, { googleEventId: eventId });
        }

        return { success: true, googleEventId: eventId };

    } catch (error: any) {
        console.error("Error syncing Google Calendar event:", error);
        const detailedError = error.response?.data?.error?.message || error.message || 'Unknown error.';
        return { success: false, error: `Sync failed. Detail: ${detailedError}` };
    }
}

// --- ACTION TO GET GOOGLE CALENDAR EVENTS ---
interface GetCalendarEventsParams {
    timeMin: string;
    timeMax: string;
}

export async function getUserCalendarEvents(params: GetCalendarEventsParams) {
    const { timeMin, timeMax } = params;
    
    // --- INICIO: SOLUCIÓN TEMPORAL DE CREDENCIALES (NO USAR EN PRODUCCIÓN) ---
    const serviceAccountEmail = "clicksalud-calendar-writer@credisalud-agenda.iam.gserviceaccount.com";
    const privateKey = "-----BEGIN PRIVATE KEY-----\\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCkqPwDyozIqzaH\\nsAngkMsT2V2U39YvkoTq4Vxj/9PHuWINmoyuA31oC/F7QxdY4fyvKvoRYSDEMStZ\\nNia+ewh4PtTT+xVMvFZIUe9Ky2W9MxVyyZ9PiaSBp/PmBMcbdFZGH3ltsJE0hujg\\n6Rz2yfmbknAhSHQRmtkUf3C8pq5yEVIbORC/6j+zAWYQwNK6vUG0ULtR64v2xUD5\\nonmHiqtOXkhnB85QCavNob437cOGVfcLRtPrxnL7vteLwauZJj4hPzcTg6hmDLtP\\nzGp+1Mo6fml4FDMK79hFTghJzq9gBBeXetTKwu6LycQnvUL1dopWZ3yVcv1w4KI7\\n6sqGmAGxAgMBAAECggEABP38U4VZYLdbpjAcsYy0QnocaahCZTN2EQyzdVLvFdrh\\njZfoIFm53Gzhxa7cWykRVRJ6jcq2AIq81aXkFXHzmRkvEMz3yal7XHKS/J+Xal29\\nTotNN58swBNSbECsdHEx0SsQvnYMJfV546E/q/4GQbymJoUswzCgmJvvRCHxz6KZ\\nN0A7u32KLNq6nlN0Ywg1z6KEQKmkERrLR0TnD13QjH21Hep6rSTZnPZYaT7xKX99\\nIPA0J3O1BlpbXb74Uy+GzKBTD0hfxvvibekgk8soAEZ9H1qAgaeVa9Xmmk9jlAlW\\nxUA/XPN1hF1hYo+tFEHbvSgSCWyD/IsnB1qOp0j+YQKBgQDVRn/h4vQvt4VeVrF6\\n2XTMMGt8gUB3juckOU3/ux+p1nQ5aScfT+zKPshcZvCUbb/ARBqFg6G65NnMvjWo\\nFXM/TKGLB7xaP8WuvvlDZmaajyK5H1866S1fJHk7ECY/4QUkSHzYr+IJ7ctBuzp7\\nom3SPcOwv2oGkXFqIhaYJQCoEQKBgQDFpVMFnwJ9iyGFxFd7sxzyajCNN1pCK1Be\\nmOWzwCVYekG8xmIHUD+zGDUkQCZaRhKR6RqowMGFrjXKHolvkXjfrfSfyMHcrr+G\\n7VeBtqI/n1AS9nkwUZzXd3vmot274nCjPPO2CbeYbAyRv1cLAcZ8rqsI5k10hJEz\\nJ+K9JdBfoQKBgGnZOXLUfriH7qspf6Am+K62gUIjq+kqhVEXF70KE+boxnoP1BjY\\nQ/8ENdCWTmR8K6SyqC8Ha2ckWWwiIuMu8inCUJJ93l80M1pM8c0fr2CaFXOnPE4y\\nmBAWPAyyMSmW9kRRrZSlhhvDZxNSZu4haTvk55B7D5X+7TjtfiU4iCDhAoGBAJWi\\nae2aihckS7frg1QqseKyFJoFazcndcx4s4dYFK4cuUJDa5of3mooDKuqSZ8U6CBB\\nvCZA8QLVdvHUFrc6CqpGGCsUofkC8AwmCpcw/ztt0QDaS7wSPc0/L7XYXklN0Xs0\\nvUp3puEmBIofs7WonW5uCx1Mxx1M9GUncFlFlLGhAoGBAKX9YkSeVp80oEp4C3GL\\nnzckC/Yfv0zgrfKVbBk9IsKKMoGzyZjvVqD+PA9jqw0xeo1IU9RnwaxF7hPz7NT8\\neWWWEHLxlWdBKDHKstv6cX13clyCY6W/0JgD1hUqDy6jjNjAZ+8EusD/vWc2NvjK\\n1QfI+TmeT1fGXD3PQgKvCl1z\\n-----END PRIVATE KEY-----\\n";
    // --- FIN: SOLUCIÓN TEMPORAL DE CREDENCIALES ---

    if (!serviceAccountEmail || !privateKey) {
        const errorMsg = 'Las credenciales de la cuenta de servicio de Google no están configuradas en el servidor (para leer eventos).';
        console.error(errorMsg);
        return { success: false, error: errorMsg };
    }

    try {
        const auth = new google.auth.GoogleAuth({
            credentials: {
                client_email: serviceAccountEmail,
                private_key: privateKey.replace(/\\n/g, '\n'),
            },
            scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
        });

        const calendar = google.calendar({
            version: 'v3',
            auth: auth,
        });

        const response = await calendar.events.list({
            calendarId: 'primary',
            timeMin,
            timeMax,
            maxResults: 2500,
            singleEvents: true,
            orderBy: 'startTime',
        });

        const events = response.data.items;
        return { success: true, events: events };

    } catch (error: any) {
        console.error("Error al obtener eventos de Google Calendar:", error);
        const detailedError = error.response?.data?.error?.message || error.message || 'Error desconocido.';
        return { success: false, error: `No se pudieron obtener los eventos del calendario. Detalle: ${detailedError}` };
    }
}

// --- ACTION TO ENSURE A USER HAS THE ADMIN ROLE ---
export async function ensureAdminRole(userId: string) {
    if (!userId) {
        return { success: false, error: 'User ID is required.' };
    }

    const profileRef = doc(db, 'profiles', userId);

    try {
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
            // El perfil existe, verificar el rol
            const currentRole = profileSnap.data().role;
            if (currentRole === 'admin') {
                return { success: true, message: `User ${userId} already has the admin role.` };
            } else {
                // El rol no es admin, actualizarlo
                await setDoc(profileRef, { role: 'admin' }, { merge: true });
                return { success: true, message: `Role for user ${userId} updated to admin.` };
            }
        } else {
            // El perfil no existe, crearlo
            await setDoc(profileRef, { role: 'admin' });
            return { success: true, message: `Admin profile created for user ${userId}.` };
        }
    } catch (error: any) {
        console.error("Error ensuring admin role:", error);
        return { success: false, error: `Failed to ensure admin role. Detail: ${error.message}` };
    }
}
```
---
### `src/app/dashboard/admin/user-management/columns.tsx`
```typescript
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { UserProfile } from '@/types';
import { ArrowUpDown } from 'lucide-react';

import { Button } from '@/components/ui/button';

// Esta es una función auxiliar para capitalizar cadenas
const capitalize = (s: string) => (s && s.charAt(0).toUpperCase() + s.slice(1)) || "";

export const columns: ColumnDef<UserProfile>[] = [
  {
    accessorKey: 'fullName',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Nombre
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      // CORRECCIÓN DEFINITIVA: Simplemente mostrar el valor de 'fullName'
      const fullName = row.getValue('fullName') as string;
      // Lógica de fallback si el nombre está vacío, usando el email.
      return fullName || row.original.email?.split('@')[0] || 'Usuario sin nombre';
    },
  },
  {
    accessorKey: 'email',
    header: 'Correo Electrónico',
  },
  {
    accessorKey: 'role',
    header: 'Rol Actual',
    cell: ({ row }) => {
      const role = row.getValue('role') as string;
      
      // Mapa de traducciones para los roles
      const roleTranslations: { [key: string]: string } = {
        superadmin: 'Super Admin',
        admin: 'Administrador',
        patient: 'Paciente',
        vendor: 'Vendedor',
        doctor: 'Doctor',
        assistant: 'Asistente',
        guest: 'Invitado',
      };
      
      const displayRole = roleTranslations[role] || capitalize(role) || 'Sin rol';
      
      return <span className="px-2 py-1 text-xs font-medium rounded-full bg-secondary text-secondary-foreground">{displayRole}</span>;
    },
  },
];
```
---
### `src/app/dashboard/admin/user-management/data-table.tsx`
```typescript
'use client';

import { useState } from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  SortingState,
  ColumnFiltersState,
  useReactTable,
} from '@tanstack/react-table';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserDetailPanel } from './user-detail-panel'; // Importamos el nuevo panel
import { UserProfile } from '@/types';
import { Eye } from 'lucide-react';

interface DataTableProps<TData extends UserProfile, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
}

export function DataTable<TData extends UserProfile, TValue>({
  columns: originalColumns,
  data,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const handleViewDetails = (user: UserProfile) => {
    setSelectedUser(user);
    setIsPanelOpen(true);
  };

  const columns: ColumnDef<TData, TValue>[] = [
    ...originalColumns.filter(c => c.id !== 'actions'), // Excluimos la columna de acciones original
    {
        id: 'actions',
        header: 'Acciones',
        cell: ({ row }) => {
          return (
            <Button variant="outline" size="sm" onClick={() => handleViewDetails(row.original as UserProfile)}>
                <Eye className="mr-2 h-4 w-4" />
                Ver/Gestionar
            </Button>
          )
        },
      }
  ]

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
    },
  });

  return (
    <div>
      <div className="flex items-center py-4">
        <Input
          placeholder="Filtrar por nombre, correo..."
          value={(table.getColumn('fullName')?.getFilterValue() as string) ?? ''}
          onChange={(event) =>
            table.getColumn('fullName')?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />
      </div>
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No se encontraron resultados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Siguiente
        </Button>
      </div>

      {/* Renderizamos el panel de detalle */}
      <UserDetailPanel 
        user={selectedUser} 
        isOpen={isPanelOpen} 
        onClose={() => setIsPanelOpen(false)} 
      />
    </div>
  );
}
```
---
### `src/app/dashboard/admin/user-management/page.tsx`
```typescript
'use client'

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { UserProfile } from '@/types';
import { columns } from './columns';
import { DataTable } from './data-table';
import { HeartPulse, UserPlus, Trash2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { ensureAdminRole } from './actions';
import { useToast } from '@/components/ui/use-toast';

// Función para obtener los perfiles de usuario
async function getUsers(): Promise<UserProfile[]> {
  const profilesCol = collection(db, 'profiles');
  const profilesSnapshot = await onSnapshot(query(profilesCol));
  
  const users = profilesSnapshot.docs.map(doc => {
    const data = doc.data() as UserProfile;
    // Combinamos el nombre y apellido para el filtrado y la ordenación
    return {
      ...data,
      id: doc.id,
      fullName: `${data.nombre || ''} ${data.apellido || ''}`.trim(),
    };
  });

  return users;
}

export default function UserManagementPage() {
  const [data, setData] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFixing, setIsFixing] = useState(false);
  const { user } = useAuth(); // Get the authenticated user from our context
  const { toast } = useToast(); // Hook for showing toasts

  useEffect(() => {
    const q = query(collection(db, 'profiles'));
    
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      setLoading(true);
      try {
        const users = snapshot.docs.map(doc => {
            const data = doc.data() as UserProfile;
            return {
              ...data,
              id: doc.id,
              fullName: `${data.nombre || ''} ${data.apellido || ''}`.trim(),
            };
          });
        setData(users);
      } catch (error) {
        console.error("Failed to fetch users, likely a permissions issue.", error);
        toast({ variant: 'destructive', title: 'Error de Permisos', description: 'No se pudieron cargar los usuarios.' });
      }
      setLoading(false);
    }, (error) => {
        console.error("Snapshot error:", error);
        toast({ variant: 'destructive', title: 'Error de Conexión', description: 'No se pudo conectar a la base de datos.' });
    });

    return () => unsubscribe();
  }, [toast]);

  const handleFixPermissions = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Error de Autenticación',
        description: 'No se pudo encontrar un usuario autenticado. Por favor, recarga la página.',
      });
      return;
    }

    setIsFixing(true);
    const result = await ensureAdminRole(user.uid);
    setIsFixing(false);

    if (result.success) {
      toast({
        title: '¡Permisos Corregidos!',
        description: result.message || 'Tu rol de administrador ha sido asignado. La página se actualizará.',
        className: 'bg-green-600 text-white',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Error al Corregir Permisos',
        description: result.error || 'Ocurrió un error inesperado al intentar asignar el rol.',
      });
    }
  };

  return (
    <div className="container mx-auto py-4 px-0">
      <div className="flex justify-between items-center mb-4">
        <div>
            <h1 className="text-3xl font-bold">Gestión de Usuarios</h1>
            <p className="text-muted-foreground">
                Visualiza y gestiona todos los perfiles y roles de los usuarios del sistema.
            </p>
        </div>
        <div className="flex gap-2">
            <Button variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Limpiar Datos de Prueba
            </Button>
            <Button onClick={handleFixPermissions} disabled={isFixing}>
                <ShieldCheck className="mr-2 h-4 w-4" />
                {isFixing ? 'Corrigiendo...' : 'Corregir Permisos de Admin'}
            </Button>
            <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                Añadir Miembro
            </Button>
        </div>
      </div>
      
      {loading ? (
          <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
            <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
            <p className="text-muted-foreground ml-4">Cargando usuarios...</p>
          </div>
      ) : (
        <DataTable columns={columns} data={data} />
      )}
    </div>
  )
}
```
---
### `src/app/dashboard/admin/user-management/user-detail-panel.tsx`
```typescript
'use client';

import { useState, useTransition, useEffect } from 'react';
import { UserProfile, Appointment, DoctorInfo } from '@/types';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetClose } from '@/components/ui/sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast'; // Usar react-hot-toast para promesas
import { ArrowRight, UserCheck, Calendar, Clock, Stethoscope, MoreHorizontal, HeartPulse, Copy, UserCog, Briefcase, Power, PowerOff, DollarSign, MapPin, TrendingUp, FileText, CheckCircle, Pencil, Save, Trash2, UserPlus, ShieldCheck } from 'lucide-react';
import { collection, query, where, onSnapshot, orderBy, Timestamp, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { getAllSpecialties, Specialty } from '@/features/specialties/services/specialtyService';

const getInitials = (name: string, lastName: string) => {
  if (!name && !lastName) return 'SB';
  const nameInitial = name ? name[0] : '';
  const lastNameInitial = lastName ? lastName[0] : '';
  return `${nameInitial}${lastNameInitial}`.toUpperCase();
};

const WeekdaySelector = ({ selectedDays, onDayToggle, disabled }: { selectedDays: string[], onDayToggle: (day: string) => void, disabled?: boolean }) => {
    const weekdays = [
        { id: 'monday', label: 'L' }, { id: 'tuesday', label: 'M' }, { id: 'wednesday', label: 'X' },
        { id: 'thursday', label: 'J' }, { id: 'friday', label: 'V' }, { id: 'saturday', label: 'S' },
        { id: 'sunday', label: 'D' }
    ];

    return (
        <div className="flex justify-center gap-1">
            {weekdays.map(day => (
                <Button
                    key={day.id}
                    type="button"
                    variant={selectedDays.includes(day.id) ? 'default' : 'outline'}
                    size="icon"
                    className="h-8 w-8 rounded-full"
                    onClick={() => !disabled && onDayToggle(day.id)}
                    disabled={disabled}
                >
                    {day.label}
                </Button>
            ))}
        </div>
    );
};

// --- Sub-componente para la pestaña de Citas ---
const AppointmentsTab = ({ userId }: { userId: string }) => {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const q = query(
            collection(db, 'appointments'),
            where('patientUid', '==', userId),
            orderBy('appointmentDate', 'desc')
        );
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const userAppointments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
            setAppointments(userAppointments);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching appointments for user:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);

    if (loading) return <p>Cargando citas...</p>;

    return (
        <div className="space-y-4">
            {appointments.length > 0 ? appointments.map(app => (
                <Card key={app.id}>
                    <CardContent className="p-4 flex items-center justify-between">
                       <div>
                            <p className="font-bold">{app.specialty}</p>
                            <p className="text-sm text-muted-foreground">
                                {app.appointmentDate.toDate ? format(app.appointmentDate.toDate(), "d MMM yyyy, h:mm a", { locale: es }) : 'Fecha inválida'} con {app.doctorName}
                            </p>
                       </div>
                       <p className="text-sm font-semibold capitalize">{app.status}</p>
                    </CardContent>
                </Card>
            )) : <p>Este paciente no tiene citas registradas.</p>}
        </div>
    );
};

// --- Sub-componente para la pestaña de Progreso ---
const ProgressTab = ({ user }: { user: UserProfile }) => (
    <Card>
        <CardHeader>
            <CardTitle>Progreso del Cliente</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary">
                <div className="bg-primary/10 text-primary p-3 rounded-full"><CheckCircle className="h-6 w-6" /></div>
                <div>
                    <p className="text-sm text-muted-foreground">Paso Actual</p>
                    <p className="font-bold text-lg">Paso 2: Agendar Consulta</p>
                </div>
            </div>
            <p className="mt-4 text-muted-foreground">El siguiente paso es que el usuario agende su primera consulta para valoración.</p>
             <Button variant="link" className="px-0">Ver Página del Paso <ArrowRight className="ml-1 h-4 w-4" /></Button>
        </CardContent>
    </Card>
);

// --- COMPONENTE PRINCIPAL DEL PANEL ---
export function UserDetailPanel({ user, isOpen, onClose }: { user: UserProfile | null; isOpen: boolean; onClose: () => void; }) {
  const { impersonateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState<Partial<UserProfile>>({});
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (user) {
      setEditedUser({
          ...user,
          doctorInfo: user.doctorInfo ? { ...user.doctorInfo } : { isActive: false, consultationPrice: 0, consultationStartHour: 8, consultationEndHour: 17, consultationDays: [] }
      });
      setIsEditing(false);
    }
     const fetchSpecialties = async () => {
        const data = await getAllSpecialties();
        setSpecialties(data);
    };
    fetchSpecialties();
  }, [user]);
  
  if (!user) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setEditedUser(prev => ({ ...prev, [name]: value }));
  };

  const handleDoctorInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    const finalValue = type === 'number' ? Number(value) : value;
    setEditedUser(prev => ({
        ...prev,
        doctorInfo: { ...prev.doctorInfo, [name]: finalValue }
    }));
  };
  
  const handleSelectChange = (name: string, value: string) => {
    setEditedUser(prev => ({ ...prev, [name]: value }));
  };
  
  const handleDoctorInfoSelectChange = (name: string, value: string) => {
    setEditedUser(prev => ({ ...prev, doctorInfo: { ...prev.doctorInfo, [name]: value } }));
  };

  const handleDoctorInfoSwitchChange = (name: string, checked: boolean) => {
    setEditedUser(prev => ({...prev, doctorInfo: { ...prev.doctorInfo, [name]: checked }}));
  };

   const handleDayToggle = (day: string) => {
    setEditedUser(prev => {
        const currentDays = prev.doctorInfo?.consultationDays || [];
        const newDays = currentDays.includes(day as any)
            ? currentDays.filter(d => d !== day)
            : [...currentDays, day];
        return { ...prev, doctorInfo: { ...prev.doctorInfo, consultationDays: newDays } };
    });
  };

  const handleSave = async () => {
    if (!editedUser.id) return;
    
    startTransition(() => {
      const promise = updateDoc(doc(db, 'profiles', editedUser.id!), {
          ...editedUser,
          "doctorInfo.consultationPrice": Number(editedUser.doctorInfo?.consultationPrice || 0),
          "doctorInfo.consultationStartHour": Number(editedUser.doctorInfo?.consultationStartHour || 8),
          "doctorInfo.consultationEndHour": Number(editedUser.doctorInfo?.consultationEndHour || 17),
          "numberOfChildren": Number(editedUser.numberOfChildren || 0),
          // También guardamos los campos de paciente
          "edad": editedUser.edad || '',
          "estatura": editedUser.estatura || '',
          "peso": editedUser.peso || '',
          "allergies": editedUser.allergies || '',
      });

      toast.promise(promise, {
        loading: 'Guardando cambios...',
        success: () => {
          setIsEditing(false);
          onClose(); // Cerrar el panel al guardar con éxito
          return 'Perfil actualizado con éxito.';
        },
        error: 'No se pudieron guardar los cambios.',
      });
    });
  };

  const handleImpersonate = () => {
    if (user) {
        toast.success(`Iniciando sesión como ${user.nombre}. Serás redirigido...`);
        impersonateUser(user);
        onClose();
    }
  };

  const initials = getInitials(user.nombre || '', user.apellido || '');
  const isDoctor = user.role === 'doctor';

  const defaultTab = isDoctor ? "professional" : "profile";

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full max-w-4xl flex flex-col p-0 sm:max-w-4xl">
        <SheetHeader className="p-6 border-b">
           <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16 text-xl"><AvatarFallback>{initials}</AvatarFallback></Avatar>
                <div>
                    <SheetTitle className="text-2xl">{user.nombre} {user.apellido}</SheetTitle>
                    <SheetDescription>{user.email}</SheetDescription>
                </div>
            </div>
        </SheetHeader>
        
        {/* --- Contenido con Pestañas --- */}
        <div className="flex-1 overflow-y-auto">
            <Tabs defaultValue={defaultTab} className="flex flex-col h-full">
                <TabsList className="m-4">
                    {isDoctor ? (
                      <>
                        <TabsTrigger value="professional"><Briefcase className="h-4 w-4 mr-2"/>Info Profesional</TabsTrigger>
                        <TabsTrigger value="schedule"><Calendar className="h-4 w-4 mr-2"/>Agenda</TabsTrigger>
                      </>
                    ) : (
                       <>
                        <TabsTrigger value="profile"><UserCog className="h-4 w-4 mr-2"/>Perfil y Rol</TabsTrigger>
                        <TabsTrigger value="progress"><TrendingUp className="h-4 w-4 mr-2"/>Progreso</TabsTrigger>
                        <TabsTrigger value="appointments"><Calendar className="h-4 w-4 mr-2"/>Citas</TabsTrigger>
                        <TabsTrigger value="plan"><FileText className="h-4 w-4 mr-2"/>Planes y Pagos</TabsTrigger>
                       </>
                    )}
                </TabsList>
                
                {/* --- CONTENIDO DE PESTAÑAS (PACIENTE/VENDEDOR) --- */}
                {!isDoctor && (
                    <>
                        <TabsContent value="profile" className="flex-1 px-6 space-y-6">
                            <Card>
                                <CardHeader><CardTitle>Información General</CardTitle></CardHeader>
                                <CardContent className="space-y-4">
                                     <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1"><Label htmlFor="nombre">Nombre</Label><Input id="nombre" name="nombre" value={editedUser.nombre || ''} onChange={handleInputChange} disabled={!isEditing || isPending} /></div>
                                        <div className="space-y-1"><Label htmlFor="apellido">Apellido</Label><Input id="apellido" name="apellido" value={editedUser.apellido || ''} onChange={handleInputChange} disabled={!isEditing || isPending}/></div>
                                     </div>
                                     <div className="space-y-1"><Label htmlFor="role">Rol de Usuario</Label>
                                        <Select value={editedUser.role} onValueChange={(value) => handleSelectChange('role', value)} disabled={!isEditing || isPending}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                 <SelectItem value="superadmin">Super Admin</SelectItem>
                                                 <SelectItem value="admin">Admin</SelectItem>
                                                 <SelectItem value="patient">Paciente</SelectItem>
                                                 <SelectItem value="vendor">Vendedor</SelectItem>
                                                 <SelectItem value="doctor">Doctor</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader>
                                  <CardTitle>Datos Personales Adicionales</CardTitle>
                                  <CardDescription>Esta información ayuda a completar el perfil del usuario para una mejor atención.</CardDescription>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                   <div className="space-y-1"><Label htmlFor="telefono">Teléfono</Label><Input id="telefono" name="telefono" value={editedUser.telefono || ''} onChange={handleInputChange} disabled={!isEditing || isPending} /></div>
                                   <div className="space-y-1"><Label htmlFor="edad">Edad (años)</Label><Input id="edad" name="edad" value={editedUser.edad || ''} onChange={handleInputChange} disabled={!isEditing || isPending} /></div>
                                   <div className="space-y-1"><Label htmlFor="estatura">Estatura (cm)</Label><Input id="estatura" name="estatura" value={editedUser.estatura || ''} onChange={handleInputChange} disabled={!isEditing || isPending} /></div>
                                   <div className="space-y-1"><Label htmlFor="peso">Peso (kg)</Label><Input id="peso" name="peso" value={editedUser.peso || ''} onChange={handleInputChange} disabled={!isEditing || isPending} /></div>
                                   <div className="space-y-1 md:col-span-2"><Label htmlFor="allergies">Alergias</Label><Input id="allergies" name="allergies" value={editedUser.allergies || ''} placeholder="Ej: Penicilina, Mariscos..." onChange={handleInputChange} disabled={!isEditing || isPending} /></div>
                                   <div className="space-y-1 md:col-span-2"><Label htmlFor="address">Dirección de Habitación</Label><Input id="address" name="address" value={editedUser.address || ''} onChange={handleInputChange} disabled={!isEditing || isPending} /></div>
                                   <div className="space-y-1"><Label htmlFor="city">Ciudad</Label><Input id="city" name="city" value={editedUser.city || ''} onChange={handleInputChange} disabled={!isEditing || isPending} /></div>
                                   <div className="space-y-1"><Label htmlFor="country">País</Label><Input id="country" name="country" value={editedUser.country || ''} onChange={handleInputChange} disabled={!isEditing || isPending} /></div>
                                   <div className="space-y-1"><Label htmlFor="maritalStatus">Estado Civil</Label>
                                        <Select value={editedUser.maritalStatus} onValueChange={(value) => handleSelectChange('maritalStatus', value)} disabled={!isEditing || isPending}>
                                            <SelectTrigger><SelectValue placeholder="Selecciona..."/></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="soltero">Soltero/a</SelectItem>
                                                <SelectItem value="casado">Casado/a</SelectItem>
                                                <SelectItem value="divorciado">Divorciado/a</SelectItem>
                                                <SelectItem value="viudo">Viudo/a</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-1"><Label htmlFor="numberOfChildren">Número de Hijos</Label><Input type="number" id="numberOfChildren" name="numberOfChildren" value={editedUser.numberOfChildren || 0} onChange={handleInputChange} disabled={!isEditing || isPending} min="0"/></div>
                                </CardContent>
                              </Card>
                        </TabsContent>
                         <TabsContent value="progress" className="px-6"><ProgressTab user={user} /></TabsContent>
                         <TabsContent value="appointments" className="px-6"><AppointmentsTab userId={user.id} /></TabsContent>
                         <TabsContent value="plan" className="px-6"><p>Aquí se mostrarán los planes de pago y financiamientos del usuario.</p></TabsContent>
                    </>
                )}

                {/* --- CONTENIDO DE PESTAÑAS (DOCTOR) --- */}
                {isDoctor && (
                  <>
                    <TabsContent value="professional" className="flex-1 px-6 space-y-6">
                        <Card><CardHeader><CardTitle>Estado del Doctor</CardTitle></CardHeader>
                            <CardContent className="flex items-center justify-between">
                                <Label htmlFor="isActive" className="flex flex-col space-y-1">
                                    <span>Activo en la Plataforma</span>
                                    <span className="font-normal leading-snug text-muted-foreground">Permite que los pacientes agenden citas con este doctor.</span>
                                </Label>
                                <Switch id="isActive" name="isActive" checked={editedUser.doctorInfo?.isActive} onCheckedChange={(checked) => handleDoctorInfoSwitchChange('isActive', checked)} disabled={!isEditing || isPending} />
                            </CardContent>
                        </Card>
                        <Card><CardHeader><CardTitle>Datos Profesionales</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                               <div className="space-y-1"><Label htmlFor="specialty">Especialidad</Label>
                                    <Select value={editedUser.doctorInfo?.specialty} onValueChange={(value) => handleDoctorInfoSelectChange('specialty', value)} disabled={!isEditing || isPending}>
                                        <SelectTrigger><SelectValue placeholder="Selecciona una especialidad" /></SelectTrigger>
                                        <SelectContent>
                                            {specialties.map(s => <SelectItem key={s.slug} value={s.name}>{s.name}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1"><Label htmlFor="medicalLicense">Licencia Médica</Label><Input id="medicalLicense" name="medicalLicense" value={editedUser.doctorInfo?.medicalLicense || ''} onChange={handleDoctorInfoChange} disabled={!isEditing || isPending}/></div>
                                <div className="space-y-1"><Label htmlFor="city">Ciudad de Consulta</Label><Input id="city" name="city" value={editedUser.city || ''} onChange={handleInputChange} disabled={!isEditing || isPending}/></div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="schedule" className="flex-1 px-6 space-y-6">
                         <Card><CardHeader><CardTitle>Configuración de Consultas</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1"><Label htmlFor="consultationPrice">Precio de Consulta ($)</Label><Input type="number" id="consultationPrice" name="consultationPrice" value={editedUser.doctorInfo?.consultationPrice || ''} onChange={handleDoctorInfoChange} disabled={!isEditing || isPending}/></div>
                                <div className="grid grid-cols-2 gap-4">
                                   <div className="space-y-1"><Label htmlFor="consultationStartHour">Hora Inicio (24h)</Label><Input type="number" id="consultationStartHour" name="consultationStartHour" value={editedUser.doctorInfo?.consultationStartHour || ''} onChange={handleDoctorInfoChange} disabled={!isEditing || isPending}/></div>
                                   <div className="space-y-1"><Label htmlFor="consultationEndHour">Hora Fin (24h)</Label><Input type="number" id="consultationEndHour" name="consultationEndHour" value={editedUser.doctorInfo?.consultationEndHour || ''} onChange={handleDoctorInfoChange} disabled={!isEditing || isPending}/></div>
                                </div>
                                <div className="space-y-2"><Label>Días de Consulta</Label><WeekdaySelector selectedDays={editedUser.doctorInfo?.consultationDays || []} onDayToggle={handleDayToggle} disabled={!isEditing || isPending} /></div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                  </>
                )}
            </Tabs>
        </div>


        <SheetFooter className="p-4 bg-background border-t flex flex-col sm:flex-row justify-between items-center gap-2">
            <div>
                 <AlertDialog>
                    <AlertDialogTrigger asChild><Button variant="destructive" disabled={isEditing || isPending}>Eliminar Usuario</Button></AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Esta acción no se puede deshacer. Esto eliminará permanentemente al
                          usuario y todos sus datos asociados.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction>Sí, eliminar</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
            <div className="flex space-x-2 w-full sm:w-auto">
                <Button className="flex-1 sm:flex-auto" onClick={handleImpersonate} disabled={isEditing || isPending}><UserCheck className="mr-2 h-4 w-4" /> Actuar como Usuario</Button>
                {isEditing ? (
                    <>
                        <Button variant="outline" onClick={() => setIsEditing(false)} disabled={isPending}>Cancelar</Button>
                        <Button onClick={handleSave} disabled={isPending}>{isPending ? 'Guardando...' : 'Guardar'}</Button>
                    </>
                ) : ( <Button onClick={() => setIsEditing(true)}>Editar</Button> )}
                <SheetClose asChild><Button variant="secondary">Cerrar</Button></SheetClose>
            </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
```
---
### `src/app/dashboard/admin-overview/page.tsx`
```typescript
'use client';

import { useDashboard } from '@/context/DashboardContext'; // Importar el hook del contexto

export default function AdminOverviewPage() {
  const { viewRole } = useDashboard(); // Usar el hook para acceder al rol

  return (
    <div>
      <h1 className="text-3xl font-bold">Vista General de Administrador</h1>
      <p className="mt-4">Bienvenido al panel de control de administración.</p>
      <p className="mt-2 text-sm text-gray-500">Actualmente viendo como: <strong>{viewRole}</strong></p>
    </div>
  );
}
```
---
### `src/app/dashboard/book-appointment/components/doctor-and-schedule-selector.tsx`
```typescript
'use client';

import React, { useState, useEffect } from 'react';
import { DayPicker, type Matcher } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { es } from 'date-fns/locale';
import { format, startOfDay } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { Clock, Loader2, User, Star } from 'lucide-react';
import { cn } from '@/lib/utils';


// REAL DATA SERVICES
import { getDoctorsBySpecialty, type DoctorProfile } from '@/features/doctors/services/doctorService';
import { getScheduleForDoctor, type DailySchedule, type TimeSlot } from '@/features/schedules/services/scheduleService';
import type { SpecialtySlug } from '@/features/specialties/services/specialtyService';

interface DoctorAndScheduleSelectorProps {
  specialtyId: string;
  cityId: string;
  onScheduleSelect: (details: { doctor: DoctorProfile; date: Date; slot: TimeSlot } | null) => void;
}

export const DoctorAndScheduleSelector = ({ specialtyId, cityId, onScheduleSelect }: DoctorAndScheduleSelectorProps) => {
  // State for data and loading
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(false);
  const [doctorSchedule, setDoctorSchedule] = useState<DailySchedule[] | null>(null);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(false);
  
  // State for user selection
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile | null>(null);
  const [selectedDay, setSelectedDay] = useState<Date | undefined>();
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [currentDaySlots, setCurrentDaySlots] = useState<TimeSlot[]>([]);

  // 1. Fetch and filter doctors based on specialty and city
  useEffect(() => {
    if (!specialtyId || !cityId) {
        setDoctors([]);
        return;
    }
    const fetchAndFilterDoctors = async () => {
      try {
        setIsLoadingDoctors(true);
        const { doctors: allDoctors } = await getDoctorsBySpecialty(specialtyId as SpecialtySlug);
        // CORRECCIÓN: Filtrar por el campo `city` del nivel superior
        const filtered = allDoctors.filter(doc => doc.city === cityId);
        setDoctors(filtered);
      } catch (error) {
        console.error("Failed to fetch or filter doctors:", error);
        setDoctors([]);
      } finally {
        setIsLoadingDoctors(false);
      }
    };
    fetchAndFilterDoctors();
    // Reset selections when inputs change
    setSelectedDoctor(null);
    setDoctorSchedule(null);
  }, [specialtyId, cityId]);

  // 2. Fetch schedule when a doctor is selected
  const handleDoctorSelect = async (doctor: DoctorProfile) => {
    setSelectedDoctor(doctor);
    setSelectedDay(undefined);
    setSelectedSlot(null);
    setCurrentDaySlots([]);
    onScheduleSelect(null);
    try {
      setIsLoadingSchedule(true);
      const scheduleData = await getScheduleForDoctor(doctor.id);
      setDoctorSchedule(scheduleData?.schedule || []);
    } catch (error) {
      console.error("Failed to fetch schedule:", error);
      setDoctorSchedule([]);
    } finally {
      setIsLoadingSchedule(false);
    }
  };

  // 3. Update available slots when a day is selected
  useEffect(() => {
    if (!selectedDay || !doctorSchedule) {
      setCurrentDaySlots([]);
      return;
    };
    const dayStart = startOfDay(selectedDay);
    const scheduleForDay = doctorSchedule.find(d => startOfDay(d.date).getTime() === dayStart.getTime());
    setCurrentDaySlots(scheduleForDay?.slots || []);
    setSelectedSlot(null); // Reset slot selection
    onScheduleSelect(null);
  }, [selectedDay, doctorSchedule, onScheduleSelect]);

  // 4. Handle slot selection and notify parent
  const handleSlotSelect = (slot: TimeSlot) => {
    if (!slot.isAvailable) return;
    setSelectedSlot(slot);
    if (selectedDoctor && selectedDay) {
        onScheduleSelect({ doctor: selectedDoctor, date: selectedDay, slot });
    }
  };

  // --- RENDER LOGIC ---

  const disabledDays: Matcher[] = doctorSchedule ? [
      { before: new Date() }, // Días pasados
      (day: Date) => {
          const dayStart = startOfDay(day);
          const scheduleForDay = doctorSchedule.find(d => startOfDay(d.date).getTime() === dayStart.getTime());
          return !scheduleForDay || scheduleForDay.slots.every(slot => !slot.isAvailable);
      }
  ] : [{ before: new Date() }];

  return (
    <div className="p-6 border rounded-lg shadow-sm bg-white space-y-6">
        <h3 className="text-lg font-semibold text-gray-800">3. Elige tu Doctor, fecha y hora</h3>
        
        {isLoadingDoctors ? (
            <LoadingIndicator text="Buscando doctores disponibles..." />
        ) : doctors.length > 0 ? (
            <>
                {/* Stage 1: Doctor Card List */}
                {!selectedDoctor && <DoctorCardList doctors={doctors} onSelect={handleDoctorSelect} />}
                
                {/* Stage 2: Schedule for Selected Doctor */}
                {selectedDoctor && (
                    <div>
                        <Button variant="link" onClick={() => { setSelectedDoctor(null); onScheduleSelect(null); }} className='mb-4 px-0'>
                            &larr; Cambiar de Doctor
                        </Button>
                        {isLoadingSchedule 
                            ? <LoadingIndicator text="Cargando agenda del doctor..." />
                            : <ScheduleView 
                                doctor={selectedDoctor}
                                selectedDay={selectedDay}
                                onDaySelect={setSelectedDay}
                                disabledDays={disabledDays}
                                slots={currentDaySlots}
                                selectedSlot={selectedSlot}
                                onSlotSelect={handleSlotSelect}
                              />
                        }
                    </div>
                )}
            </>
        ) : (
             <div className="text-center py-6">
                <User className="mx-auto h-10 w-10 text-gray-400" />
                <p className="mt-3 text-gray-500">Selecciona una especialidad y ciudad para ver los doctores.</p>
            </div>
        )}
    </div>
  );
};

// --- Sub-components for cleaner structure ---

const LoadingIndicator = ({ text }: { text: string }) => (
    <div className="flex items-center justify-center min-h-[150px]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="ml-3 text-gray-600 font-semibold">{text}</p>
    </div>
);

const DoctorCard = ({ doctor, onSelect }: { doctor: DoctorProfile, onSelect: () => void }) => {
    const [imageError, setImageError] = useState(false);

    // El servicio ya nos da una URL segura, sea la real o la de fallback.
    const imageSrc = doctor.imageUrl || 'https://picsum.photos/seed/doctor-fallback/80/80';

    return (
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={onSelect}>
            <CardContent className="flex p-4 gap-4">
                <Image 
                    src={imageSrc} 
                    alt={`${doctor.nombre} ${doctor.apellido}`} 
                    width={80} 
                    height={80} 
                    className="rounded-lg bg-gray-200 object-cover"
                    onError={() => setImageError(true)} // Como fallback final si la URL falla
                />
                <div className="flex-grow">
                    <p className="font-bold text-md">{`${doctor.nombre} ${doctor.apellido}`}</p>
                    <p className="text-sm text-gray-500">{doctor.doctorInfo.specialty}</p>
                    <div className="flex items-center gap-1 mt-2 text-amber-500">
                        <Star className="h-4 w-4 fill-amber-500" />
                        <span className="font-bold text-sm">4.9</span>
                        <span className="text-xs text-gray-400">(100+ evaluaciones)</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};


const DoctorCardList = ({ doctors, onSelect }: { doctors: DoctorProfile[], onSelect: (doc: DoctorProfile) => void }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
        {doctors.map(doctor => (
            <DoctorCard key={doctor.id} doctor={doctor} onSelect={() => onSelect(doctor)} />
        ))}
    </div>
);

const ScheduleView = ({ doctor, selectedDay, onDaySelect, disabledDays, slots, selectedSlot, onSlotSelect }: any) => (
    <div className="flex flex-col md:flex-row gap-8 animate-fade-in">
        <div className="flex-shrink-0 flex flex-col items-center">
            <p className='text-center font-semibold mb-2'>{`Dr. ${doctor.nombre} ${doctor.apellido}`}</p>
            <DayPicker
                mode="single"
                selected={selectedDay}
                onSelect={onDaySelect}
                locale={es}
                className="rounded-md border"
                disabled={disabledDays}
                fromMonth={new Date()}
                toMonth={new Date(new Date().setMonth(new Date().getMonth() + 2))}
            />
        </div>
        <div className="flex-grow min-w-0">
            <h4 className="font-semibold mb-2">
                Horarios para {selectedDay ? format(selectedDay, "d 'de' MMMM", { locale: es }) : <span className='text-gray-500'>Selecciona un día</span>}
            </h4>
            {selectedDay && (
                 <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {slots.length > 0 ? slots.map((slot: TimeSlot) => (
                        <Button 
                            key={slot.time.toISOString()}
                            variant={selectedSlot?.time === slot.time ? 'default' : slot.isAvailable ? 'outline' : 'secondary'}
                            disabled={!slot.isAvailable}
                            onClick={() => onSlotSelect(slot)}
                            className='flex items-center justify-center text-sm'
                        >
                            <Clock className="h-3 w-3 mr-1.5" />
                            {format(new Date(slot.time), 'HH:mm')}
                        </Button>
                    )) : (
                        <p className='text-sm text-gray-500 col-span-full'>No hay horarios disponibles para este día.</p>
                    )}
                </div>
            )}
        </div>
    </div>
);
```
---
### `src/app/dashboard/book-appointment/components/payment-selector.tsx`
```typescript
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Smartphone, Landmark, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaymentSelectorProps {
  isActive: boolean;
  onMethodChange: (methodId: string | null) => void;
}

export const PaymentSelector = ({ isActive, onMethodChange }: PaymentSelectorProps) => {
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);

  const handleMethodSelect = (methodId: string) => {
    const newMethod = selectedMethod === methodId ? null : methodId;
    setSelectedMethod(newMethod);
    onMethodChange(newMethod);
  };

  const paymentMethods = [
    {
      id: 'pago_movil',
      label: 'Pago Móvil a CrediSalud',
      icon: <Smartphone className="w-5 h-5 mr-3" />
    },
    {
      id: 'efectivo',
      label: 'Efectivo en Consultorio',
      icon: <Landmark className="w-5 h-5 mr-3" />
    },
    {
      id: 'referido',
      label: 'Referido Directo del Dr.',
      icon: <UserCheck className="w-5 h-5 mr-3" />
    }
  ];

  return (
    <div className={cn("p-6 border rounded-lg shadow-sm bg-white", !isActive && 'opacity-50 pointer-events-none')}>
      <h3 className="text-lg font-semibold text-gray-800 mb-4">4. Confirma tu pago</h3>
      
      {/* Metodos de pago */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
        {paymentMethods.map(method => (
          <Button 
            key={method.id}
            variant={selectedMethod === method.id ? 'default' : 'outline'}
            className="w-full h-auto py-3 flex items-center justify-start text-left text-sm"
            onClick={() => handleMethodSelect(method.id)}
          >
            {method.icon}
            <span className="flex-grow">{method.label}</span>
          </Button>
        ))}
      </div>

      {/* Seccion dinamica para Pago Movil */}
      {selectedMethod === 'pago_movil' && (
        <div className="p-4 border bg-gray-50 rounded-lg space-y-3 mt-4">
            <p className="text-sm font-semibold">Datos para Pago Móvil</p>
            <p className="text-xs text-gray-600">Teléfono: 0412-5509276 | CI: V-15763269 | Banco: Banesco</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pago-movil-ref" className="text-xs font-medium">Número de Referencia</label>
                  <Input id="pago-movil-ref" placeholder="Ej: 00123456" className="mt-1" />
                </div>
                <div>
                  <label htmlFor="pago-movil-comp" className="text-xs font-medium">Comprobante (Opcional)</label>
                  <Input id="pago-movil-comp" type="file" className="mt-1" />
                </div>
            </div>
        </div>
      )}

      {/* Codigo de referido general (distinto al de "Referido por Dr") */}
      <div className="mt-4">
          <label htmlFor="referral-code" className="text-sm font-medium text-gray-600">Código de Referido (Opcional)</label>
          <Input id="referral-code" placeholder="Ej: G69KE3" className="mt-1" />
      </div>

    </div>
  );
};
```
---
### `src/app/dashboard/book-appointment/components/specialist-selector.tsx`
```typescript
'use client';

import React, { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, MapPin, Building, Stethoscope } from 'lucide-react';

// Services and Types for real data fetching
import { getAllSpecialties, Specialty } from '@/features/specialties/services/specialtyService';
import { getDoctorsBySpecialty, DoctorProfile } from '@/features/doctors/services/doctorService';
import { SpecialtySlug } from '@/features/specialties/services/specialtyService';

interface SpecialistSelectorProps {
  onSelectionChange: (selection: { specialtyId: string | null; cityId: string | null; consultationType: string | null }) => void;
}

export const SpecialistSelector = ({ onSelectionChange }: SpecialistSelectorProps) => {
  const [consultationType, setConsultationType] = useState<string | null>(null);
  
  // State for data from Firestore
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [availableCities, setAvailableCities] = useState<string[]>([]);
  
  // State for user's current selection
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  // Loading states for better UX
  const [isLoadingSpecialties, setIsLoadingSpecialties] = useState(true);
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  // 1. Fetch all specialties when the component first loads
  useEffect(() => {
    const fetchSpecialties = async () => {
      try {
        setIsLoadingSpecialties(true);
        const data = await getAllSpecialties();
        setSpecialties(data);
      } catch (error) {
        console.error("Failed to fetch specialties:", error);
      } finally {
        setIsLoadingSpecialties(false);
      }
    };
    fetchSpecialties();
  }, []);
  
  // 2. Notify the parent page of any selection change
  useEffect(() => {
    onSelectionChange({ specialtyId: selectedSpecialty, cityId: selectedCity, consultationType });
  }, [selectedSpecialty, selectedCity, consultationType, onSelectionChange]);

  // 3. Handle specialty selection to fetch relevant cities
  const handleSpecialtyChange = async (specialtySlug: string) => {
    setSelectedSpecialty(specialtySlug);
    setSelectedCity(null); // Reset city
    setAvailableCities([]); // Clear old city list
    
    if (!specialtySlug) return;

    try {
      setIsLoadingCities(true);
      const { doctors } = await getDoctorsBySpecialty(specialtySlug as SpecialtySlug);
      
      // 4. Extract unique city names from the list of doctors
      const citySet = new Set<string>();
      doctors.forEach((doctor: DoctorProfile) => {
        // CORRECCIÓN: Usar doctor.city del nivel superior
        if (doctor.city) {
          citySet.add(doctor.city);
        }
      });

      setAvailableCities(Array.from(citySet));

    } catch (error) {
      console.error(`Failed to fetch doctors for specialty ${specialtySlug}:`, error);
    } finally {
      setIsLoadingCities(false);
    }
  };

  const handleCityChange = (cityId: string) => {
      setSelectedCity(cityId);
  };

  const handleConsultationTypeChange = (type: string) => {
      setConsultationType(type);
  }

  return (
    <div className="space-y-6">
        {/* --- PASO 1: TIPO DE CONSULTA --- */}
        <div className="p-6 border rounded-lg shadow-sm bg-white">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">1. Elige tu tipo de consulta</h3>
            <Select onValueChange={handleConsultationTypeChange} value={consultationType || ''}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Online o Presencial" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="presencial"> <Building className="inline-block mr-2 h-4 w-4" /> Presencial</SelectItem>
                    <SelectItem value="online"> <Stethoscope className="inline-block mr-2 h-4 w-4" /> Online</SelectItem>
                </SelectContent>
            </Select>
        </div>

        {/* --- PASO 2: ESPECIALISTA Y CIUDAD --- */}
        <div className="p-6 border rounded-lg shadow-sm bg-white">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">2. Selecciona tu especialista</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select onValueChange={handleSpecialtyChange} value={selectedSpecialty || ''} disabled={isLoadingSpecialties}>
                    <SelectTrigger>
                        <div className="flex items-center">
                            {isLoadingSpecialties ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Stethoscope className="h-4 w-4 mr-2" />}
                            <SelectValue placeholder={isLoadingSpecialties ? "Cargando..." : "Especialidad"} />
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        {specialties.map(spec => (
                            <SelectItem key={spec.slug} value={spec.slug}>{spec.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select 
                    value={selectedCity || ''} 
                    onValueChange={handleCityChange}
                    disabled={!selectedSpecialty || isLoadingCities || availableCities.length === 0}
                >
                    <SelectTrigger>
                        <div className="flex items-center">
                            {isLoadingCities ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <MapPin className="h-4 w-4 mr-2" />}
                            <SelectValue placeholder={isLoadingCities ? "Buscando..." : (selectedSpecialty ? "Ciudad" : "Elige especialidad")} />
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        {availableCities.map(city => (
                             <SelectItem key={city} value={city}>{city}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    </div>
  );
};
```
---
### `src/app/dashboard/book-appointment/page.tsx`
```typescript
'use client';

import React, { useState } from 'react';
import { SpecialistSelector } from './components/specialist-selector';
import { DoctorAndScheduleSelector } from './components/doctor-and-schedule-selector';
import { PaymentSelector } from './components/payment-selector';
import { Button } from '@/components/ui/button';
import { useToast } from "@/components/ui/use-toast";

// Contexto y Servicios
import { useAuth } from '@/context/AuthContext';
import { createAppointment } from '@/features/appointments/services/appointmentService';
import type { DoctorProfile } from '@/features/doctors/services/doctorService';
import type { TimeSlot } from '@/features/schedules/services/scheduleService';
import type { NewAppointmentData } from '@/features/appointments/services/appointmentService';

// --- Interfaces de Tipado ---
interface Selection {
  specialtyId: string | null;
  cityId: string | null;
  consultationType: string | null;
}

interface ScheduledAppointment {
  doctor: DoctorProfile;
  date: Date;
  slot: TimeSlot;
}

// --- Componente de Resumen ---
const AppointmentSummary = ({ 
    selection, 
    scheduledAppointment,
    paymentMethod,
    onConfirm, // Nueva prop para manejar la confirmación
    isConfirming, // Nueva prop para mostrar estado de carga
}: { 
    selection: Selection, 
    scheduledAppointment: ScheduledAppointment | null,
    paymentMethod: string | null, 
    onConfirm: () => void,
    isConfirming: boolean,
}) => {
  const { specialtyId, cityId, consultationType } = selection;
  const { doctor, date, slot } = scheduledAppointment || {};

  const isButtonDisabled = !scheduledAppointment || !paymentMethod || isConfirming;
  
  // CORRECCIÓN: El precio se obtiene del perfil del doctor
  const totalAmount = paymentMethod === 'referido' 
    ? '$0.00' 
    : doctor?.doctorInfo?.consultationPrice 
      ? `$${doctor.doctorInfo.consultationPrice.toFixed(2)}`
      : '$0.00';

  return (
    <aside className="w-full lg:w-1/3 p-6 bg-gray-50 rounded-lg shadow-md h-fit">
      <h2 className="text-xl font-bold mb-4">Resumen de tu Cita</h2>
      <div className="space-y-3 text-gray-600">
        <div className="flex justify-between">
          <span>Doctor(a):</span>
          <span className="font-semibold">{doctor?.nombre ? `${doctor.nombre} ${doctor.apellido}` : '--'}</span>
        </div>
        <div className="flex justify-between">
          <span>Fecha y Hora:</span>
          <span className="font-semibold">
            {date && slot ? 
              `${new Date(date).toLocaleDateString('es-ES')} a las ${new Date(slot.time).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}` 
              : '--'}
          </span>
        </div>
        <hr className="my-4" />
        <div className="flex justify-between text-lg font-bold">
          <span>Total a Pagar:</span>
          <span>{totalAmount}</span>
        </div>
      </div>
      <Button 
          className="w-full mt-6 font-bold py-2 px-4 rounded-lg"
          disabled={isButtonDisabled}
          onClick={onConfirm}
      >
          {isConfirming ? 'Confirmando Cita...' : 'Confirmar Cita'}
      </Button>
       <div className="mt-4 text-center text-sm text-gray-500">
          <p>¿Tienes dudas? <a href="#" className="text-blue-600 font-semibold">Contáctanos</a></p>
      </div>
    </aside>
  );
};


// --- Página Principal ---
export default function BookAppointmentPage() {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();

  const [selection, setSelection] = useState<Selection>({ specialtyId: null, cityId: null, consultationType: null });
  const [scheduledAppointment, setScheduledAppointment] = useState<ScheduledAppointment | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  // Lógica para activar/desactivar pasos
  const isStep3Active = !!(selection.specialtyId && selection.cityId && selection.consultationType);
  const isStep4Active = !!scheduledAppointment;

  const handleConfirmAppointment = async () => {
    if (!user || !userProfile || !scheduledAppointment || !selection.specialtyId || !selection.cityId || !selection.consultationType || !paymentMethod) {
        toast({
            title: "Faltan datos",
            description: "Por favor, completa todos los pasos antes de confirmar.",
            variant: "destructive",
        });
        return;
    }

    setIsConfirming(true);

    const appointmentData: NewAppointmentData = {
        doctor: scheduledAppointment.doctor,
        date: scheduledAppointment.date,
        slot: scheduledAppointment.slot,
        specialtyId: selection.specialtyId,
        cityId: selection.cityId,
        consultationType: selection.consultationType,
        paymentMethod: paymentMethod,
        patient: userProfile,
    };

    try {
        const appointmentId = await createAppointment(appointmentData);
        toast({
            title: "¡Cita Confirmada!",
            description: `Tu cita con ${appointmentData.doctor.nombre} ha sido agendada con éxito.`,
        });
        // Resetear el formulario o redirigir
        setSelection({ specialtyId: null, cityId: null, consultationType: null });
        setScheduledAppointment(null);
        setPaymentMethod(null);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "No se pudo guardar tu cita. Por favor, intenta de nuevo.";
        toast({
            title: "Error al confirmar",
            description: errorMessage,
            variant: "destructive",
        });
    } finally {
        setIsConfirming(false);
    }
  };

  return (
    <div className="p-4 md:p-8">
        <h1 className="text-3xl font-bold mb-6">Agenda tu Cita</h1>
        <div className="flex flex-col lg:flex-row gap-8">
            <main className="w-full lg:w-2/3">
                <div className="space-y-8">
                    <SpecialistSelector onSelectionChange={setSelection} />
                    <div className={`${!isStep3Active && 'opacity-50 pointer-events-none'}`}>
                        <DoctorAndScheduleSelector 
                            specialtyId={selection.specialtyId!} 
                            cityId={selection.cityId!} 
                            onScheduleSelect={setScheduledAppointment}
                        />
                    </div>
                    <PaymentSelector 
                        isActive={isStep4Active} 
                        onMethodChange={setPaymentMethod} 
                    />
                </div>
            </main>
            <AppointmentSummary 
                selection={selection} 
                scheduledAppointment={scheduledAppointment} 
                paymentMethod={paymentMethod}
                onConfirm={handleConfirmAppointment}
                isConfirming={isConfirming}
            />
        </div>
    </div>
  );
}
```
---
### `src/app/dashboard/doctor-panel/page.tsx`
```typescript
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { collection, query, where, onSnapshot, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { User, Calendar, DollarSign, Clock, CheckCircle, Loader2 } from "lucide-react";
import { format, isToday, isFuture } from 'date-fns';
import { es } from 'date-fns/locale';
import Link from 'next/link';

// --- Tarjeta de Estadísticas ---
const StatCard = ({ title, value, icon }: { title: string, value: string | number, icon: React.ReactNode }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
    </CardContent>
  </Card>
);

// --- Tarjeta de Cita Individual ---
const AppointmentCard = ({ appointment }: { appointment: Appointment }) => {
    const appointmentDate = (appointment.appointmentDate as Timestamp).toDate();
    return (
        <div className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-secondary/50 transition-colors">
            <div className="flex items-center gap-4">
                <Avatar>
                    <AvatarFallback>{appointment.patientName?.charAt(0).toUpperCase() || 'P'}</AvatarFallback>
                </Avatar>
                <div>
                    <p className="font-semibold">{appointment.patientName}</p>
                    <p className="text-sm text-muted-foreground">{appointment.specialty}</p>
                </div>
            </div>
            <div className="text-right">
                <p className="font-semibold flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" /> 
                    {format(appointmentDate, 'h:mm a', { locale: es })}
                </p>
                <p className="text-xs text-muted-foreground capitalize">{appointment.status}</p>
            </div>
        </div>
    )
}


// --- Página Principal del Panel del Doctor ---
export default function DoctorPanelPage() {
  const { userProfile } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userProfile || userProfile.role !== 'doctor') {
        setLoading(false);
        return;
    };

    const q = query(
      collection(db, 'appointments'),
      where('doctorId', '==', userProfile.uid),
      where('appointmentDate', '>=', Timestamp.now()),
      orderBy('appointmentDate', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const upcomingAppointments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
      setAppointments(upcomingAppointments);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching doctor's appointments: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile]);
  
  if (!userProfile) return <Loader2 className="h-8 w-8 animate-spin mx-auto mt-10" />;

  const todayAppointments = appointments.filter(app => isToday((app.appointmentDate as Timestamp).toDate()));
  const futureAppointments = appointments.filter(app => isFuture((app.appointmentDate as Timestamp).toDate()) && !isToday((app.appointmentDate as Timestamp).toDate()));

  // Lógica de cálculo para las estadísticas (simulada por ahora)
  const monthlyIncome = 5350.75;
  const patientsToday = todayAppointments.length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Bienvenido, Dr. {userProfile.apellido || userProfile.nombre}</h1>
        <p className="text-muted-foreground">Aquí tienes un resumen de tu actividad en CrediSalud.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <StatCard title="Pacientes para Hoy" value={patientsToday} icon={<User className="h-5 w-5 text-muted-foreground" />} />
        <StatCard title="Ingresos del Mes (Estimado)" value={`$${monthlyIncome.toLocaleString('es-VE')}`} icon={<DollarSign className="h-5 w-5 text-muted-foreground" />} />
        <StatCard title="Mi Reputación" value="4.9 ★" icon={<CheckCircle className="h-5 w-5 text-muted-foreground" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Citas de Hoy */}
        <Card className="flex-1">
          <CardHeader>
            <CardTitle>Citas para Hoy ({format(new Date(), 'd MMMM', { locale: es })})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
                <Loader2 className="h-6 w-6 animate-spin mx-auto" />
            ) : todayAppointments.length > 0 ? (
                todayAppointments.map(app => <AppointmentCard key={app.id} appointment={app} />)
            ) : (
                <p className="text-muted-foreground text-center py-4">No tienes pacientes agendados para hoy.</p>
            )}
          </CardContent>
        </Card>
        
        {/* Próximas Citas */}
         <Card className="flex-1">
          <CardHeader>
            <CardTitle>Próximas Citas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
             {loading ? (
                <Loader2 className="h-6 w-6 animate-spin mx-auto" />
            ) : futureAppointments.length > 0 ? (
                futureAppointments.map(app => <AppointmentCard key={app.id} appointment={app} />)
            ) : (
                <p className="text-muted-foreground text-center py-4">No hay más citas próximas.</p>
            )}
          </CardContent>
        </Card>
      </div>

       <div className="text-center pt-4">
            <Button asChild variant="outline">
                <Link href="/dashboard/admin/calendar">
                    <Calendar className="mr-2 h-4 w-4" />
                    Ver Calendario Completo
                </Link>
            </Button>
        </div>
    </div>
  );
}
```
---
### `src/app/dashboard/doctor-profile/page.tsx`
```typescript
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Pencil, Save, Loader2 } from 'lucide-react';
import type { UserProfile } from '@/types';
import { ImageUploader } from '@/features/user/components/image-uploader';
import { uploadProfilePicture, updateUserProfileImage } from '@/features/user/services/userService';
import Image from 'next/image';

export default function DoctorProfilePage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState<Partial<UserProfile>>({});
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    if (userProfile) {
      setFormData({
        nombre: userProfile.nombre || '',
        apellido: userProfile.apellido || '',
        telefono: userProfile.telefono || '',
      });
    }
  }, [userProfile]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageSelect = (file: File | null) => {
    setImageFile(file);
    if (!isEditing) setIsEditing(true); // Activa el modo edición si se selecciona una imagen
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    
    let wasImageUpdated = false;

    try {
      // 1. Si hay una nueva imagen, subirla primero
      if (imageFile) {
        setIsUploading(true);
        const imageUrl = await uploadProfilePicture(user.uid, imageFile);
        await updateUserProfileImage(user.uid, imageUrl);
        wasImageUpdated = true;
        setImageFile(null); // Limpiar el archivo después de subir
        setIsUploading(false);
      }

      // 2. Guardar los otros datos del formulario si hay cambios
      if (JSON.stringify(formData) !== JSON.stringify({ nombre: userProfile?.nombre || '', apellido: userProfile?.apellido || '', telefono: userProfile?.telefono || ''})) {
        const profileRef = doc(db, 'profiles', user.uid);
        await updateDoc(profileRef, formData);
      }
      
      toast({ title: "Perfil Actualizado", description: "Tu información ha sido guardada exitosamente." });
      setIsEditing(false);

    } catch (error) {
      console.error("Error updating profile:", error);
      toast({ variant: 'destructive', title: "Error", description: "No se pudo guardar la información." });
    } finally {
        setIsSaving(false);
        setIsUploading(false);
    }
  };

  if (authLoading || !userProfile) {
    return <p>Cargando perfil...</p>;
  }

  const isLoading = isSaving || isUploading;

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Mi Perfil de Doctor</h1>
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)}>
            <Pencil className="mr-2 h-4 w-4" /> Editar Perfil
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => { setIsEditing(false); setImageFile(null); }} disabled={isLoading}>Cancelar</Button>
            <Button onClick={handleSave} disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {isUploading ? 'Subiendo imagen...' : (isSaving ? 'Guardando...' : 'Guardar Cambios')}
            </Button>
          </div>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información Pública</CardTitle>
          <CardDescription>Esta información será visible para los pacientes.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6">
          {/* Columna de Imagen */}
          <div className="md:col-span-1 flex flex-col items-center">
            <Label className="mb-2 text-center">Foto de Perfil</Label>
            <ImageUploader 
                currentImage={userProfile.imageUrl} 
                onImageSelect={handleImageSelect}
                disabled={!isEditing}
            />
            {isEditing && <p className="text-xs text-muted-foreground mt-2 text-center">Haz clic en la imagen para cambiarla.</p>}
          </div>

          {/* Columna de Datos */}
          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <FormField label="Nombre" id="nombre" value={formData.nombre} isEditing={isEditing} onChange={handleInputChange} disabled={isLoading} />
            <FormField label="Apellido" id="apellido" value={formData.apellido} isEditing={isEditing} onChange={handleInputChange} disabled={isLoading} />
            <FormField label="Teléfono" id="telefono" value={formData.telefono} isEditing={isEditing} onChange={handleInputChange} disabled={isLoading} />
            <div className="space-y-2">
              <Label>Correo Electrónico (no editable)</Label>
              <p className="text-sm font-medium text-muted-foreground bg-secondary px-3 py-2 rounded-md h-10 flex items-center">{userProfile.email}</p>
            </div>
            <div className="space-y-2 sm:col-span-2">
                <Label>ID de Usuario</Label>
                <p className="font-mono text-xs text-muted-foreground">{user.uid}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Componente auxiliar para no repetir código
function FormField({ label, id, value, isEditing, onChange, disabled }: { label: string, id: string, value?: string, isEditing: boolean, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, disabled?: boolean }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {isEditing ? (
        <Input id={id} name={id} value={value || ''} onChange={onChange} disabled={disabled} />
      ) : (
        <p className="font-medium text-muted-foreground bg-secondary px-3 py-2 rounded-md h-10 flex items-center">{value || 'No especificado'}</p>
      )}
    </div>
  );
}
```
---
### `src/app/dashboard/doctor-schedule/page.tsx`
```typescript
'use client';

import { useDashboard } from '@/context/DashboardContext';

export default function DoctorSchedulePage() {
  const { viewRole } = useDashboard();

  return (
    <div>
      <h1 className="text-3xl font-bold">Agenda del Doctor</h1>
      <p className="mt-4">Bienvenido a la gestión de tu agenda y citas.</p>
      <p className="mt-2 text-sm text-gray-500">Actualmente viendo como: <strong>{viewRole}</strong></p>
    </div>
  );
}
```
---
### `src/app/dashboard/financial-dashboard/page.tsx`
```typescript
'use client';

import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment } from '@/types';
import { useDashboard } from '@/context/DashboardContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign, Users, CreditCard, TrendingUp, HeartPulse, Loader2 } from "lucide-react";
import { calculateConsultationFees, ReferralType } from '@/features/finance/services/financialService';

interface FinancialMetrics {
    totalRevenue: number;
    accountsPayableDoctors: number;
    netRevenueCrediSalud: number;
    commissionsVendors: number;
    completedAppointments: number;
}

const StatCard = ({ title, value, icon, description }: { title: string, value: string, icon: React.ReactNode, description: string }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            {icon}
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-muted-foreground">{description}</p>
        </CardContent>
    </Card>
);

export default function FinancialDashboardPage() {
  const { viewRole } = useDashboard();
  const [metrics, setMetrics] = useState<FinancialMetrics>({
      totalRevenue: 0,
      accountsPayableDoctors: 0,
      netRevenueCrediSalud: 0,
      commissionsVendors: 0,
      completedAppointments: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'appointments'),
      // Por ahora, calculamos sobre citas 'completada' y 'confirmada' para tener datos
      where('status', 'in', ['completada', 'confirmada', 'paid_at_clinic'])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
        let totalRevenue = 0;
        let accountsPayableDoctors = 0;
        let netRevenueCrediSalud = 0;
        let commissionsVendors = 0;
        const completedAppointments = snapshot.size;

        snapshot.forEach(doc => {
            const appointment = doc.data() as Appointment;
            const price = appointment.consultationPrice || 0;
            totalRevenue += price;

            // Asumimos 'direct' por defecto, esto necesitará lógica de referidos real
            const referralType: ReferralType = 'direct'; 
            const fees = calculateConsultationFees({
                consultationPrice: price,
                referralType: referralType
            });
            
            accountsPayableDoctors += fees.doctorShare;
            netRevenueCrediSalud += fees.credisaludShare;
            commissionsVendors += fees.referrerShare;
        });

        setMetrics({
            totalRevenue,
            accountsPayableDoctors,
            netRevenueCrediSalud,
            commissionsVendors,
            completedAppointments
        });
        setLoading(false);
    }, (error) => {
        console.error("Error fetching financial data: ", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const formatCurrency = (amount: number) => `$${amount.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard Financiero</h1>
        <p className="text-muted-foreground">
          Un resumen en tiempo real de la salud financiera de la plataforma.
        </p>
         <p className="mt-2 text-sm text-gray-500">
            Actualmente viendo como: <strong>{viewRole}</strong>
        </p>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Visión General</TabsTrigger>
          <TabsTrigger value="doctor_settlements" disabled>Liquidaciones (Doctores)</TabsTrigger>
          <TabsTrigger value="vendor_commissions" disabled>Comisiones (Vendedores)</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="mt-6">
          {loading ? (
             <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-muted-foreground ml-4">Calculando métricas financieras...</p>
             </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <StatCard 
                    title="Ingresos Totales (Bruto)"
                    value={formatCurrency(metrics.totalRevenue)}
                    icon={<DollarSign className="h-5 w-5 text-muted-foreground" />}
                    description="Suma de todos los servicios completados"
                />
                <StatCard 
                    title="Cuentas por Pagar (Doctores)"
                    value={formatCurrency(metrics.accountsPayableDoctors)}
                    icon={<CreditCard className="h-5 w-5 text-muted-foreground" />}
                    description="Monto total a liquidar a los doctores"
                />
                <StatCard 
                    title="Ganancia Neta (CrediSalud)"
                    value={formatCurrency(metrics.netRevenueCrediSalud)}
                    icon={<TrendingUp className="h-5 w-5 text-muted-foreground" />}
                    description="Comisión total de la plataforma"
                />
                <StatCard 
                    title="Citas Completadas"
                    value={String(metrics.completedAppointments)}
                    icon={<Users className="h-5 w-5 text-muted-foreground" />}
                    description="Citas que han generado ingresos"
                />
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
```
---
### `src/app/dashboard/formalization-review/page.tsx`
```typescript
'use client';

import { useDashboard } from '@/context/DashboardContext';

export default function FormalizationReviewPage() {
  const { viewRole } = useDashboard();

  return (
    <div>
      <h1 className="text-3xl font-bold">Revisión de Formalización</h1>
      <p className="mt-4">
        Aquí se gestionarán las propuestas aprobadas que están listas para ser formalizadas.
        Se verificará la documentación y se procesará el pago de gastos administrativos.
      </p>
       <p className="mt-2 text-sm text-gray-500">
        Actualmente viendo como: <strong>{viewRole}</strong>
      </p>
      {/* Próximamente: Lista de propuestas para formalizar, subida de documentos, etc. */}
    </div>
  );
}
```
---
### `src/app/dashboard/layout.tsx`
```typescript
'use client';
import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, ReactNode, useState } from 'react';
import Link from 'next/link';
import {
  HeartPulse, LogOut, LayoutDashboard, Calendar, User, ShieldCheck, Briefcase, Stethoscope, Users, FileCheck2, TrendingUp, Store, UserSquare, CalendarPlus, LogIn, AlertTriangle, Gift
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { DashboardContext, useDashboard, Role, roleRootPaths } from '@/context/DashboardContext';
import type { UserProfile } from '@/types';
import { Toaster } from 'react-hot-toast';

// --- Barra de Suplantación ---
const ImpersonationBar = ({ adminName, stopImpersonating }: { adminName: string, stopImpersonating: () => void }) => (
    <div className="bg-yellow-400 text-yellow-900 font-bold px-6 py-2 flex items-center justify-between shadow-md">
        <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 mr-3" />
            <span>Estás actuando como un cliente.</span>
        </div>
        <Button onClick={stopImpersonating} variant="ghost" size="sm" className="hover:bg-yellow-500">
            <LogIn className="mr-2 h-4 w-4" />
            Volver a mi vista de Admin ({adminName})
        </Button>
    </div>
);


// --- Componente de Link de la Barra Lateral ---
const SidebarLink = ({ href, icon, label, currentPath, notificationCount }: { href: string; icon: ReactNode; label: string; currentPath: string, notificationCount?: number }) => {
  const isActive = currentPath === href || (href !== '/dashboard' && currentPath.startsWith(href));
  return (
    <Link href={href} className={cn(
        "flex items-center justify-between px-4 py-2 text-sm font-medium rounded-lg transition-colors",
        isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent'
      )}>
        <div className="flex items-center">
          {icon}
          {label}
        </div>
        {notificationCount && notificationCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {notificationCount}
            </span>
        )}
    </Link>
  );
};

// --- Navegación Principal del Admin (CON GESTIÓN DE USUARIOS) ---
const adminNavLinks = [
  { href: '/dashboard/financial-dashboard', icon: <TrendingUp className="mr-3 h-5 w-5" />, label: 'Dashboard Financiero' },
  { href: '/dashboard/operations-center', icon: <Briefcase className="mr-3 h-5 w-5" />, label: 'Centro de Operaciones' },
  { href: '/dashboard/formalization-review', icon: <FileCheck2 className="mr-3 h-5 w-5" />, label: 'Revisión de Formalización', notificationCount: 0 },
  { href: '/dashboard/admin/calendar', icon: <Calendar className="mr-3 h-5 w-5" />, label: 'Calendario Global' },
  { href: '/dashboard/admin/user-management', icon: <Users className="mr-3 h-5 w-5" />, label: 'Gestión de Usuarios' },
  { href: '/dashboard/refer', icon: <Gift className="mr-3 h-5 w-5" />, label: 'Refiere y Gana' },
  { href: '/dashboard/profile', icon: <User className="mr-3 h-5 w-5" />, label: 'Mi Perfil' },
];

// --- Links para otras vistas de Rol ---
const roleSpecificLinks: Record<Role, { href: string; icon: ReactNode; label: string }[]> = {
  superadmin: adminNavLinks,
  admin: adminNavLinks,
  patient: [
    { href: '/dashboard/patient-panel', icon: <LayoutDashboard className="mr-3 h-5 w-5" />, label: 'Panel Principal' },
    { href: '/dashboard/book-appointment', icon: <CalendarPlus className="mr-3 h-5 w-5" />, label: 'Agendar Cita' },
    { href: '/dashboard/my-appointments', icon: <Calendar className="mr-3 h-5 w-5" />, label: 'Mis Citas' },
    { href: '/dashboard/my-plan', icon: <FileCheck2 className="mr-3 h-5 w-5" />, label: 'Mi Plan de Pago' },
    { href: '/dashboard/refer', icon: <Gift className="mr-3 h-5 w-5" />, label: 'Refiere y Gana' },
    { href: '/dashboard/profile', icon: <User className="mr-3 h-5 w-5" />, label: 'Mi Perfil' },
  ],
  vendor: [
    { href: '/dashboard/vendor-panel', icon: <Store className="mr-3 h-5 w-5" />, label: 'Panel de Vendedor' },
    { href: '/dashboard/refer', icon: <Gift className="mr-3 h-5 w-5" />, label: 'Refiere y Gana' },
    { href: '/dashboard/seller-profile', icon: <User className="mr-3 h-5 w-5" />, label: 'Mi Perfil' } 
  ],
  doctor: [
    { href: '/dashboard/doctor-panel', icon: <Stethoscope className="mr-3 h-5 w-5" />, label: 'Panel de Doctor' },
    { href: '/dashboard/doctor-profile', icon: <User className="mr-3 h-5 w-5" />, label: 'Mi Perfil' },
    { href: '/dashboard/refer', icon: <Gift className="mr-3 h-5 w-5" />, label: 'Refiere y Gana' },
  ],
  // Fallback or default roles
  guest: [],
  assistant: [],
};


// --- Selector de Vistas de Rol ---
const RoleViewSwitcher = ({ currentView, setView }: { currentView: Role, setView: (role: Role) => void }) => {
  const roles: { id: Role; label: string; icon: ReactNode }[] = [
    { id: 'admin', label: 'Panel de Admin', icon: <ShieldCheck className="mr-3 h-5 w-5" /> },
    { id: 'patient', label: 'Panel de Cliente', icon: <UserSquare className="mr-3 h-5 w-5" /> },
    { id: 'vendor', label: 'Panel de Vendedor', icon: <Store className="mr-3 h-5 w-5" /> },
    { id: 'doctor', label: 'Panel de Doctor', icon: <Stethoscope className="mr-3 h-5 w-5" /> },
  ];

  return (
    <div className="mt-6 pt-4 border-t">
        <h3 className="px-4 mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Vistas de Rol</h3>
        <nav className="space-y-1">
            {roles.map((role) => (
                <button key={role.id} onClick={() => setView(role.id)} className={cn(
                    "w-full flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors text-left",
                    currentView === role.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent'
                )}>
                    {role.icon} {role.label}
                </button>
            ))}
        </nav>
    </div>
  );
}

// --- Layout Principal ---
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, userProfile, loading, logout: logOut, impersonatedUser, stopImpersonating, isAdmin, isSuperAdmin, realUserProfile } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [viewRole, setViewRole] = useState<Role>('admin');

  useEffect(() => {
     if (!loading && !user) {
        router.push('/login');
     }
  }, [user, loading, router]);

  useEffect(() => {
    if (impersonatedUser) {
        setViewRole('patient');
    } else if (userProfile) {
        const userActualRole = userProfile.role as Role;
        if (roleSpecificLinks[userActualRole]) {
          setViewRole(userActualRole);
        } else {
          setViewRole('guest');
        }
    }
  }, [impersonatedUser, userProfile]);
  
  // --- GUARDIA DE RUTAS ---
  useEffect(() => {
    if (loading || !userProfile) return;
    
    if (!isAdmin && pathname.includes('/admin')) {
      console.warn(`Acceso denegado para rol '${userProfile.role}' a la ruta '${pathname}'. Redirigiendo.`);
      router.replace(roleRootPaths[userProfile.role as Role] || '/dashboard');
      return;
    }

  }, [pathname, userProfile, loading, router, isAdmin]);


  const handleSetViewRole = (newRole: Role) => {
      if (impersonatedUser) stopImpersonating();
      setViewRole(newRole);
      const targetPath = roleRootPaths[newRole];
      router.push(targetPath);
  };

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-screen">Cargando...</div>;
  }

  // Ahora `userProfile` no será null aquí debido a la comprobación anterior, pero `realUserProfile` podría serlo
  const displayedProfile = impersonatedUser || userProfile;

  const userName = displayedProfile?.nombre || user.email?.split('@')[0] || 'Usuario';
  let userRoleDisplay: string = displayedProfile?.role || 'invitado';

  if (impersonatedUser) {
    userRoleDisplay = `Cliente (Suplantado)`;
  } else if (isSuperAdmin) {
    userRoleDisplay = 'Super Admin';
  } else if (isAdmin) {
    userRoleDisplay = 'Administrador';
  }

  const canSwitchRoles = isSuperAdmin && !impersonatedUser;
  
  const navLinks = canSwitchRoles
    ? roleSpecificLinks[viewRole] 
    : roleSpecificLinks[(displayedProfile?.role as Role)] || [];


  return (
    <DashboardContext.Provider value={{ viewRole, setViewRole: handleSetViewRole }}>
      <div className="flex min-h-screen bg-secondary">
        <aside className="w-72 bg-background border-r flex flex-col">
          <div className="h-16 flex items-center px-6 border-b">
            <Link href="/dashboard" className="flex items-center gap-2 font-bold text-primary">
              <HeartPulse className="h-7 w-7" />
              <span className="text-xl">CrediSalud</span>
            </Link>
          </div>
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="px-4 mb-4">
              <p className="font-semibold text-foreground truncate">{userName}</p>
              <p className="text-sm text-muted-foreground capitalize">{userRoleDisplay}</p>
            </div>
            <nav className="space-y-1">
              {navLinks.map((link) => (
                 <SidebarLink key={link.href} {...link} currentPath={pathname} />
              ))}
            </nav>
            {canSwitchRoles && <RoleViewSwitcher currentView={viewRole} setView={handleSetViewRole} />}
          </div>
          <div className="p-4 border-t">
             <Button onClick={logOut} variant="ghost" className="w-full justify-start text-muted-foreground">
              <LogOut className="mr-3 h-5 w-5" />
              Cerrar Sesión
            </Button>
          </div>
        </aside>

        <main className="flex-1 flex flex-col">
          {impersonatedUser && realUserProfile && (
              <ImpersonationBar adminName={realUserProfile.nombre || 'Admin'} stopImpersonating={stopImpersonating} />
          )}
           <header className="bg-background border-b flex items-center px-6 justify-end h-16">
                {/* Header content can go here, e.g. user menu */}
           </header>
          <div className="flex-1 p-6 overflow-auto">
            <Toaster position="bottom-right" />
            {children}
          </div>
        </main>
      </div>
    </DashboardContext.Provider>
  );
}
```
---
### `src/app/dashboard/my-appointments/page.tsx`
```typescript
'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  CalendarPlus,
  CalendarClock,
  Stethoscope,
  CheckCircle,
  HeartPulse,
  Wallet,
  CreditCard,
  Ban,
  Undo2,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, AppointmentStatus } from '@/types';
import { format, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import React from 'react';

// --- NUEVO: Mapeo de Estados para una UI clara ---
const statusDetails: Record<
  string,
  { text: string; icon: React.JSX.Element; color: string }
> = {
  clinic_payment_pending: {
    text: 'Pago en Clínica Pendiente',
    icon: <Wallet className="h-5 w-5" />,
    color: 'text-amber-600',
  },
  paid: {
    text: 'Pagada',
    icon: <CreditCard className="h-5 w-5" />,
    color: 'text-blue-600',
  },
  confirmada: {
    text: 'Confirmada',
    icon: <CheckCircle className="h-5 w-5" />,
    color: 'text-green-600',
  },
  cancelada: {
    text: 'Cancelada',
    icon: <Ban className="h-5 w-5" />,
    color: 'text-red-600',
  },
  completada: {
    text: 'Completada',
    icon: <CheckCircle className="h-5 w-5" />,
    color: 'text-gray-500',
  },
  pending_refund: {
    text: 'Reembolso Pendiente',
    icon: <Undo2 className="h-5 w-5" />,
    color: 'text-purple-600',
  },
  refunded: {
    text: 'Reembolsada',
    icon: <RotateCcw className="h-5 w-5" />,
    color: 'text-gray-500',
  },
  programada: {
    text: 'Programada',
    icon: <CalendarClock className="h-5 w-5" />,
    color: 'text-blue-600',
  },
  confirmed: {
    text: 'Confirmada',
    icon: <CheckCircle className="h-5 w-5" />,
    color: 'text-green-600',
  },
  cancelled: {
    text: 'Cancelada',
    icon: <Ban className="h-5 w-5" />,
    color: 'text-red-600',
  },
  completed: {
    text: 'Completada',
    icon: <CheckCircle className="h-5 w-5" />,
    color: 'text-gray-500',
  },
  unknown: {
    text: 'Estado Desconocido',
    icon: <AlertCircle className="h-5 w-5" />,
    color: 'text-gray-600',
  }
};

// --- Tarjeta de Cita Reconstruida y Defensiva ---
function AppointmentCard({ appointment }: { appointment: Appointment }) {
  // --- INICIO DEFENSA ---
  if (!appointment.appointmentDate || !(appointment.appointmentDate instanceof Timestamp)) {
    console.warn(`Cita con ID ${appointment.id} omitida por fecha inválida (no es Timestamp).`);
    return null;
  }
  const appointmentDate = appointment.appointmentDate.toDate();
  if (!isValid(appointmentDate)) {
      console.warn(`Cita con ID ${appointment.id} omitida por fecha inválida (conversión fallida).`);
      return null;
  }
  // --- FIN DEFENSA ---

  const statusKey = appointment.status as AppointmentStatus;
  const currentStatus = statusDetails[statusKey] || { ...statusDetails.unknown, text: statusKey };
  const statusClasses = cn('font-semibold flex items-center gap-2 pt-2', currentStatus.color);

  // CORRECCIÓN: Usar directamente el nombre de la especialidad del objeto de la cita.
  const specialtyName = appointment.specialty || 'Especialidad no definida';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{specialtyName}</CardTitle>
        <p className="text-sm text-muted-foreground">
          {format(appointmentDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <CalendarClock className="h-5 w-5 text-primary" />
          <span className="font-semibold">{format(appointmentDate, 'h:mm a', { locale: es })}</span>
        </div>
        <div className="flex items-center gap-4">
          <Stethoscope className="h-5 w-5 text-primary" />
          <span className="font-semibold">{appointment.doctorName}</span>
        </div>
        <div className={statusClasses}>
          {currentStatus.icon}
          <span className="font-semibold capitalize">{currentStatus.text}</span>
        </div>
      </CardContent>
    </Card>
  );
}

// --- Página Principal con Consulta Corregida ---
export default function MyAppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'appointments'),
      where('patientUid', '==', user.uid),
      orderBy('appointmentDate', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const userAppointments = querySnapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as Appointment)
        );
        setAppointments(userAppointments);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching appointments: ', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  if (!user) return null;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Mis Citas</h1>
        <p className="text-muted-foreground">Aquí encontrarás el historial de tus citas.</p>
      </div>

      {loading ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center text-center p-12">
            <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
            <p className="text-muted-foreground mt-4">Cargando tus citas...</p>
          </CardContent>
        </Card>
      ) : appointments.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {appointments.map((app) => (
            <AppointmentCard key={app.id} appointment={app} />
          ))}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>No tienes citas programadas</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center text-center p-12">
            <p className="text-muted-foreground mb-4">Parece que aún no has agendado ninguna cita.</p>
            <Button asChild>
              <Link href="/dashboard/schedule-appointment">
                <CalendarPlus className="mr-2 h-4 w-4" /> Agendar mi primera cita
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
```
---
### `src/app/dashboard/operations-center/page.tsx`
```typescript
'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, getDocs, doc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, AppointmentWithPatient, UserProfile } from '@/types';
import { getColumns } from '@/app/dashboard/admin/appointments/columns'; // Cambiado a una función
import { DataTable } from '@/app/dashboard/admin/appointments/data-table';
import { HeartPulse } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AppointmentDetailPanel } from '@/app/dashboard/admin/calendar/page'; // Reutilizamos el panel

export default function OperationsCenterPage() {
  const [data, setData] = useState<AppointmentWithPatient[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<{ resource: AppointmentWithPatient } | null>(null); // Estado para el panel
  const { toast } = useToast();

  const handleViewDetails = (appointment: AppointmentWithPatient) => {
    setSelectedEvent({ resource: appointment });
  };

  const columns = getColumns({ onViewDetails: handleViewDetails }); // Pasamos la función a las columnas

  useEffect(() => {
    const q = query(collection(db, 'appointments'), orderBy('appointmentDate', 'desc'));
    
    const unsubscribe = onSnapshot(q, async (appointmentSnapshot) => {
      setLoading(true);
      try {
        const profilesMap = new Map<string, UserProfile>();
        const profilesSnapshot = await getDocs(collection(db, 'profiles'));
        profilesSnapshot.forEach(doc => {
            profilesMap.set(doc.id, { id: doc.id, ...doc.data() } as UserProfile);
        });

        const appointmentsPromises = appointmentSnapshot.docs.map(async (doc) => {
          const appointmentData = doc.data() as Appointment;
          
          if (!appointmentData.appointmentDate || !(appointmentData.appointmentDate instanceof Timestamp)) {
            console.warn(`Cita con ID ${doc.id} omitida por fecha inválida.`);
            return null;
          }

          let patientName = appointmentData.patientName || 'Paciente Desconocido';
          let patientEmail = appointmentData.patientEmail || 'N/A';

          if (patientName === 'Paciente Desconocido' || !patientName) {
            const profile = profilesMap.get(appointmentData.patientUid);
            if (profile) {
               patientName = `${profile.nombre || ''} ${profile.apellido || ''}`.trim() || 'Paciente Desconocido';
               patientEmail = profile.email || 'N/A';
            }
          }
          
          return {
            ...appointmentData,
            id: doc.id,
            patientName: patientName,
            patientEmail: patientEmail,
            patientId: appointmentData.patientUid,
          };
        });

        const appointments = (await Promise.all(appointmentsPromises))
            .filter((app): app is AppointmentWithPatient => app !== null);

        setData(appointments);
      } catch (error) {
          console.error("Error procesando las citas:", error);
          toast({
            variant: "destructive",
            title: "Error al cargar datos",
            description: "No se pudieron procesar las citas.",
          });
      } finally {
        setLoading(false);
      }
    }, (error) => {
        console.error("Error en la suscripción de Firestore:", error);
        toast({
            variant: "destructive",
            title: "Error de Conexión",
            description: "No se pudo conectar a la base de datos para obtener las citas.",
        });
        setLoading(false);
    });

    return () => unsubscribe();
  }, [toast]);

  return (
    <div className="relative">
      <h1 className="text-3xl font-bold mb-4">Centro de Operaciones</h1>
      <p className="text-muted-foreground mb-8">
        Visualiza y administra todas las citas, propuestas y operaciones de la plataforma.
      </p>

      <Tabs defaultValue="appointments" className="w-full">
        <TabsList>
            <TabsTrigger value="appointments">Citas</TabsTrigger>
            <TabsTrigger value="proposals">Propuestas</TabsTrigger>
            <TabsTrigger value="liquidations">Liquidaciones</TabsTrigger>
        </TabsList>
        <TabsContent value="appointments" className="mt-6">
            {loading ? (
                <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                    <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
                    <p className="text-muted-foreground ml-4">Cargando citas...</p>
                </div>
            ) : (
                <DataTable columns={columns} data={data} />
            )}
        </TabsContent>
        <TabsContent value="proposals" className="mt-6">
            <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                <p className="text-muted-foreground">Aquí se gestionarán las propuestas enviadas y recibidas.</p>
            </div>
        </TabsContent>
         <TabsContent value="liquidations" className="mt-6">
            <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                <p className="text-muted-foreground">Aquí se gestionarán las liquidaciones y cuentas por pagar/cobrar a los doctores.</p>
            </div>
        </TabsContent>
      </Tabs>
      
      {/* El panel de detalles ahora es controlado por esta página */}
      {selectedEvent && (
        <AppointmentDetailPanel 
          event={{
            ...selectedEvent,
            start: selectedEvent.resource.appointmentDate instanceof Timestamp ? selectedEvent.resource.appointmentDate.toDate() : new Date(selectedEvent.resource.appointmentDate),
            end: new Date(), // No es relevante para la tabla, pero el componente lo espera
            title: selectedEvent.resource.patientName
          }}
          onClose={() => setSelectedEvent(null)} 
        />
      )}
    </div>
  )
}
```
---
### `src/app/dashboard/page.tsx`
```typescript
'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { HeartPulse, CalendarPlus, CalendarDays, ShieldCheck, CalendarClock } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy, Timestamp, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment } from '@/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

function UpcomingAppointmentCard({ appointment }: { appointment: Appointment }) {
  const appointmentDate = (appointment.appointmentDate as Timestamp).toDate();
  return (
     <div className="flex items-center p-4 rounded-lg border bg-card">
      <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-lg">
        <CalendarClock className="h-6 w-6" />
      </div>
      <div className="ml-4 flex-grow">
        <p className="font-bold">{appointment.specialty}</p>
        <p className="text-sm text-muted-foreground">
          {format(appointmentDate, "EEEE, d 'de' MMMM 'a las' h:mm a", { locale: es })}
        </p>
         <p className="text-sm text-muted-foreground">con {appointment.doctorName}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, userProfile, isAdmin } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);

  useEffect(() => {
    async function fetchAppointments() {
      if (!user) {
        setLoadingAppointments(false);
        return;
      };

      try {
        const q = query(
          collection(db, 'appointments'), 
          where('patientUid', '==', user.uid), // CORREGIDO
          where('appointmentDate', '>=', Timestamp.now()),
          orderBy('appointmentDate', 'asc'),
          limit(3)
        );
        const querySnapshot = await getDocs(q);
        const userAppointments = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
        setAppointments(userAppointments);
      } catch (error) {
        console.error("Error fetching appointments: ", error);
      } finally {
        setLoadingAppointments(false);
      }
    }

    if (!isAdmin) {
      fetchAppointments();
    } else {
      setLoadingAppointments(false);
    }
  }, [user, isAdmin]);

  if (!user || !userProfile) return null;

  const userName = userProfile.nombre || user.email?.split('@')[0] || 'Usuario';
  const crediPulse = userProfile.crediPulse ?? 0;
  
  let crediPulseLevel = 'Nuevo Amigo ⚪️';
  if (crediPulse >= 1000) {
    crediPulseLevel = 'Socio VIP 🟣';
  } else if (crediPulse >= 500) {
    crediPulseLevel = 'Embajador Saludable 🔵';
  } else if (crediPulse >= 250) {
    crediPulseLevel = 'Miembro Confiable 🟢';
  }


  return (
    <div className="space-y-8">
        <div>
            <h1 className="text-3xl font-bold">¡Hola, {userName}!</h1>
            <p className="text-muted-foreground">
              {isAdmin ? 'Bienvenido al panel de administración.' : 'Bienvenido a tu centro de salud personal.'}
            </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-1">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Mi Credi-Pulso</CardTitle>
            <HeartPulse className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold text-primary">{crediPulse} pts</div>
            <p className="text-xs text-muted-foreground">Nivel: {crediPulseLevel}</p>
            </CardContent>
        </Card>

        <Card className="lg:col-span-2">
            <CardHeader>
            <CardTitle>Acciones Rápidas</CardTitle>
            <CardDescription>
                {isAdmin ? 'Gestiona la plataforma.' : 'Gestiona tu salud con un solo clic.'}
            </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col sm:flex-row gap-4">
                {isAdmin ? (
                <Button asChild className="w-full">
                    <Link href="/dashboard/admin/appointments">
                        <ShieldCheck className="mr-2 h-4 w-4" /> Gestionar Citas
                    </Link>
                </Button>
                ) : (
                <>
                    <Button asChild className="w-full">
                        <Link href="/dashboard/book-appointment">
                            <CalendarPlus className="mr-2 h-4 w-4" /> Agendar Nueva Cita
                        </Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full">
                        <Link href="/dashboard/my-appointments">
                            <CalendarDays className="mr-2 h-4 w-4" /> Ver Mis Citas
                        </Link>
                    </Button>
                </>
                )}
            </CardContent>
        </Card>
        </div>

        {!isAdmin && (
        <div className="mt-8">
            <Card>
            <CardHeader>
                <CardTitle>Próximas Citas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {loadingAppointments ? (
                <div className="flex items-center justify-center p-6">
                    <HeartPulse className="h-6 w-6 animate-pulse text-primary" />
                    <p className="text-muted-foreground ml-3">Buscando tus próximas citas...</p>
                </div>
                ) : appointments.length > 0 ? (
                appointments.map(app => <UpcomingAppointmentCard key={app.id} appointment={app} />)
                ) : (
                <p className="text-muted-foreground text-center p-4">No tienes citas programadas próximamente.</p>
                )}
            </CardContent>
            </Card>
        </div>
        )}
    </div>
  );
}
```
---
### `src/app/dashboard/patient-panel/customer-progress-panel.tsx`
```typescript
'use client';

import { CheckCircle, FileText, Calendar, Stethoscope, Bed, Loader } from 'lucide-react';

const steps = [
  { name: 'Plan Contratado', icon: CheckCircle },
  { name: 'Documentación', icon: FileText },
  { name: 'Citas Médicas', icon: Calendar },
  { name: 'Preparación', icon: Stethoscope },
  { name: 'Procedimiento', icon: Bed },
];

const CustomerProgressPanel = ({ currentStep = 2 }: { currentStep?: number }) => {
  return (
    <div className="p-8 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-center mb-8 text-gray-800">Progreso de tu Plan</h2>
      <div className="flex justify-between items-start relative">
        {/* Progress Line */}
        <div className="absolute top-6 left-0 w-full h-1 bg-gray-200">
            <div className="h-full bg-blue-500" style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}></div>
        </div>

        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;

          let statusColorClass = 'text-gray-400';
          let iconBgColorClass = 'bg-gray-400';
          let Icon = step.icon;

          if (isCompleted) {
            statusColorClass = 'text-blue-600';
            iconBgColorClass = 'bg-blue-600';
            Icon = CheckCircle;
          } else if (isCurrent) {
            statusColorClass = 'text-blue-600 font-bold';
            iconBgColorClass = 'bg-blue-600';
            Icon = Loader; 
          }

          return (
            <div key={step.name} className="z-10 flex flex-col items-center w-24">
              <div className={`relative flex items-center justify-center w-12 h-12 rounded-full ${iconBgColorClass}`}>
                <Icon className={`w-6 h-6 text-white ${isCurrent ? 'animate-spin' : ''}`} />
              </div>
              <p className={`mt-3 text-center text-sm ${statusColorClass}`}>{step.name}</p>
            </div>
          );
        })}
      </div>
       <div className="mt-10 text-center">
        <p className="text-gray-600">Estás en el paso <span className="font-bold">{currentStep}</span> de {steps.length}: <span className="font-bold">{steps[currentStep - 1].name}</span>.</p>
        <p className="mt-2 text-sm text-gray-500">Te guiaremos en cada etapa del proceso.</p>
      </div>
    </div>
  );
};

export default CustomerProgressPanel;
```
---
### `src/app/dashboard/patient-panel/page.tsx`
```typescript
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Bot, MessageSquare, Calendar, CreditCard, HeartPulse, Wallet } from "lucide-react";
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { SpecialtyList } from '@/features/specialties/components/specialty-list';

// --- Tarjeta de Acción Reutilizable ---
const ActionCard = ({ title, description, icon, href, external = false }: { title: string, description: string, icon: React.ReactNode, href: string, external?: boolean }) => (
    <Card className="hover:shadow-lg hover:border-primary/50 transition-all duration-300 group flex flex-col">
        <CardHeader>
            <div className="flex items-center gap-4">
                <div className="bg-primary/10 text-primary p-3 rounded-lg">
                    {icon}
                </div>
                <div>
                    <CardTitle className="text-lg">{title}</CardTitle>
                </div>
            </div>
        </CardHeader>
        <CardContent className="flex-grow">
            <CardDescription>{description}</CardDescription>
        </CardContent>
        <div className="p-4 pt-0">
             <Button asChild variant="outline" className="w-full group-hover:bg-accent">
                {external ? (
                    <a href={href} target="_blank" rel="noopener noreferrer">
                        Acceder ahora <ArrowRight className="ml-2 h-4 w-4" />
                    </a>
                ) : (
                    <Link href={href}>
                        Acceder ahora <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                )}
            </Button>
        </div>
    </Card>
);

// --- Cintillo de CrediPulso ---
const CrediPulseBanner = () => {
    const { userProfile } = useAuth();
    const crediPulse = userProfile?.crediPulse ?? 0;

    let level = { name: "Nuevo Amigo", emoji: "⚪️" };
    if (crediPulse >= 1000) {
        level = { name: "Socio VIP", emoji: "🟣" };
    } else if (crediPulse >= 500) {
        level = { name: "Embajador Saludable", emoji: "🔵" };
    } else if (crediPulse >= 200) {
        level = { name: "Miembro Confiable", emoji: "🟢" };
    }

    return (
        <Card className="bg-gradient-to-r from-primary/90 to-primary text-primary-foreground">
            <CardContent className="p-4 flex flex-col sm:flex-row justify-between items-center text-center sm:text-left">
                <div className="flex items-center gap-3">
                    <HeartPulse className="h-8 w-8" />
                    <div>
                        <p className="text-sm opacity-90">Tu Credi-Pulso</p>
                        <p className="text-2xl font-bold">{crediPulse} pts</p>
                    </div>
                </div>
                <div className="mt-2 sm:mt-0">
                    <p className="text-sm opacity-90">Nivel Actual</p>
                    <p className="text-lg font-semibold">{level.name} {level.emoji}</p>
                </div>
            </CardContent>
        </Card>
    );
};


export default function PatientPanelPage() {
    const { userProfile } = useAuth();
    const userName = userProfile?.nombre || 'Usuario';

    const actionCards = [
        {
            title: "Médico Virtual IA",
            description: "Obtén un pre-diagnóstico y orientación sobre la especialidad que necesitas consultar. Disponible próximamente.",
            icon: <Bot className="h-6 w-6" />,
            href: "#"
        },
        {
            title: "Asistencia 24/7",
            description: "¿Tienes dudas? Habla directamente con un asesor a través de WhatsApp para resolver tus inquietudes.",
            icon: <MessageSquare className="h-6 w-6" />,
            href: "https://wa.me/584125345610",
            external: true
        },
        {
            title: "Mis Citas",
            description: "Revisa tus próximas citas, consulta el historial y gestiona tus recordatorios en un solo lugar.",
            icon: <Calendar className="h-6 w-6" />,
            href: "/dashboard/my-appointments"
        },
        {
            title: "Mi Plan de Pago",
            description: "Consulta el estado de tu financiamiento, próximas cuotas y realiza pagos de forma segura y rápida.",
            icon: <CreditCard className="h-6 w-6" />,
            href: "/dashboard/my-plan"
        }
    ];

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-start gap-6">
                <div className="flex-grow">
                    <h1 className="text-3xl font-bold">Bienvenido a tu nueva mejor version, {userName}</h1>
                    <p className="text-muted-foreground">Tu centro de control para una vida más saludable.</p>
                </div>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Tu Wallet</CardTitle>
                        <Wallet className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">$0.00</div>
                        <p className="text-xs text-muted-foreground">Comisiones por referidos</p>
                    </CardContent>
                </Card>
            </div>

            <CrediPulseBanner />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                {actionCards.map(card => (
                    <ActionCard key={card.title} {...card} />
                ))}
            </div>

            <div className="pt-8">
                <h2 className="text-2xl font-bold text-center mb-2">Explora Nuestros Servicios</h2>
                <p className="text-muted-foreground text-center mb-8">Paso 1: Elige una especialidad para comenzar a agendar tu cita.</p>
                <SpecialtyList />
            </div>
        </div>
    );
}
```
---
### `src/app/dashboard/profile/page.tsx`
```typescript
'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { User as UserIcon, Copy, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

export default function ProfilePage() {
  const { user, userProfile, loading } = useAuth();
  const { toast } = useToast();

  const handleCopyCode = () => {
    if (userProfile?.referralCode) {
      navigator.clipboard.writeText(userProfile.referralCode);
      toast({
        title: '¡Copiado!',
        description: 'Tu código de referido ha sido copiado al portapapeles.',
      });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-4">Cargando perfil...</p>
      </div>
    );
  }

  if (!user || !userProfile) {
    return (
      <div className="text-center">
        <p>No se pudo cargar la información del usuario.</p>
      </div>
    );
  }

  const fullName = `${userProfile.nombre || ''} ${userProfile.apellido || ''}`.trim() || user.email?.split('@')[0];

  return (
    <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Mi Perfil</h1>
        <Card>
        <CardHeader className="text-center">
            <UserIcon className="mx-auto h-16 w-16 mb-4 p-3 rounded-full bg-primary/10 text-primary" />
            <CardTitle>{fullName}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Nombre Completo</p>
                <p className="font-semibold">{fullName || 'No especificado'}</p>
            </div>
            <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Correo Electrónico</p>
                <p className="font-semibold">{user.email}</p>
            </div>
            <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">ID de Usuario</p>
                <p className="font-mono text-xs text-muted-foreground">{user.uid}</p>
            </div>
        </CardContent>
        {userProfile.referralCode && (
            <CardFooter className="flex-col items-start gap-2 border-t pt-6">
                 <p className="text-sm font-medium text-muted-foreground">Tu Código de Referido (ADN CrediSalud)</p>
                 <div className="flex items-center justify-between w-full p-3 rounded-md bg-secondary">
                    <p className="font-mono text-lg font-bold text-primary tracking-widest">{userProfile.referralCode}</p>
                    <Button variant="ghost" size="icon" onClick={handleCopyCode}>
                        <Copy className="h-5 w-5" />
                    </Button>
                 </div>
                 <p className="text-xs text-muted-foreground mt-2">Comparte este código con tus amigos y familiares para ganar recompensas.</p>
            </CardFooter>
        )}
        </Card>
    </div>
  );
}
```
---
### `src/app/dashboard/refer/page.tsx`
```typescript
'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Gift, Share2, Copy, MessageCircle, Send, Mail } from 'lucide-react';
import Image from 'next/image';
import { FaFacebook, FaTwitter, FaWhatsapp, FaTelegram, FaInstagram, FaTiktok } from 'react-icons/fa6';


export default function ReferPage() {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();

  if (!user || !userProfile) {
    return <div>Cargando...</div>;
  }

  const referralCode = userProfile.referralCode || '';
  const referralLink = `https://www.credisaludve.com/?ref=${referralCode}`;
  const shareMessage = `¡Únete a Credi-Salud con mi enlace y activa tu financiamiento para el bienestar que mereces!`;
  
  // Links para compartir
  const whatsappLink = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage + ' ' + referralLink)}`;
  const instagramLink = `https://www.instagram.com`; // Instagram no permite compartir enlaces con texto predefinido.
  const tiktokLink = `https://www.tiktok.com`; // TikTok tampoco tiene una URL de compartición web directa.
  const telegramLink = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(shareMessage)}`;
  const facebookLink = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`;
  const twitterLink = `https://twitter.com/intent/tweet?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(shareMessage)}`;
  const mailLink = `mailto:?subject=Invitación a CrediSalud&body=${encodeURIComponent(shareMessage + ' ' + referralLink)}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast({
      title: '¡Enlace Copiado!',
      description: 'Tu enlace de referido ha sido copiado al portapapeles.',
    });
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Invitación a Credi-Salud',
          text: shareMessage,
          url: referralLink,
        });
      } catch (error) {
        console.error('Error al compartir:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No se pudo abrir el diálogo para compartir.',
        });
      }
    } else {
      // Fallback para navegadores que no soportan la API
      handleCopyLink();
      toast({
        title: '¡Enlace Copiado!',
        description: 'Usa este enlace para compartir en tus apps.',
      });
    }
  };

  const fullName = `${userProfile.nombre || ''} ${userProfile.apellido || ''}`.trim() || user.email;

  const socialButtons = [
    { name: 'WhatsApp', icon: <FaWhatsapp />, link: whatsappLink, className: 'bg-green-500 hover:bg-green-600' },
    { name: 'Instagram', icon: <FaInstagram />, link: instagramLink, className: 'bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 hover:opacity-90' },
    { name: 'TikTok', icon: <FaTiktok />, link: tiktokLink, className: 'bg-black hover:bg-gray-800' },
    { name: 'Facebook', icon: <FaFacebook />, link: facebookLink, className: 'bg-blue-800 hover:bg-blue-900' },
    { name: 'Telegram', icon: <FaTelegram />, link: telegramLink, className: 'bg-sky-500 hover:bg-sky-600' },
    { name: 'Twitter', icon: <FaTwitter />, link: twitterLink, className: 'bg-gray-800 hover:bg-black' },
    { name: 'Email', icon: <Mail className="h-4 w-4" />, link: mailLink, className: 'bg-gray-500 hover:bg-gray-600' }
  ];


  return (
    <div className="container mx-auto p-4 md:p-8 max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Gift className="h-10 w-10 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Refiere y Gana</h1>
          <p className="text-muted-foreground">Comparte CrediSalud y obtén recompensas por cada amigo que se una y complete un plan.</p>
        </div>
      </div>

      <Card className="shadow-lg overflow-hidden">
        <div className="relative h-56 w-full">
            <Image 
                src="https://picsum.photos/seed/people-smiling/1200/400"
                alt="Un grupo de personas unidas sonriendo"
                data-ai-hint="smiling people"
                fill
                style={{ objectFit: 'cover' }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-6 text-white">
                <h2 className="text-3xl font-bold">Tu comunidad es tu mayor activo: Refiere, Gana y Crece.</h2>
                <p className="mt-2 max-w-2xl text-white/90">Invita amigos a CrediSalud. Aumentarás tu CrediPulso con cada referido exitoso y generarás ingresos pasivos.</p>
            </div>
        </div>
        <CardHeader>
          <CardTitle>Tu Mensaje para Compartir</CardTitle>
          <CardDescription>
            Usa estos botones para compartir tu enlace de referido único con tus amigos y familiares.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="p-4 border rounded-lg bg-secondary/50">
                <p className="text-secondary-foreground">
                    {shareMessage}
                </p>
                <a href={referralLink} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold block mt-2 break-all">{referralLink}</a>
            </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 items-start">
            <div className="flex flex-wrap gap-3">
              {socialButtons.map(social => (
                <a href={social.link} target="_blank" rel="noopener noreferrer" key={social.name}>
                  <Button className={`${social.className} text-white`}>
                    <span className="mr-2 h-4 w-4">{social.icon}</span>
                    {social.name}
                  </Button>
                </a>
              ))}
            </div>
             <div className="flex flex-wrap gap-3">
                <Button onClick={handleCopyLink} variant="outline">
                    <Copy className="mr-2 h-4 w-4" />
                    Copiar Enlace
                </Button>
                 <Button onClick={handleNativeShare} variant="default">
                    <Share2 className="mr-2 h-4 w-4" />
                    Más Opciones
                </Button>
            </div>
        </CardFooter>
      </Card>
    </div>
  );
}
```
---
### `src/app/dashboard/schedule-appointment/[specialty]/[doctorId]/page.tsx`
```typescript
'use client';
// Este archivo está obsoleto. La lógica se ha movido a /dashboard/book-appointment/page.tsx
// Lo mantenemos por ahora para evitar errores 404, pero será eliminado.
import { redirect } from 'next/navigation';
import { useEffect } from 'react';

export default function DeprecatedDoctorPage() {
    useEffect(() => {
        redirect('/dashboard/book-appointment');
    }, []);
    return null;
}
```
---
### `src/app/dashboard/schedule-appointment/[specialty]/page.tsx`
```typescript
'use client';
// Este archivo está obsoleto. La lógica se ha movido a /dashboard/book-appointment/page.tsx
// Lo mantenemos por ahora para evitar errores 404, pero será eliminado.
import { redirect } from 'next/navigation';
import { useEffect } from 'react';

export default function DeprecatedSelectDoctorPage() {
    useEffect(() => {
        redirect('/dashboard/book-appointment');
    }, []);
    return null;
}
```
---
### `src/app/dashboard/schedule-appointment/page.tsx`
```typescript
'use client';
// Este archivo está obsoleto. La lógica se ha movido a /dashboard/book-appointment/page.tsx
// Lo mantenemos por ahora para evitar errores 404, pero será eliminado.
import { redirect } from 'next/navigation';
import { useEffect } from 'react';

export default function DeprecatedScheduleAppointmentPage() {
    useEffect(() => {
        redirect('/dashboard/book-appointment');
    }, []);
    return null;
}
```
---
### `src/app/dashboard/seller-profile/page.tsx`
```typescript
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { User as UserIcon, Pencil, Save, Loader2 } from 'lucide-react';
import type { UserProfile } from '@/types';

export default function SellerProfilePage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<Partial<UserProfile>>({});

  useEffect(() => {
    if (userProfile) {
      setFormData({
        nombre: userProfile.nombre || '',
        apellido: userProfile.apellido || '',
        telefono: userProfile.telefono || '',
        address: userProfile.address || '',
        city: userProfile.city || '',
        country: userProfile.country || '',
        maritalStatus: userProfile.maritalStatus || 'soltero',
        numberOfChildren: userProfile.numberOfChildren || 0,
      });
    }
  }, [userProfile]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const profileRef = doc(db, 'profiles', user.uid);
      await updateDoc(profileRef, {
        ...formData,
        numberOfChildren: Number(formData.numberOfChildren) || 0,
      });
      // El perfil se actualizará automáticamente gracias al listener en AuthContext
      toast({ title: "Perfil Actualizado", description: "Tu información ha sido guardada exitosamente." });
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({ variant: 'destructive', title: "Error", description: "No se pudo guardar la información." });
    }
    setIsSaving(false);
  };

  if (authLoading) {
    return <p>Cargando perfil...</p>;
  }

  if (!user || !userProfile) {
    return <p>No se pudo cargar la información del usuario.</p>;
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Mi Perfil de Vendedor</h1>
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)}>
            <Pencil className="mr-2 h-4 w-4" /> Editar Perfil
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsEditing(false)} disabled={isSaving}>Cancelar</Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Guardar Cambios
            </Button>
          </div>
        )}
      </div>

      <Card>
        <CardHeader className="text-center">
            <UserIcon className="mx-auto h-16 w-16 mb-4 p-3 rounded-full bg-primary/10 text-primary" />
            <CardTitle>{userProfile.nombre} {userProfile.apellido}</CardTitle>
            <CardDescription>{user.email}</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
          {/* Columna Izquierda */}
          <div className="space-y-4">
            <FormField label="Nombre" id="nombre" value={formData.nombre} isEditing={isEditing} onChange={handleInputChange} />
            <FormField label="Apellido" id="apellido" value={formData.apellido} isEditing={isEditing} onChange={handleInputChange} />
            <FormField label="Teléfono" id="telefono" value={formData.telefono} isEditing={isEditing} onChange={handleInputChange} />
             <div className="space-y-2">
                <Label htmlFor="maritalStatus">Estado Civil</Label>
                {isEditing ? (
                    <Select name="maritalStatus" value={formData.maritalStatus} onValueChange={(value) => handleSelectChange('maritalStatus', value)}>
                        <SelectTrigger><SelectValue placeholder="Selecciona una opción" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="soltero">Soltero/a</SelectItem>
                            <SelectItem value="casado">Casado/a</SelectItem>
                            <SelectItem value="divorciado">Divorciado/a</SelectItem>
                            <SelectItem value="viudo">Viudo/a</SelectItem>
                        </SelectContent>
                    </Select>
                ) : (
                    <p className="text-lg font-semibold capitalize">{formData.maritalStatus || 'No especificado'}</p>
                )}
            </div>
             <div className="space-y-2">
                <Label htmlFor="numberOfChildren">Número de Hijos</Label>
                {isEditing ? (
                    <Input type="number" id="numberOfChildren" name="numberOfChildren" value={formData.numberOfChildren} onChange={handleInputChange} min="0" />
                ) : (
                    <p className="text-lg font-semibold">{formData.numberOfChildren}</p>
                )}
            </div>
          </div>

          {/* Columna Derecha */}
          <div className="space-y-4">
            <FormField label="Dirección" id="address" value={formData.address} isEditing={isEditing} onChange={handleInputChange} />
            <FormField label="Ciudad" id="city" value={formData.city} isEditing={isEditing} onChange={handleInputChange} />
            <FormField label="País" id="country" value={formData.country} isEditing={isEditing} onChange={handleInputChange} />
             <div className="space-y-2 border-t pt-4 mt-4">
                <Label>Rol de Usuario</Label>
                <p className="text-lg font-semibold capitalize">{userProfile.role}</p>
            </div>
            <div className="space-y-2">
                <Label>ID de Usuario</Label>
                <p className="font-mono text-xs text-muted-foreground">{user.uid}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Componente auxiliar para no repetir código
function FormField({ label, id, value, isEditing, onChange }: { label: string, id: string, value?: string, isEditing: boolean, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {isEditing ? (
        <Input id={id} name={id} value={value || ''} onChange={onChange} />
      ) : (
        <p className="text-lg font-semibold">{value || 'No especificado'}</p>
      )}
    </div>
  );
}
```
---
### `src/app/dashboard/vendor-overview/page.tsx`
```typescript
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { BarChart, DollarSign, GitCommit, Leaf, Sprout, Sun, Tractor, CalendarClock, Target, PlusCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";

const mockGardenStats = {
  totalHarvest: 125.50,
  plantsInGarden: 12,
  openFlowers: 3,
};

const mockPlants = [
  { name: "Pedro Pérez", stage: "Semilla", plantingDate: "2024-08-15" },
  { name: "Ana García", stage: "Brote", plantingDate: "2024-08-10" },
  { name: "Luis Martínez", stage: "Flor Abierta", plantingDate: "2024-07-22" },
  { name: "María Rodríguez", stage: "Semilla", plantingDate: "2024-08-18" },
];

const initialDailyTasks = [
    { id: 1, time: "09:00 AM", description: "Revisar correos y planificar el día.", completed: true, points: 5 },
    { id: 2, time: "10:00 AM", description: "Publicar contenido en 3 redes sociales.", completed: false, points: 10 },
    { id: 3, time: "11:00 AM", description: "Contactar a 5 nuevos prospectos.", completed: false, points: 15 },
    { id: 4, time: "12:00 PM", description: "Seguimiento a 3 clientes existentes.", completed: false, points: 10 },
    { id: 5, time: "02:00 PM", description: "Agendar 1 cita de valoración.", completed: false, points: 20 },
    { id: 6, time: "03:00 PM", description: "Actualizar CRM con la información de hoy.", completed: false, points: 10 },
];

const getStageBadge = (stage: string) => {
    switch (stage) {
        case 'Semilla': return <Badge variant="secondary"><Leaf className="h-3 w-3 mr-1"/>{stage}</Badge>;
        case 'Brote': return <Badge variant="default" className="bg-green-100 text-green-800"><Sprout className="h-3 w-3 mr-1"/>{stage}</Badge>;
        case 'Flor Abierta': return <Badge variant="default" className="bg-pink-100 text-pink-800"><Sun className="h-3 w-3 mr-1"/>{stage}</Badge>;
        default: return <Badge>{stage}</Badge>;
    }
}

// --- Componente de Agenda Diaria ---
const DailyAgenda = () => {
    const [tasks, setTasks] = useState(initialDailyTasks);
    const handleTaskToggle = (taskId: number) => {
        setTasks(currentTasks => currentTasks.map(task => task.id === taskId ? { ...task, completed: !task.completed } : task));
    };
    const completedTasks = tasks.filter(task => task.completed).length;
    const totalTasks = tasks.length;
    const progressPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    const totalPoints = tasks.reduce((sum, task) => task.completed ? sum + task.points : sum, 0);

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3"><CalendarClock className="h-6 w-6 text-primary" /><CardTitle className="text-2xl">Plan de Hoy</CardTitle></div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-amber-600"><Target className="h-5 w-5" /><span>{totalPoints} Puntos de Cumplimiento</span></div>
                </div>
                <CardDescription>Completa tus tareas diarias para alcanzar tus metas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <div className="flex justify-between items-center mb-2"><span className="text-sm text-muted-foreground">Progreso Diario</span><span className="text-sm font-bold">{completedTasks} / {totalTasks} Tareas</span></div>
                    <Progress value={progressPercentage} className="w-full" />
                </div>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                    {tasks.map(task => (
                        <div key={task.id} className="flex items-center p-3 rounded-lg bg-secondary/50">
                            <Checkbox id={`task-${task.id}`} checked={task.completed} onCheckedChange={() => handleTaskToggle(task.id)} className="mr-4" />
                            <div className="flex-1">
                                <label htmlFor={`task-${task.id}`} className={`font-medium ${task.completed ? 'text-muted-foreground line-through' : 'text-foreground'}`}>{task.description}</label>
                                <p className={`text-xs ${task.completed ? 'text-muted-foreground/80' : 'text-muted-foreground'}`}>{task.time}</p>
                            </div>
                            <span className={`font-bold text-sm ${task.completed ? 'text-green-500' : 'text-amber-500'}`}>+{task.points} pts</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

// --- Componente principal del Panel de Vendedor ---
export default function VendorGardenPage() {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const userName = userProfile?.nombre || 'Vendedor';

  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '' });

  const handlePlantSeed = () => {
    if (!userProfile) {
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo identificar al vendedor.' });
      return;
    }
    if (!newClient.name || !newClient.email) {
      toast({ variant: 'destructive', title: 'Campos requeridos', description: 'Por favor, introduce al menos el nombre y el correo.' });
      return;
    }

    console.log("Registrando nuevo cliente:", { ...newClient, referrerId: userProfile.uid });
    // Lógica para crear el usuario en Firebase (Auth y Firestore) iría aquí.
    
    toast({ title: "¡Semilla Plantada!", description: `${newClient.name} ha sido añadido a tu jardín.` });
    setNewClient({ name: '', email: '', phone: '' }); // Reset form
  };

  return (
    <div className="space-y-8">
      {/* ... Cabecera y Agenda ... */}
       <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center gap-4"><Tractor className="h-10 w-10 text-primary" />
            <div><h1 className="text-3xl font-bold">Tu Jardín de Clientes</h1><p className="text-muted-foreground">¡Bienvenido, {userName}! Cuida tus plantas, hazlas florecer y cosecha tus recompensas.</p></div>
        </div>
      </div>
      <DailyAgenda />

      {/* Estado del Jardín */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Estado de tu Jardín</h2>
        <div className="grid gap-6 md:grid-cols-3">
           <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Cosecha Total</CardTitle><DollarSign className="h-5 w-5 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">${mockGardenStats.totalHarvest.toFixed(2)}</div><p className="text-xs text-muted-foreground">Comisiones generadas.</p></CardContent></Card>
           <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Plantas en tu Jardín</CardTitle><GitCommit className="h-5 w-5 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{mockGardenStats.plantsInGarden}</div><p className="text-xs text-muted-foreground">Clientes que has referido.</p></CardContent></Card>
           <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Flores Abiertas</CardTitle><BarChart className="h-5 w-5 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{mockGardenStats.openFlowers}</div><p className="text-xs text-muted-foreground">Acuerdos cerrados.</p></CardContent></Card>
        </div>
      </div>

      {/* Acciones de Cuidado con Modal */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Acciones de Cuidado</h2>
        <Card>
            <CardContent className="pt-6">
                <h3 className="font-semibold mb-2">Acción Principal</h3>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="lg"><PlusCircle className="mr-2 h-5 w-5" />Plantar una Nueva Semilla (Registrar Cliente)</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Plantar una Nueva Semilla</AlertDialogTitle>
                      <AlertDialogDescription>Introduce los datos del nuevo cliente. Quedará registrado en tu jardín y podrás empezar a cultivar la relación.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2"><Label htmlFor="client-name">Nombre y Apellido</Label><Input id="client-name" placeholder="Ej: Carolina Lagos" value={newClient.name} onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}/></div>
                      <div className="space-y-2"><Label htmlFor="client-email">Correo Electrónico</Label><Input id="client-email" type="email" placeholder="Ej: carolina.lagos@email.com" value={newClient.email} onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}/></div>
                      <div className="space-y-2"><Label htmlFor="client-phone">Teléfono (Opcional)</Label><Input id="client-phone" placeholder="Ej: +56 9 1234 5678" value={newClient.phone} onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}/></div>
                    </div>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={handlePlantSeed}>Plantar Semilla</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
            </CardContent>
        </Card>
      </div>

      {/* Resumen de tus Plantas */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Resumen de tus Plantas</h2>
        <Card>
            <Table><TableHeader><TableRow><TableHead>Planta (Cliente)</TableHead><TableHead>Etapa de Crecimiento</TableHead><TableHead>Fecha de Plantación</TableHead><TableHead className="text-right">Acciones</TableHead></TableRow></TableHeader>
                <TableBody>
                    {mockPlants.map((plant, index) => (
                        <TableRow key={index}>
                            <TableCell className="font-medium">{plant.name}</TableCell>
                            <TableCell>{getStageBadge(plant.stage)}</TableCell>
                            <TableCell>{plant.plantingDate}</TableCell>
                            <TableCell className="text-right"><Button variant="ghost" size="sm">Agendar Cita</Button></TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Card>
      </div>
    </div>
  );
}
```
---
### `src/app/globals.css`
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;

    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
 
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
 
    /* CREDISALUD - VERDE ESMERALDA */
    --primary: 158 82% 38%;
    --primary-foreground: 0 0% 98%;
 
    /* CREDISALUD - GRIS NEUTRO */
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
 
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
 
    /* CREDISALUD - VERDE CLARO PARA ACENTOS */
    --accent: 155 78% 92%;
    --accent-foreground: 158 82% 28%;
 
    /* CREDISALUD - ROJO PARA DESTRUCCIÓN */
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;

    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 158 82% 38%;
 
    --radius: 0.75rem;
  }
 
  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
 
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
 
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
 
    /* CREDISALUD - VERDE ESMERALDA */
    --primary: 158 82% 38%;
    --primary-foreground: 0 0% 98%;
 
    /* CREDISALUD - GRIS OSCURO */
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
 
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
 
    /* CREDISALUD - VERDE OSCURO PARA ACENTOS */
    --accent: 158 82% 18%;
    --accent-foreground: 0 0% 98%;
 
    /* CREDISALUD - ROJO PARA DESTRUCCIÓN */
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 0% 98%;
 
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 158 82% 38%;
  }
}
 
@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```
---
### `src/app/layout.tsx`
```typescript
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "@/components/ui/toaster"; // Importar Toaster

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "CrediSalud 2.0",
  description: "Plataforma inteligente de salud",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head />
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased",
          inter.variable
        )}
      >
        <AuthProvider>{children}</AuthProvider>
        <Toaster /> {/* Añadir Toaster aquí */}
      </body>
    </html>
  );
}
```
---
### `src/app/login/page.tsx`
```typescript
'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext'; // Importamos el hook refactorizado
import Image from 'next/image';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const { googleSignIn, magicLinkSignIn } = useAuth(); // Usamos las nuevas funciones del contexto

  const handleGoogleSignIn = async () => {
    // La lógica compleja ahora vive en el contexto y servicios
    await googleSignIn(); 
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    // La lógica compleja ahora vive en el contexto y servicios
    await magicLinkSignIn(email);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="w-full max-w-md p-8 space-y-8 bg-white rounded-2xl shadow-xl"
      >
        <div className="text-center">
            <Link href="/" className="inline-block mb-4">
                <Image src="/logo.png" alt="CrediSalud Logo" width={150} height={40} />
            </Link>
            <h2 className="text-2xl font-bold text-slate-800">Bienvenido de vuelta</h2>
            <p className="text-slate-600">Elige tu método de ingreso preferido.</p>
        </div>

        {/* Google Sign-In */}
        <Button 
          variant="outline" 
          className="w-full text-lg py-6 flex items-center justify-center gap-3 border-2 hover:bg-slate-100 transition-all"
          onClick={handleGoogleSignIn}
        >
          <Image src="/google-logo.svg" alt="Google Logo" width={24} height={24} />
          <span className="font-semibold">Continuar con Google</span>
        </Button>

        <div className="relative">
            <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-500">O continúa con tu email</span>
            </div>
        </div>

        {/* Email Magic Link Sign-In */}
        <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input 
                    id="email"
                    type="email"
                    placeholder="tu.correo@ejemplo.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-12 text-base"
                />
            </div>
            <Button type="submit" className="w-full text-lg py-6 bg-emerald-500 hover:bg-emerald-600">
                Enviar Link Mágico
            </Button>
        </form>
      </motion.div>
    </div>
  );
}
```
---
### `src/app/page.tsx`
```typescript
'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';

export default function LandingPage() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-center p-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="flex flex-col items-center"
      >
        <Image src="/logo.png" alt="CrediSalud Logo" width={200} height={50} />
        
        <h1 className="mt-8 text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight">
          Activa tu <span className="text-emerald-500">financiamiento médico</span> hoy.
        </h1>
        
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Accede a los mejores especialistas y paga a tu ritmo. Tu bienestar no tiene por qué esperar.
        </p>
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="mt-10"
      >
        <Button asChild size="lg" className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 rounded-full px-8 py-6">
          <Link href="/login">
            Registrarme y Obtener Crédito
          </Link>
        </Button>
      </motion.div>
    </main>
  );
}
```
---
### `src/app/signup/page.tsx`
```typescript
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { SignUpForm } from '@/features/auth/components/signup-form'; // Importamos nuestro nuevo componente

export default function SignUpPage() {
  const { user } = useAuth();
  const router = useRouter();

  // Si el usuario ya está logueado, lo redirigimos fuera de la página de registro.
  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
      <SignUpForm />
    </div>
  );
}
```
---
### `src/components/ui/alert-dialog.tsx`
```typescript
'use client';

import * as React from 'react';
import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog';

import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

const AlertDialog = AlertDialogPrimitive.Root;

const AlertDialogTrigger = AlertDialogPrimitive.Trigger;

const AlertDialogPortal = AlertDialogPrimitive.Portal;

const AlertDialogOverlay = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Overlay
    className={cn(
      'fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      className
    )}
    {...props}
    ref={ref}
  />
));
AlertDialogOverlay.displayName = AlertDialogPrimitive.Overlay.displayName;

const AlertDialogContent = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Content>
>(({ className, ...props }, ref) => (
  <AlertDialogPortal>
    <AlertDialogOverlay />
    <AlertDialogPrimitive.Content
      ref={ref}
      className={cn(
        'fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg',
        className
      )}
      {...props}
    />
  </AlertDialogPortal>
));
AlertDialogContent.displayName = AlertDialogPrimitive.Content.displayName;

const AlertDialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex flex-col space-y-2 text-center sm:text-left', className)} {...props} />
);
AlertDialogHeader.displayName = 'AlertDialogHeader';

const AlertDialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', className)} {...props} />
);
AlertDialogFooter.displayName = 'AlertDialogFooter';

const AlertDialogTitle = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Title ref={ref} className={cn('text-lg font-semibold', className)} {...props} />
));
AlertDialogTitle.displayName = AlertDialogPrimitive.Title.displayName;

const AlertDialogDescription = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Description ref={ref} className={cn('text-sm text-muted-foreground', className)} {...props} />
));
AlertDialogDescription.displayName = AlertDialogPrimitive.Description.displayName;

const AlertDialogAction = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Action>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Action>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Action ref={ref} className={cn(buttonVariants(), className)} {...props} />
));
AlertDialogAction.displayName = AlertDialogPrimitive.Action.displayName;

const AlertDialogCancel = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Cancel>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Cancel>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Cancel
    ref={ref}
    className={cn(buttonVariants({ variant: 'outline' }), 'mt-2 sm:mt-0', className)}
    {...props}
  />
));
AlertDialogCancel.displayName = AlertDialogPrimitive.Cancel.displayName;

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};
```
---
### `src/components/ui/avatar.tsx`
```typescript
'use client';

import * as React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';

import { cn } from '@/lib/utils';

const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn(
      'relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full',
      className
    )}
    {...props}
  />
));
Avatar.displayName = AvatarPrimitive.Root.displayName;

const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    className={cn('aspect-square h-full w-full', className)}
    {...props}
  />
));
AvatarImage.displayName = AvatarPrimitive.Image.displayName;

const AvatarFallback = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(
      'flex h-full w-full items-center justify-center rounded-full bg-muted',
      className
    )}
    {...props}
  />
));
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;

export { Avatar, AvatarImage, AvatarFallback };
```
---
### `src/components/ui/badge.tsx`
```typescript
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
```
---
### `src/components/ui/button.tsx`
```typescript
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
```
---
### `src/components/ui/calendar.tsx`
```typescript
"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center",
        caption_label: "text-sm font-medium", // Estilo para el label principal si no hay dropdowns
        caption_dropdowns: "flex justify-center gap-1", // Ajustado para dropdowns
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
        ),
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell:
          "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
        row: "flex w-full mt-2",
        cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 p-0 font-normal aria-selected:opacity-100"
        ),
        day_selected:
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
        day_today: "bg-accent text-accent-foreground",
        day_outside: "text-muted-foreground opacity-50",
        day_disabled: "text-muted-foreground opacity-50",
        day_range_middle:
          "aria-selected:bg-accent aria-selected:text-accent-foreground",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ ...props }) => <ChevronLeft className="h-4 w-4" />,
        IconRight: ({ ...props }) => <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
```
---
### `src/components/ui/card.tsx`
```typescript
import * as React from "react"

import { cn } from "@/lib/utils"

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-lg border bg-card text-card-foreground shadow-sm",
      className
    )}
    {...props}
  />
))
Card.displayName = "Card"

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
))
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-2xl font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  />
))
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
))
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
```
---
### `src/components/ui/checkbox.tsx`
```typescript
"use client"

import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator
      className={cn("flex items-center justify-center text-current")}
    >
      <Check className="h-4 w-4" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox }
```
---
### `src/components/ui/dialog.tsx`
```typescript
"use client"

import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

const Dialog = DialogPrimitive.Root

const DialogTrigger = DialogPrimitive.Trigger

const DialogPortal = DialogPrimitive.Portal

const DialogClose = DialogPrimitive.Close

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    )}
    {...props}
  />
))
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
        className
      )}
      {...props}
    >
      {children}
      <DialogPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
        <X className="h-4 w-4" />
        <span className="sr-only">Close</span>
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPortal>
))
DialogContent.displayName = DialogPrimitive.Content.displayName

const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col space-y-1.5 text-center sm:text-left",
      className
    )}
    {...props}
  />
)
DialogHeader.displayName = "DialogHeader"

const DialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
      className
    )}
    {...props}
  />
)
DialogFooter.displayName = "DialogFooter"

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      "text-lg font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  />
))
DialogTitle.displayName = DialogPrimitive.Title.displayName

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
))
DialogDescription.displayName = DialogPrimitive.Description.displayName

export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogPortal,
  DialogClose,
}
```
---
### `src/components/ui/dropdown-menu.tsx`
```typescript
"use client"

import * as React from "react"
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu"
import { Check, ChevronRight, Circle } from "lucide-react"

import { cn } from "@/lib/utils"

const DropdownMenu = DropdownMenuPrimitive.Root

const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger

const DropdownMenuGroup = DropdownMenuPrimitive.Group

const DropdownMenuPortal = DropdownMenuPrimitive.Portal

const DropdownMenuSub = DropdownMenuPrimitive.Sub

const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup

const DropdownMenuSubTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
    inset?: boolean
  }
>(({ className, inset, children, ...props }, ref) => (
  <DropdownMenuPrimitive.SubTrigger
    ref={ref}
    className={cn(
      "flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent data-[state=open]:bg-accent",
      inset && "pl-8",
      className
    )}
    {...props}
  >
    {children}
    <ChevronRight className="ml-auto h-4 w-4" />
  </DropdownMenuPrimitive.SubTrigger>
))
DropdownMenuSubTrigger.displayName =
  DropdownMenuPrimitive.SubTrigger.displayName

const DropdownMenuSubContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.SubContent
    ref={ref}
    className={cn(
      "z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      className
    )}
    {...props}
  />
))
DropdownMenuSubContent.displayName =
  DropdownMenuPrimitive.SubContent.displayName

const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        "z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
        className
      )}
      {...props}
    />
  </DropdownMenuPrimitive.Portal>
))
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName

const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
    inset?: boolean
  }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      inset && "pl-8",
      className
    )}
    {...props}
  />
))
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName

const DropdownMenuCheckboxItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(({ className, children, checked, ...props }, ref) => (
  <DropdownMenuPrimitive.CheckboxItem
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    )}
    checked={checked}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <Check className="h-4 w-4" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.CheckboxItem>
))
DropdownMenuCheckboxItem.displayName =
  DropdownMenuPrimitive.CheckboxItem.displayName

const DropdownMenuRadioItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(({ className, children, ...props }, ref) => (
  <DropdownMenuPrimitive.RadioItem
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    )}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <Circle className="h-2 w-2 fill-current" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.RadioItem>
))
DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName

const DropdownMenuLabel = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> & {
    inset?: boolean
  }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    className={cn(
      "px-2 py-1.5 text-sm font-semibold",
      inset && "pl-8",
      className
    )}
    {...props}
  />
))
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName

const DropdownMenuSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator
    ref={ref}
    className={cn("-mx-1 my-1 h-px bg-muted", className)}
    {...props}
  />
))
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName

const DropdownMenuShortcut = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      className={cn("ml-auto text-xs tracking-widest opacity-60", className)}
      {...props}
    />
  )
}
DropdownMenuShortcut.displayName = "DropdownMenuShortcut"

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
}
```
---
### `src/components/ui/input.tsx`
```typescript
import * as React from "react"

import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
```
---
### `src/components/ui/label.tsx`
```typescript
"use client"

import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const labelVariants = cva(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
)

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> &
    VariantProps<typeof labelVariants>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(labelVariants(), className)}
    {...props}
  />
))
Label.displayName = LabelPrimitive.Root.displayName

export { Label }
```
---
### `src/components/ui/progress.tsx`
```typescript
"use client"

import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"

import { cn } from "@/lib/utils"

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>
>(({ className, value, ...props }, ref) => (
  <ProgressPrimitive.Root
    ref={ref}
    className={cn(
      "relative h-4 w-full overflow-hidden rounded-full bg-secondary",
      className
    )}
    {...props}
  >
    <ProgressPrimitive.Indicator
      className="h-full w-full flex-1 bg-primary transition-all"
      style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
    />
  </ProgressPrimitive.Root>
))
Progress.displayName = ProgressPrimitive.Root.displayName

export { Progress }
```
---
### `src/components/ui/select.tsx`
```typescript
'use client';

import * as React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';

import { cn } from '@/lib/utils';

const Select = SelectPrimitive.Root;

const SelectGroup = SelectPrimitive.Group;

const SelectValue = SelectPrimitive.Value;

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    className={cn(
      'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1',
      className
    )}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      <ChevronDown className="h-4 w-4 opacity-50" />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
));
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

const SelectScrollUpButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollUpButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollUpButton
    ref={ref}
    className={cn('flex cursor-default items-center justify-center py-1', className)}
    {...props}
  >
    <ChevronUp className="h-4 w-4" />
  </SelectPrimitive.ScrollUpButton>
));
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName

const SelectScrollDownButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollDownButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollDownButton
    ref={ref}
    className={cn('flex cursor-default items-center justify-center py-1', className)}
    {...props}
  >
    <ChevronDown className="h-4 w-4" />
  </SelectPrimitive.ScrollDownButton>
));
SelectScrollDownButton.displayName =
  SelectPrimitive.ScrollDownButton.displayName

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = 'popper', ...props }, ref) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      ref={ref}
      className={cn(
        'relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
        position === 'popper' &&
          'data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1',
        className
      )}
      position={position}
      {...props}
    >
      <SelectScrollUpButton />
      <SelectPrimitive.Viewport
        className={cn(
          'p-1',
          position === 'popper' &&
            'h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]'
        )}
      >
        {children}
      </SelectPrimitive.Viewport>
      <SelectScrollDownButton />
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
));
SelectContent.displayName = SelectPrimitive.Content.displayName;

const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn('py-1.5 pl-8 pr-2 text-sm font-semibold', className)}
    {...props}
  />
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      'relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      className
    )}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <SelectPrimitive.ItemIndicator>
        <Check className="h-4 w-4" />
      </SelectPrimitive.ItemIndicator>
    </span>

    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
));
SelectItem.displayName = SelectPrimitive.Item.displayName;

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn('-mx-1 my-1 h-px bg-muted', className)}
    {...props}
  />
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
};
```
---
### `src/components/ui/sheet.tsx`
```typescript
'use client';

import * as React from 'react';
import * as SheetPrimitive from '@radix-ui/react-dialog';
import { cva, type VariantProps } from 'class-variance-authority';
import { X } from 'lucide-react';

import { cn } from '@/lib/utils';

const Sheet = SheetPrimitive.Root;

const SheetTrigger = SheetPrimitive.Trigger;

const SheetClose = SheetPrimitive.Close;

const SheetPortal = SheetPrimitive.Portal;

const SheetOverlay = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Overlay
    className={cn(
      'fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      className
    )}
    {...props}
    ref={ref}
  />
));
SheetOverlay.displayName = SheetPrimitive.Overlay.displayName;

const sheetVariants = cva(
  'fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-300 data-[state=open]:duration-500',
  {
    variants: {
      side: {
        top: 'inset-x-0 top-0 border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top',
        bottom:
          'inset-x-0 bottom-0 border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom',
        left: 'inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm',
        right:
          'inset-y-0 right-0 h-full w-3/4  border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm',
      },
    },
    defaultVariants: {
      side: 'right',
    },
  }
);

interface SheetContentProps
  extends React.ComponentPropsWithoutRef<typeof SheetPrimitive.Content>,
    VariantProps<typeof sheetVariants> {}

const SheetContent = React.forwardRef<React.ElementRef<typeof SheetPrimitive.Content>, SheetContentProps>(
  ({ side = 'right', className, children, ...props }, ref) => (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content ref={ref} className={cn(sheetVariants({ side }), className)} {...props}>
        {children}
        <SheetPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary">
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPortal>
  )
);
SheetContent.displayName = SheetPrimitive.Content.displayName;

const SheetHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex flex-col space-y-2 text-center sm:text-left', className)} {...props} />
);
SheetHeader.displayName = 'SheetHeader';

const SheetFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', className)} {...props} />
);
SheetFooter.displayName = 'SheetFooter';

const SheetTitle = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Title>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Title ref={ref} className={cn('text-lg font-semibold text-foreground', className)} {...props} />
));
SheetTitle.displayName = SheetPrimitive.Title.displayName;

const SheetDescription = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Description>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Description ref={ref} className={cn('text-sm text-muted-foreground', className)} {...props} />
));
SheetDescription.displayName = SheetPrimitive.Description.displayName;

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
```
---
### `src/components/ui/skeleton.tsx`
```typescript
import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
```
---
### `src/components/ui/switch.tsx`
```typescript
"use client"

import * as React from "react"
import * as SwitchPrimitives from "@radix-ui/react-switch"

import { cn } from "@/lib/utils"

const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitives.Root
    className={cn(
      "peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input",
      className
    )}
    {...props}
    ref={ref}
  >
    <SwitchPrimitives.Thumb
      className={cn(
        "pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0",
        className
      )}
    />
  </SwitchPrimitives.Root>
))
Switch.displayName = SwitchPrimitives.Root.displayName

export { Switch }
```
---
### `src/components/ui/table.tsx`
```typescript
import * as React from "react"

import { cn } from "@/lib/utils"

const Table = React.forwardRef<
  HTMLTableElement,
  React.HTMLAttributes<HTMLTableElement>
>(({ className, ...props }, ref) => (
  <div className="relative w-full overflow-auto">
    <table
      ref={ref}
      className={cn("w-full caption-bottom text-sm", className)}
      {...props}
    />
  </div>
))
Table.displayName = "Table"

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead ref={ref} className={cn("[&_tr]:border-b", className)} {...props} />
))
TableHeader.displayName = "TableHeader"

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn("[&_tr:last-child]:border-0", className)}
    {...props}
  />
))
TableBody.displayName = "TableBody"

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn(
      "border-t bg-muted/50 font-medium [&>tr]:last:border-b-0",
      className
    )}
    {...props}
  />
))
TableFooter.displayName = "TableFooter"

const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
      "border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
      className
    )}
    {...props}
  />
))
TableRow.displayName = "TableRow"

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      "h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0",
      className
    )}
    {...props}
  />
))
TableHead.displayName = "TableHead"

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn("p-4 align-middle [&:has([role=checkbox])]:pr-0", className)}
    {...props}
  />
))
TableCell.displayName = "TableCell"

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={cn("mt-4 text-sm text-muted-foreground", className)}
    {...props}
  />
))
TableCaption.displayName = "TableCaption"

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
```
---
### `src/components/ui/tabs.tsx`
```typescript
'use client';

import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';

import { cn } from '@/lib/utils';

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      'inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground',
      className
    )}
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      'inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm',
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      'mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
      className
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
```
---
### `src/components/ui/toast.tsx`
```typescript
import * as React from "react"
import * as ToastPrimitives from "@radix-ui/react-toast"
import { cva, type VariantProps } from "class-variance-authority"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

const ToastProvider = ToastPrimitives.Provider

const ToastViewport = React.forwardRef< 
  React.ElementRef<typeof ToastPrimitives.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Viewport
    ref={ref}
    className={cn(
      "fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]",
      className
    )}
    {...props}
  />
))
ToastViewport.displayName = ToastPrimitives.Viewport.displayName

const toastVariants = cva(
  "group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full",
  {
    variants: {
      variant: {
        default: "border bg-background text-foreground",
        destructive: 
          "destructive group border-destructive bg-destructive text-destructive-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const Toast = React.forwardRef< 
  React.ElementRef<typeof ToastPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> & 
    VariantProps<typeof toastVariants>
>(({ className, variant, ...props }, ref) => {
  return (
    <ToastPrimitives.Root
      ref={ref}
      className={cn(toastVariants({ variant }), className)}
      {...props}
    />
  )
})
Toast.displayName = ToastPrimitives.Root.displayName

const ToastAction = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Action>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Action
    ref={ref}
    className={cn(
      "inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group-[.destructive]:border-muted/40 group-[.destructive]:hover:border-destructive/30 group-[.destructive]:hover:bg-destructive group-[.destructive]:hover:text-destructive-foreground group-[.destructive]:focus:ring-destructive",
      className
    )}
    {...props}
  />
))
ToastAction.displayName = ToastPrimitives.Action.displayName

const ToastClose = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Close
    ref={ref}
    className={cn(
      "absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100 group-[.destructive]:text-red-300 group-[.destructive]:hover:text-red-50 group-[.destructive]:focus:ring-red-400 group-[.destructive]:focus:ring-offset-red-600",
      className
    )}
    toast-close=""
    {...props}
  >
    <X className="h-4 w-4" />
  </ToastPrimitives.Close>
))
ToastClose.displayName = ToastPrimitives.Close.displayName

const ToastTitle = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Title
    ref={ref}
    className={cn("text-sm font-semibold", className)}
    {...props}
  />
))
ToastTitle.displayName = ToastPrimitives.Title.displayName

const ToastDescription = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Description
    ref={ref}
    className={cn("text-sm opacity-90", className)}
    {...props}
  />
))
ToastDescription.displayName = ToastPrimitives.Description.displayName

type ToastProps = React.ComponentPropsWithoutRef<typeof Toast>

type ToastActionElement = React.ReactElement<typeof ToastAction>

export {
  type ToastProps,
  type ToastActionElement,
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastAction,
  ToastClose,
}
```
---
### `src/components/ui/toaster.tsx`
```typescript
'use client'

import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"
import { useToast } from "@/components/ui/use-toast"

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props}>
            <div className="grid gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && (
                <ToastDescription>{description}</ToastDescription>
              )}
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}
```
---
### `src/components/ui/use-toast.ts`
```typescript
"use client"

import * as React from "react"
import { type VariantProps } from "class-variance-authority"

import { type ToastProps, ToastProvider, Toast, ToastTitle, ToastDescription, ToastClose, ToastAction } from "@/components/ui/toast"

const TOAST_LIMIT = 1
const TOAST_REMOVE_DELAY = 1000 * 60 * 60

type ToasterToast = ToastProps & {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactElement<typeof ToastAction>
}

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST",
} as const

let count = 0

function genId() {
  count = (count + 1) % Number.MAX_VALUE
  return count.toString()
}

type ActionType = typeof actionTypes

type Action =
  | {
      type: ActionType["ADD_TOAST"]
      toast: ToasterToast
    }
  | {
      type: ActionType["UPDATE_TOAST"]
      toast: Partial<ToasterToast>
    }
  | {
      type: ActionType["DISMISS_TOAST"]
      toastId?: ToasterToast["id"]
    }
  | {
      type: ActionType["REMOVE_TOAST"]
      toastId?: ToasterToast["id"]
    }

interface State {
  toasts: ToasterToast[]
}

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>()

const addToRemoveQueue = (toastId: string) => {
  if (toastTimeouts.has(toastId)) {
    return
  }

  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId)
    dispatch({
      type: "REMOVE_TOAST",
      toastId: toastId,
    })
  }, TOAST_REMOVE_DELAY)

  toastTimeouts.set(toastId, timeout)
}

export const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      }

    case "UPDATE_TOAST":
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t
        ),
      }

    case "DISMISS_TOAST": {
      const { toastId } = action

      // Side-effect to remove the toast after a timeout
      if (toastId) {
        addToRemoveQueue(toastId)
      } else {
        state.toasts.forEach((toast) => {
          addToRemoveQueue(toast.id)
        })
      }

      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === toastId || toastId === undefined
            ? {
                ...t,
                open: false,
              }
            : t
        ),
      }
    }
    case "REMOVE_TOAST":
      if (action.toastId === undefined) {
        return {
          ...state,
          toasts: [],
        }
      }
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      }
  }
}

const listeners: Array<(state: State) => void> = []

let memoryState: State = { toasts: [] }

function dispatch(action: Action) {
  memoryState = reducer(memoryState, action)
  listeners.forEach((listener) => {
    listener(memoryState)
  })
}

interface Toast extends Omit<ToasterToast, "id"> {}

function toast(props: Toast) {
  const id = genId()

  const update = (props: ToasterToast) =>
    dispatch({
      type: "UPDATE_TOAST",
      toast: { ...props, id },
    })
  const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id })

  dispatch({
    type: "ADD_TOAST",
    toast: {
      ...props,
      id,
      open: true,
      onOpenChange: (open) => {
        if (!open) dismiss()
      },
    },
  })

  return {
    id: id,
    dismiss,
    update,
  }
}

function useToast() {
  const [state, setState] = React.useState<State>(memoryState)

  React.useEffect(() => {
    listeners.push(setState)
    return () => {
      const index = listeners.indexOf(setState)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }, [state])

  return {
    ...state,
    toast,
    dismiss: (toastId?: string) => dispatch({ type: "DISMISS_TOAST", toastId }),
  }
}

export { useToast, toast }
```
---
### `src/context/AuthContext.tsx`
```typescript
'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { useRouter } from 'next/navigation';

import * as authService from '@/features/auth/services/authService';
import * as userService from '@/features/user/services/userService';
import type { UserProfile } from '@/types';

// --- Interfaces y Tipos ---

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  realUserProfile: UserProfile | null; // Perfil real del usuario autenticado
  loading: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  impersonatedUser: UserProfile | null;
  impersonateUser: (userToImpersonate: UserProfile) => void;
  stopImpersonating: () => void;
  signUp: (email: string, pass: string, nombre: string) => Promise<any>;
  googleSignIn: () => Promise<void>;
  magicLinkSignIn: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

// --- Creación del Contexto ---

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- Componente Provider ---

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [realUserProfile, setRealUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [impersonatedUser, setImpersonatedUser] = useState<UserProfile | null>(null);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        const unsubscribeProfile = userService.getUserProfileStream(authUser.uid, (profile) => {
          setUser(authUser);
          setRealUserProfile(profile);
          setLoading(false);
        });
        return () => unsubscribeProfile();
      } else {
        setUser(null);
        setRealUserProfile(null);
        setImpersonatedUser(null);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleMagicLink = async () => {
      if (typeof window !== 'undefined' && authService.isMagicLinkSignIn()) {
        setLoading(true);
        try {
          await authService.completeMagicLinkSignIn();
          router.push('/dashboard');
        } catch (error) {
          console.error("Error al completar el inicio de sesión con Magic Link:", error);
          router.push('/login');
        }
      }
    };
    handleMagicLink();
  }, [router]);

  const signUp = async (email: string, pass: string, nombre: string) => {
    const userCredential = await authService.signUpWithEmail(email, pass, nombre);
    return userCredential;
  }

  const googleSignIn = async () => {
    try {
      const userCredential = await authService.signInWithGoogle();
      await userService.getOrCreateUserProfile(userCredential.user);
      router.push('/dashboard');
    } catch (error) {
      console.error("Error en el flujo de inicio de sesión con Google: ", error);
    }
  };

  const magicLinkSignIn = async (email: string) => {
    try {
      await authService.sendMagicLink(email);
      alert('¡Revisa tu correo! Te hemos enviado un enlace mágico para iniciar sesión.');
    } catch (error) {
      console.error("Error al enviar el Magic Link: ", error);
      alert('Hubo un error al enviar el enlace. Por favor, intenta de nuevo.');
    }
  };

  const logout = async () => {
    await authService.logout();
    setImpersonatedUser(null); 
    router.push('/login');
  };
  
  const impersonateUser = (userToImpersonate: UserProfile) => {
    if (isAdmin || isSuperAdmin) {
      setImpersonatedUser(userToImpersonate);
      router.push('/dashboard/patient-panel');
    }
  };

  const stopImpersonating = () => {
    setImpersonatedUser(null);
    router.push('/dashboard/admin/user-management');
  };

  const userProfile = impersonatedUser || realUserProfile;
  const isSuperAdmin = !!realUserProfile && realUserProfile.role === 'superadmin';
  const isAdmin = isSuperAdmin || (!!realUserProfile && realUserProfile.role === 'admin');

  const value: AuthContextType = {
    user,
    userProfile,
    realUserProfile, // Exponemos el perfil real
    loading,
    isAdmin,
    isSuperAdmin,
    impersonatedUser,
    signUp,
    googleSignIn,
    magicLinkSignIn,
    logout,
    impersonateUser,
    stopImpersonating
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// --- Hook Personalizado ---

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
};
```
---
### `src/context/DashboardContext.tsx`
```typescript
'use client';
import { createContext, useContext } from 'react';

// --- Contexto y Hooks ---
export type Role = 'patient' | 'admin' | 'vendor' | 'doctor' | 'superadmin' | 'guest' | 'assistant';

export const roleRootPaths: Record<Role, string> = {
    admin: '/dashboard/financial-dashboard',
    superadmin: '/dashboard/financial-dashboard',
    patient: '/dashboard/patient-panel',
    vendor: '/dashboard/vendor-panel',
    doctor: '/dashboard/doctor-panel',
    assistant: '/dashboard/doctor-panel', // Asistentes ven el panel del doctor
    guest: '/login', // Invitados van al login
};

interface DashboardContextType { 
    viewRole: Role; 
    setViewRole: (role: Role) => void; 
}

export const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};
```
---
### `src/features/appointments/services/appointmentService.ts`
```typescript
import { db } from '@/lib/firebase/config';
import { collection, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { syncGoogleCalendarEvent, sendAppointmentConfirmationEmail } from '@/app/dashboard/admin/user-management/actions'; // IMPORTAMOS LA NUEVA FUNCIÓN

// Importa los tipos de datos que necesitamos de otros servicios
import { type DoctorProfile } from '@/features/doctors/services/doctorService';
import { type TimeSlot } from '@/features/schedules/services/scheduleService';
import { type UserProfile } from '@/types'; 

/**
 * Define la estructura de los datos necesarios para crear una nueva cita.
 * Esto es lo que la interfaz de usuario debe recopilar y enviar a esta función.
 */
export interface NewAppointmentData {
  doctor: DoctorProfile;
  date: Date;
  slot: TimeSlot;
  specialtyId: string;
  cityId: string;
  consultationType: string;
  paymentMethod: string; 
  patient: UserProfile; // Información completa del usuario que agenda
}

/**
 * Guarda una nueva cita en la colección 'appointments' de Firestore, envía un correo de confirmación y la sincroniza con Google Calendar.
 * 
 * @param data - Un objeto que contiene toda la información de la cita recopilada.
 * @returns El ID del documento de la cita recién creada.
 * @throws Si ocurre un error al escribir en la base de datos o al enviar el correo.
 */
export async function createAppointment(data: NewAppointmentData): Promise<string> {
  const { doctor, date, slot, cityId, consultationType, paymentMethod, patient } = data;

  // Determina el estado inicial y el precio basado en el método de pago.
  let status: string;
  const price = doctor.doctorInfo.consultationPrice || 0;

  if (paymentMethod === 'referido') {
    status = 'programada';
  } else if (paymentMethod === 'efectivo') {
    status = 'clinic_payment_pending';
  } else {
    status = 'programada';
  }
  
  const patientFullName = `${patient.nombre || ''} ${patient.apellido || ''}`.trim() || patient.email?.split('@')[0] || 'Paciente Sin Nombre';

  // --- 1. PREPARAR DATOS ---
  // Construye el objeto de la cita que se guardará en Firestore.
  const newAppointmentDataForFirestore = {
    appointmentDate: Timestamp.fromDate(slot.time),
    consultationPrice: price,
    consultationType: consultationType,
    createdAt: serverTimestamp(),
    doctorName: `${doctor.nombre} ${doctor.apellido}`,
    doctorId: doctor.id,
    patientEmail: patient.email,
    patientName: patientFullName,
    patientUid: patient.uid,
    patientPhone: patient.telefono || '',
    selectedCity: cityId,
    specialty: doctor.doctorInfo.specialty,
    status: status,
    paymentConfirmationNumber: null,
    paymentImageUrl: null,
  };

  try {
    // --- 2. GUARDAR EN FIRESTORE ---
    const appointmentsCollection = collection(db, 'appointments');
    const appointmentDoc = await addDoc(appointmentsCollection, newAppointmentDataForFirestore);
    console.log('Cita creada con éxito en Firestore con el ID:', appointmentDoc.id);

    // --- 3. ENVIAR CORREO DE CONFIRMACIÓN (NUEVO) ---
    console.log('Iniciando envío de correo de confirmación...');
    const emailResult = await sendAppointmentConfirmationEmail({
        patientEmail: newAppointmentDataForFirestore.patientEmail,
        patientName: newAppointmentDataForFirestore.patientName,
        doctorName: newAppointmentDataForFirestore.doctorName,
        specialty: newAppointmentDataForFirestore.specialty,
        appointmentDate: newAppointmentDataForFirestore.appointmentDate.toDate(),
        consultationType: newAppointmentDataForFirestore.consultationType,
    });
    
    if (emailResult.success) {
        console.log(`Correo de confirmación enviado exitosamente para cita ${appointmentDoc.id}`);
    } else {
        // Lanzamos un error si el correo falla para que el usuario sepa que algo salió mal.
        throw new Error(`La cita se guardó, pero no se pudo enviar el correo: ${emailResult.error}`);
    }

    // --- 4. SINCRONIZAR CON GOOGLE CALENDAR (en segundo plano) ---
    console.log('Iniciando sincronización con Google Calendar en segundo plano...');
    const calendarEventData = {
      id: appointmentDoc.id,
      patientName: patientFullName,
      doctorName: newAppointmentDataForFirestore.doctorName,
      specialty: newAppointmentDataForFirestore.specialty,
      appointmentDate: newAppointmentDataForFirestore.appointmentDate,
    };
    syncGoogleCalendarEvent(calendarEventData).then(result => {
        if (result.success) {
            console.log(`Sincronización con Google Calendar para cita ${appointmentDoc.id} iniciada.`);
        } else {
            console.error(`Error en la sincronización con Google Calendar para cita ${appointmentDoc.id}:`, result.error);
        }
    });
    
    return appointmentDoc.id;

  } catch (error) {
    console.error("Error durante el proceso de creación de la cita:", error);
    // El error ahora puede venir de Firestore o del envío de correo.
    throw new Error(error instanceof Error ? error.message : 'No se pudo completar el proceso de agendamiento.');
  }
}
```
---
### `src/features/auth/components/signup-form.tsx`
```typescript
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export function SignUpForm() {
  const [fullName, setFullName] = useState(''); // Cambiado de 'nombre' a 'fullName'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { signUp } = useAuth();
  const router = useRouter();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (!fullName.trim()) {
      setError('Por favor, ingresa tu nombre completo.');
      return;
    }
    try {
      // La función signUp ahora se encargará de dividir el nombre
      await signUp(email, password, fullName); 
      router.push('/dashboard'); 
    } catch (err: any) {
      let errorMessage = 'Error al crear la cuenta. Inténtalo de nuevo.';
      if (err.code === 'auth/email-already-in-use') {
        errorMessage = 'Este correo electrónico ya está en uso.';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'El formato del correo electrónico no es válido.';
      }
      setError(errorMessage);
      console.error('[SignUpForm Error]', err);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl">Crear Cuenta</CardTitle>
        <CardDescription>Únete a la plataforma de bienestar CrediSalud.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSignUp}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Nombre Completo</Label> {/* Cambiado el htmlFor y el placeholder */}
            <Input
              id="fullName"
              type="text"
              placeholder="Ej: Juan Alvarez"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Correo Electrónico</Label>
            <Input
              id="email"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full">
            Crear Cuenta
          </Button>
          <p className="text-sm text-center text-muted-foreground">
            ¿Ya tienes cuenta?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Inicia Sesión
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
```
---
### `src/features/auth/services/authService.ts`
```typescript
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  isSignInWithEmailLink,
  signInWithEmailLink,
  UserCredential
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase/config';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import type { UserProfile } from '@/types';
import { getOrCreateUserProfile } from '@/features/user/services/userService';

// TODO: Mover a un archivo de utilidades más general en src/lib/utils.ts
const generateReferralCode = (nombre: string): string => {
  const nameParts = nombre.trim().split(/\s+/);
  const initials = (nameParts.length > 1
      ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`
      : nombre.substring(0, 2)
  ).toUpperCase();
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${initials}${randomPart}`;
};

// TODO: Mover a un archivo de configuración o variables de entorno
const SUPER_ADMIN_EMAIL = 'presidencialetsgo@gmail.com';

/**
 * Registra un nuevo usuario con correo/contraseña y crea su perfil en Firestore.
 */
export const signUpWithEmail = async (email: string, pass: string, fullName: string): Promise<UserCredential> => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
  const user = userCredential.user;
  
  // Dividir el nombre completo en nombre y apellido
  const nameParts = fullName.trim().split(/\s+/);
  const nombre = nameParts.shift() || '';
  const apellido = nameParts.join(' ');
  
  // Usamos el photoURL del userCredential si existe (p.ej. de un proveedor social)
  await getOrCreateUserProfile(user, { nombre, apellido });

  return userCredential;
};

/**
 * Inicia sesión con correo electrónico y contraseña.
 */
export const signInWithEmail = (email: string, pass: string): Promise<UserCredential> => {
  return signInWithEmailAndPassword(auth, email, pass);
};

/**
 * Inicia el flujo de inicio de sesión con Google.
 * Devuelve las credenciales del usuario para que el вызывающий código gestione el perfil y la redirección.
 */
export const signInWithGoogle = async (): Promise<UserCredential> => {
  const provider = new GoogleAuthProvider();
  return await signInWithPopup(auth, provider);
};

/**
 * Envía un enlace de inicio de sesión (Magic Link) al correo del usuario.
 */
export const sendMagicLink = async (email: string): Promise<void> => {
  const actionCodeSettings = {
    url: `${window.location.origin}/dashboard`, 
    handleCodeInApp: true,
  };
  await sendSignInLinkToEmail(auth, email, actionCodeSettings);
  window.localStorage.setItem('emailForSignIn', email);
};

/**
 * Comprueba si la URL actual es un enlace de inicio de sesión.
 */
export const isMagicLinkSignIn = (): boolean => {
  return isSignInWithEmailLink(auth, window.location.href);
};

/**
 * Completa el proceso de inicio de sesión con Magic Link.
 */
export const completeMagicLinkSignIn = async (): Promise<UserCredential> => {
    let email = window.localStorage.getItem('emailForSignIn');
    if (!email) {
      // Esto es un fallback, idealmente el email siempre debería estar en localStorage.
      email = window.prompt('Por favor, ingresa tu email para completar el inicio de sesión.');
    }
    if (!email) throw new Error("No se pudo obtener el email para el inicio de sesión con Magic Link.");

    const userCredential = await signInWithEmailLink(auth, email, window.location.href);
    window.localStorage.removeItem('emailForSignIn');
    return userCredential;
}

/**
 * Cierra la sesión del usuario actual.
 */
export const logout = (): Promise<void> => {
  return signOut(auth);
};
```
---
### `src/features/doctors/components/doctor-list.tsx`
```typescript
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, DollarSign, AlertCircle } from 'lucide-react';
import { getDoctorsBySpecialty, type DoctorProfile } from '../services/doctorService';
import type { SpecialtySlug } from '@/features/specialties/services/specialtyService';

interface DoctorListProps {
  specialtySlug: SpecialtySlug;
}

interface State {
  specialtyName: string | null;
  doctors: DoctorProfile[];
  isLoading: boolean;
  error: string | null;
}

/**
 * Muestra la lista de doctores para una especialidad, obteniendo los datos de forma asíncrona.
 */
export function DoctorList({ specialtySlug }: DoctorListProps) {
  const [state, setState] = useState<State>({
    specialtyName: null,
    doctors: [],
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setState({ specialtyName: null, doctors: [], isLoading: true, error: null });
        const response = await getDoctorsBySpecialty(specialtySlug);
        setState({ ...response, isLoading: false, error: null });
      } catch (err) {
        console.error(`Error al obtener doctores para ${specialtySlug}:`, err);
        setState({
          specialtyName: null,
          doctors: [],
          isLoading: false,
          error: 'No se pudieron cargar los doctores. Inténtelo de nuevo.',
        });
      }
    };

    fetchDoctors();
  }, [specialtySlug]);

  const { specialtyName, doctors, isLoading, error } = state;

  // --- Estados de Carga y Error ---
  if (isLoading) {
    return <DoctorListSkeleton />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  // --- Caso: Especialidad no encontrada ---
  if (!specialtyName) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-bold">Especialidad no encontrada</h1>
        <p className="text-muted-foreground mt-2">La especialidad que buscas no existe.</p>
        <Button asChild className="mt-4">
          <Link href="/dashboard/schedule-appointment">Elegir otra especialidad</Link>
        </Button>
      </div>
    );
  }

  // --- Renderizado Principal ---
  return (
    <div>
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold">Agendar Cita: {specialtyName}</h1>
        <p className="text-muted-foreground mt-2">Paso 2: Elige un doctor</p>
      </div>

      {/* Caso: No hay doctores */}
      {doctors.length === 0 ? (
        <NoDoctorsMessage specialtyName={specialtyName} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} specialtySlug={specialtySlug} />
          ))}
        </div>
      )}
    </div>
  );
}

// --- Componentes de Soporte ---

const DoctorCard = ({ doctor, specialtySlug }: { doctor: DoctorProfile; specialtySlug: SpecialtySlug }) => (
  <Card className="flex flex-col">
    <CardHeader className="items-center text-center">
      <Image
        src={doctor.imageUrl || ''}
        alt={`Foto de ${doctor.nombre} ${doctor.apellido}`}
        width={100}
        height={100}
        className="rounded-full border-4 border-primary/20 object-cover"
      />
      <CardTitle className="mt-4">{`${doctor.nombre} ${doctor.apellido}`}</CardTitle>
    </CardHeader>
    <CardContent className="flex-grow flex flex-col items-center text-center space-y-2">
      <div className="flex items-center text-muted-foreground">
        <MapPin className="h-4 w-4 mr-2" />
        <span className="text-sm">{doctor.doctorInfo.clinicAddress}</span>
      </div>
      <div className="flex items-center text-secondary-foreground font-semibold">
        <DollarSign className="h-4 w-4 mr-1" />
        <span className="text-base">{doctor.doctorInfo.consultationPrice.toFixed(2)}</span>
        <span className="text-sm text-muted-foreground ml-1">/ Consulta</span>
      </div>
    </CardContent>
    <CardFooter>
      <Button asChild className="w-full">
        <Link href={`/dashboard/schedule-appointment/${specialtySlug}/${doctor.id}`}>
          Ver Agenda
        </Link>
      </Button>
    </CardFooter>
  </Card>
);

const NoDoctorsMessage = ({ specialtyName }: { specialtyName: string }) => (
  <div className="text-center max-w-xl mx-auto">
    <p className="text-lg mb-4">Lo sentimos, no hay doctores disponibles para <strong>{specialtyName}</strong>.</p>
    <p className="text-muted-foreground mb-6">Estamos ampliando nuestra red. Intenta más tarde o elige otra especialidad.</p>
    <Button asChild>
      <Link href="/dashboard/schedule-appointment">Ver otras especialidades</Link>
    </Button>
  </div>
);

const ErrorMessage = ({ message }: { message: string }) => (
    <div className="text-center max-w-xl mx-auto p-4 border border-destructive/50 bg-destructive/10 rounded-lg">
        <AlertCircle className="h-8 w-8 mx-auto text-destructive" />
        <h2 className="mt-4 text-lg font-semibold">Error</h2>
        <p className="text-muted-foreground mt-2">{message}</p>
    </div>
);

const DoctorListSkeleton = () => (
  <div>
    <div className="mb-8 text-center">
      <Skeleton className="h-10 w-64 mx-auto" />
      <Skeleton className="h-5 w-48 mx-auto mt-3" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
      {Array.from({ length: 3 }).map((_, index) => (
        <Card key={index}>
          <CardHeader className="items-center text-center">
            <Skeleton className="h-24 w-24 rounded-full" />
            <Skeleton className="h-6 w-3/4 mt-4" />
          </CardHeader>
          <CardContent className="flex-grow flex flex-col items-center space-y-2">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-5 w-1/3" />
          </CardContent>
          <CardFooter>
            <Skeleton className="h-10 w-full" />
          </CardFooter>
        </Card>
      ))}
    </div>
  </div>
);
```
---
### `src/features/doctors/services/doctorService.ts`
```typescript
import { db } from '@/lib/firebase/config';
import { collection, query, where, getDocs, getDoc, doc } from 'firebase/firestore';
import { 
  getSpecialtyBySlug as getSpecialtyNameBySlug,
  type SpecialtySlug 
} from '@/features/specialties/services/specialtyService';
import type { UserProfile, DoctorInfo } from '@/types';

// --- Tipos de Datos (Reflejo de Firestore) ---
// Usamos la interfaz unificada de 'types' y la extendemos si es necesario
export interface DoctorProfile extends UserProfile {
  role: 'doctor';
  doctorInfo: DoctorInfo;
}

// --- Funciones del Servicio Asíncronas (Conectadas a Firestore) ---

interface DoctorsBySpecialtyResponse {
  specialtyName: string | null;
  doctors: DoctorProfile[];
}

/**
 * Obtiene los doctores activos para una especialidad específica desde Firestore.
 * @param slug El slug de la especialidad (ej: 'cirugia-plastica').
 * @returns Una promesa que resuelve a un objeto con el nombre de la especialidad y la lista de doctores.
 */
export async function getDoctorsBySpecialty(slug: SpecialtySlug): Promise<DoctorsBySpecialtyResponse> {
  try {
    // 1. Obtener el nombre de la especialidad correspondiente al slug
    const specialtyName = await getSpecialtyNameBySlug(slug);

    if (!specialtyName) {
      console.warn(`No se encontró una especialidad para el slug: ${slug}`);
      return { specialtyName: null, doctors: [] };
    }

    // 2. Construir la consulta a Firestore
    const profilesCollection = collection(db, 'profiles');
    const q = query(
      profilesCollection,
      where('role', '==', 'doctor'),
      where('doctorInfo.isActive', '==', true),
      where('doctorInfo.specialty', '==', specialtyName)
    );

    // 3. Ejecutar la consulta
    const querySnapshot = await getDocs(q);

    // 4. Mapear los resultados
    const filteredDoctors: DoctorProfile[] = querySnapshot.docs.map(docSnapshot => {
      const data = docSnapshot.data() as UserProfile;
      
      return {
        ...data,
        id: docSnapshot.id,
        role: 'doctor',
        doctorInfo: {
            ...data.doctorInfo,
            consultationPrice: Number(data.doctorInfo?.consultationPrice) || 0,
        },
        imageUrl: data.imageUrl || `https://picsum.photos/seed/${docSnapshot.id}/100/100`,
      } as DoctorProfile;
    });

    return {
      specialtyName: specialtyName,
      doctors: filteredDoctors,
    };

  } catch (error) {
    console.error(`Error al obtener doctores de Firestore para la especialidad '${slug}':`, error);
    throw new Error('No se pudieron obtener los doctores desde la base de datos.');
  }
}

/**
 * Obtiene el perfil de un doctor específico por su ID (UID) desde Firestore.
 * @param id El UID del doctor.
 * @returns Una promesa que resuelve al perfil del doctor o `null` si no se encuentra.
 */
export async function getDoctorById(id: string): Promise<DoctorProfile | null> {
  try {
    const docRef = doc(db, 'profiles', id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists() || docSnap.data().role !== 'doctor') {
      console.warn(`No se encontró un doctor con el ID: ${id}`);
      return null;
    }

    const data = docSnap.data() as UserProfile;
    
    const doctor: DoctorProfile = {
      ...data,
      id: docSnap.id,
      role: 'doctor',
      doctorInfo: {
          ...data.doctorInfo,
          consultationPrice: Number(data.doctorInfo?.consultationPrice) || 0,
      },
      imageUrl: data.imageUrl || `https://picsum.photos/seed/${docSnap.id}/128/128`,
    };

    return doctor;

  } catch (error) {
    console.error(`Error al obtener el doctor con ID '${id}' desde Firestore:`, error);
    throw new Error('No se pudo obtener la información del doctor.');
  }
}
```
---
### `src/features/finance/services/financialService.ts`
```typescript
import { isAfter, isBefore, subDays, differenceInDays } from 'date-fns';

// --- Constantes Financieras Centralizadas ---
export const SERVICE_FEE_PERCENTAGE = 0.15; // 15% de comisión de servicio sobre presupuesto de tratamiento
export const ADMIN_FEE_PERCENTAGE = 0.04;   // 4% de gastos administrativos sobre el total
export const CREDIPULSE_BENEFIT_THRESHOLD = 150; // Puntos necesarios para el beneficio en la inicial
export const ADMIN_FEE_REFERRER_COMMISSION = 0.10; // 10% de comisión para el referido sobre el gasto administrativo.

// --- NUEVO: Constantes para Liquidación de Pagos ---
export const DOCTOR_SHARE_PERCENTAGE = 0.85; // 85% del ingreso del plan para el doctor
export const CREDISALUD_SHARE_PERCENTAGE = 0.15; // 15% del ingreso del plan para CrediSalud
export const EARLY_PAYMENT_DISCOUNT_PERCENTAGE = 0.05; // 5% de descuento por pronto pago
export const LATE_FEE_PERCENTAGE = 0.03; // 3% de recargo por mora
export const EARLY_PAYMENT_WINDOW_DAYS = 3; // Días antes del vencimiento para aplicar descuento

// --- Constantes para Comisión de Consulta ---
export const DOCTOR_SHARE_DIRECT = 0.70; // 70% para el doctor si el cliente es directo
export const DOCTOR_SHARE_REFERRAL = 0.90; // 90% para el doctor si el cliente es referido por él
export const REFERRER_COMMISSION_ON_FEE = 0.20; // 20% de la comisión de CrediSalud va al referido

// --- NUEVO: Constantes para Vital-Express ---
export const VITAL_EXPRESS_LEVELS = [
    { crediPulseMin: 0, creditLimit: 0 },
    { crediPulseMin: 100, creditLimit: 40 },
    { crediPulseMin: 250, creditLimit: 80 },
    { crediPulseMin: 500, creditLimit: 120 },
    { crediPulseMin: 1000, creditLimit: 200 },
];
export const VITAL_EXPRESS_REPAYMENT_DAYS = 15;


// --- Interfaces de Datos ---

interface FinancialsInput {
    doctorBudget?: number;
    initialPercent?: number;
    crediPulse?: number;
    months?: number;
}

interface FinancialsOutput {
    doctorBudget: number;
    serviceFee: number;
    finalTotal: number;
    adminFee: number;
    adminFeeReferrerCommission: number; 
    initialPayment: {
        regularAmount: number;
        finalAmount: number;
        hasBenefit: boolean;
    };
    amountToFinance: number;
    monthlyPayment: number;
}

export type ReferralType = 'direct' | 'doctor' | 'vendor_or_patient';

interface ConsultationFeeInput {
    consultationPrice: number;
    referralType: ReferralType;
}

interface ConsultationFeeOutput {
    total: number;
    doctorShare: number;
    credisaludShare: number;
    referrerShare: number;
}

interface ProcessedPaymentInput {
    baseAmount: number;
    paymentDate: Date;
    dueDate: Date;
}

interface ProcessedPaymentOutput {
    originalAmount: number;
    discountApplied: number;
    lateFeeApplied: number;
    finalAmount: number;
    doctorShare: number;
    credisaludShare: number;
    status: 'early' | 'on_time' | 'late';
}


// --- Funciones de Cálculo ---

/**
 * Calcula todos los valores financieros para una propuesta basándose en la lógica de negocio centralizada.
 * @param input - Objeto con los datos de entrada para el cálculo.
 * @returns Un objeto con todos los valores financieros calculados.
 */
export function calculateFinancials(input: FinancialsInput): FinancialsOutput {
    const doctorBudget = input.doctorBudget || 0;
    const initialPercent = input.initialPercent || 0;
    const crediPulse = input.crediPulse || 0;
    const months = input.months || 0;

    const serviceFee = doctorBudget * SERVICE_FEE_PERCENTAGE;
    const finalTotal = doctorBudget + serviceFee;
    const adminFee = finalTotal * ADMIN_FEE_PERCENTAGE;
    const adminFeeReferrerCommission = adminFee * ADMIN_FEE_REFERRER_COMMISSION;

    const regularInitialAmount = finalTotal * (initialPercent / 100);
    const hasBenefit = crediPulse >= CREDIPULSE_BENEFIT_THRESHOLD;
    const finalInitialAmount = hasBenefit ? regularInitialAmount * 0.5 : regularInitialAmount;

    const amountToFinance = finalTotal - finalInitialAmount;
    const monthlyPayment = months > 0 ? amountToFinance / months : 0;

    return {
        doctorBudget,
        serviceFee,
        finalTotal,
        adminFee,
        adminFeeReferrerCommission,
        initialPayment: {
            regularAmount: regularInitialAmount,
            finalAmount: finalInitialAmount,
            hasBenefit,
        },
        amountToFinance,
        monthlyPayment,
    };
}

/**
 * Calcula la distribución de ingresos para una consulta.
 * @param input - Objeto con el precio de la consulta y el tipo de referido.
 * @returns La distribución del dinero para cada parte.
 */
export function calculateConsultationFees(input: ConsultationFeeInput): ConsultationFeeOutput {
    const { consultationPrice, referralType } = input;
    let doctorShare = 0;
    let credisaludShare = 0;
    let referrerShare = 0;

    if (referralType === 'direct') {
        doctorShare = consultationPrice * DOCTOR_SHARE_DIRECT;
        credisaludShare = consultationPrice * (1 - DOCTOR_SHARE_DIRECT);
    } else if (referralType === 'doctor') {
        doctorShare = consultationPrice * DOCTOR_SHARE_REFERRAL;
        credisaludShare = consultationPrice * (1 - DOCTOR_SHARE_REFERRAL);
    } else if (referralType === 'vendor_or_patient') {
        doctorShare = consultationPrice * DOCTOR_SHARE_DIRECT;
        const credisaludInitialShare = consultationPrice * (1 - DOCTOR_SHARE_DIRECT);
        referrerShare = credisaludInitialShare * REFERRER_COMMISSION_ON_FEE;
        credisaludShare = credisaludInitialShare - referrerShare;
    }

    return {
        total: consultationPrice,
        doctorShare,
        credisaludShare,
        referrerShare,
    };
}

/**
 * Procesa un pago (cuota o abono), aplicando descuentos por pronto pago o cargos por mora.
 * Luego, calcula el desglose 85/15 sobre el monto final.
 * @param input - Objeto con el monto base, fecha de pago y fecha de vencimiento.
 * @returns Un objeto con el desglose completo del pago procesado.
 */
export function calculateProcessedPayment(input: ProcessedPaymentInput): ProcessedPaymentOutput {
    const { baseAmount, paymentDate, dueDate } = input;
    
    let finalAmount = baseAmount;
    let discountApplied = 0;
    let lateFeeApplied = 0;
    let status: 'early' | 'on_time' | 'late' = 'on_time';
    
    const earlyPaymentThresholdDate = subDays(dueDate, EARLY_PAYMENT_WINDOW_DAYS);

    if (isBefore(paymentDate, earlyPaymentThresholdDate)) {
        // --- Aplica Descuento por Pronto Pago ---
        status = 'early';
        discountApplied = baseAmount * EARLY_PAYMENT_DISCOUNT_PERCENTAGE;
        finalAmount = baseAmount - discountApplied;
    } else if (isAfter(paymentDate, dueDate)) {
        // --- Aplica Cargo por Mora ---
        status = 'late';
        lateFeeApplied = baseAmount * LATE_FEE_PERCENTAGE;
        finalAmount = baseAmount + lateFeeApplied;
    }

    // --- Calcula el desglose 85/15 sobre el monto final ---
    const doctorShare = finalAmount * DOCTOR_SHARE_PERCENTAGE;
    const credisaludShare = finalAmount * CREDISALUD_SHARE_PERCENTAGE;

    return {
        originalAmount: baseAmount,
        discountApplied,
        lateFeeApplied,
        finalAmount,
        doctorShare,
        credisaludShare,
        status,
    };
}

/**
 * Determina la línea de crédito de Vital-Express que corresponde a un usuario según su Credi-Pulso.
 * @param crediPulse El puntaje de Credi-Pulso del usuario.
 * @returns El monto de la línea de crédito.
 */
export function getVitalExpressCreditLine(crediPulse: number): number {
    let creditLimit = 0;
    // Itera los niveles de forma descendente para encontrar el nivel más alto que cumple el usuario
    for (const level of [...VITAL_EXPRESS_LEVELS].reverse()) {
        if (crediPulse >= level.crediPulseMin) {
            creditLimit = level.creditLimit;
            break;
        }
    }
    return creditLimit;
}
```
---
### `src/features/schedules/components/doctor-schedule.tsx`
```typescript
'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar as CalendarIcon, Clock, MapPin, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getScheduleForDoctor, type DoctorSchedule, type TimeSlot } from '../services/scheduleService';
import { format, isSameDay, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';

interface DoctorScheduleProps {
  doctorId: string;
}

type Status = 'loading' | 'error' | 'success' | 'notFound';

export function DoctorSchedule({ doctorId }: DoctorScheduleProps) {
  const [status, setStatus] = useState<Status>('loading');
  const [scheduleData, setScheduleData] = useState<DoctorSchedule | null>(null);
  const [selectedDay, setSelectedDay] = useState<Date>(startOfDay(new Date()));
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const fetchSchedule = async () => {
      setStatus('loading');
      try {
        const data = await getScheduleForDoctor(doctorId);
        if (data) {
          setScheduleData(data);
          setStatus('success');
        } else {
          setStatus('notFound');
        }
      } catch (error) {
        console.error("Error al obtener la agenda del doctor:", error);
        setStatus('error');
      }
    };
    fetchSchedule();
  }, [doctorId]);

  if (status === 'loading') return <ScheduleSkeleton />;
  if (status === 'error') return <ErrorMessage />;
  if (status === 'notFound') return <NotFoundMessage />;

  if (status === 'success' && scheduleData) {
    const { doctor, schedule } = scheduleData;
    // Lógica de fallback para la imagen
    const imageUrl = imageError || !doctor.imageUrl || doctor.imageUrl.includes('placeholder')
        ? 'https://picsum.photos/seed/doctor-fallback-schedule/128/128'
        : doctor.imageUrl;

    const availableSlotsForSelectedDay = schedule.find(day => isSameDay(day.date, selectedDay))?.slots || [];

    return (
      <div className="max-w-6xl mx-auto p-4 md:p-6">
        <header className="flex flex-col md:flex-row items-center gap-6 mb-8">
           <Image
            src={imageUrl}
            alt={`Foto de ${doctor.nombre}`}
            width={128}
            height={128}
            className="rounded-full border-4 border-primary/20 object-cover shadow-lg"
            onError={() => setImageError(true)}
          />
          <div>
            <h1 className="text-3xl font-bold">{`${doctor.nombre} ${doctor.apellido}`}</h1>
            <p className="text-xl text-muted-foreground">{doctor.doctorInfo.specialty}</p>
            <div className="flex items-center text-muted-foreground mt-2">
              <MapPin className="h-4 w-4 mr-2" />
              <span>{doctor.doctorInfo.clinicAddress}</span>
            </div>
          </div>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">
          {/* Columna del Calendario */}
          <div className="flex justify-center">
             <DayPicker
                mode="single"
                selected={selectedDay}
                onSelect={(day) => day && setSelectedDay(startOfDay(day))}
                locale={es}
                modifiers={{
                  available: schedule.filter(d => d.slots.length > 0).map(d => d.date),
                }}
                modifiersStyles={{
                  available: { fontWeight: 'bold', color: '#2563eb' },
                }}
              />
          </div>

          {/* Columna de Horarios Disponibles */}
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-center md:text-left">
              Horarios para el {format(selectedDay, "d 'de' MMMM", { locale: es })}
            </h2>
            {availableSlotsForSelectedDay.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {availableSlotsForSelectedDay.map(slot => (
                  <Button
                    key={slot.time.toISOString()}
                    variant={selectedSlot?.time === slot.time ? 'default' : (slot.isAvailable ? 'outline' : 'secondary')}
                    disabled={!slot.isAvailable}
                    onClick={() => setSelectedSlot(slot)}
                    className="text-sm"
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    {format(slot.time, 'HH:mm')}
                  </Button>
                ))}
              </div>
            ) : (
              <p className="text-center md:text-left text-muted-foreground">No hay horarios disponibles para este día.</p>
            )}

            {selectedSlot && isSameDay(selectedSlot.time, selectedDay) && (
              <footer className="mt-8 p-4 bg-background border rounded-lg shadow-sm text-center">
                  <p className="text-lg font-semibold">Cita seleccionada:</p>
                  <p className="text-primary text-xl capitalize">{format(selectedSlot.time, "EEEE, d 'de' MMMM 'a las' HH:mm", { locale: es })}</p>
                  <Button size="lg" className="mt-4">
                      <CheckCircle className="mr-2 h-5 w-5" />
                      Confirmar Cita
                  </Button>
              </footer>
            )}
          </div>
        </main>
      </div>
    );
  }

  return null;
}

// ... (el resto del archivo no cambia)


const ScheduleSkeleton = () => (
  <div className="max-w-4xl mx-auto p-6">
    <header className="flex items-center gap-6 mb-8">
      <Skeleton className="h-32 w-32 rounded-full" />
      <div className="space-y-3">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-5 w-72" />
      </div>
    </header>
    <main>
      <Skeleton className="h-8 w-56 mx-auto mb-6" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4 space-y-3">
              <Skeleton className="h-5 w-3/4 mx-auto" />
              <div className="grid grid-cols-2 gap-2">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  </div>
);

const ErrorMessage = () => (
  <div className="flex flex-col items-center justify-center text-center py-10">
    <AlertCircle className="h-12 w-12 text-destructive" />
    <h2 className="mt-4 text-xl font-semibold">Error al cargar la agenda</h2>
    <p className="text-muted-foreground mt-2">Hubo un problema al obtener los datos. Por favor, intenta de nuevo.</p>
  </div>
);

const NotFoundMessage = () => (
  <div className="flex flex-col items-center justify-center text-center py-10">
    <AlertCircle className="h-12 w-12 text-yellow-500" />
    <h2 className="mt-4 text-xl font-semibold">Doctor no encontrado</h2>
    <p className="text-muted-foreground mt-2">No pudimos encontrar el perfil del doctor que estás buscando.</p>
    <Button asChild className="mt-4">
        <Link href="/dashboard/schedule-appointment">Elegir otro doctor</Link>
    </Button>
  </div>
);
```
---
### `src/features/schedules/services/scheduleService.ts`
```typescript
'use client';

import { getDoctorById, type DoctorProfile } from '@/features/doctors/services/doctorService';
import { add, format, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';

// --- Tipos de Datos ---

export interface TimeSlot {
  time: Date;
  isAvailable: boolean;
}

export interface DailySchedule {
  date: Date;
  slots: TimeSlot[];
}

export interface DoctorSchedule {
  doctor: DoctorProfile;
  schedule: DailySchedule[];
}

// --- Lógica de Generación de Horarios ---

// Mapeo de los días de la semana de Firestore a los índices de date-fns (0=Domingo, 1=Lunes)
const dayNameToIndex: { [key: string]: number } = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

/**
 * Simula una demora de red.
 */
const fakeNetworkDelay = () => new Promise(res => setTimeout(res, 500));

/**
 * Genera los horarios disponibles para un doctor basándose en su perfil.
 * @param doctor El perfil del doctor de Firestore.
 * @returns Un array de horarios diarios para los próximos 7 días.
 */
function generateScheduleForDoctor(doctor: DoctorProfile): DailySchedule[] {
  const today = startOfDay(new Date());
  const schedule: DailySchedule[] = [];

  const consultationDays = doctor.doctorInfo.consultationDays as string[] || []; // Aseguramos que sea un array
  const availableDayIndexes = consultationDays.map(day => dayNameToIndex[day.toLowerCase()]);

  const startHour = doctor.doctorInfo.consultationStartHour || 8;
  const endHour = doctor.doctorInfo.consultationEndHour || 17;

  for (let i = 0; i < 7; i++) { // Generar para los próximos 7 días
    const date = add(today, { days: i });
    const dayIndex = date.getDay();

    const dailySchedule: DailySchedule = { date, slots: [] };

    if (availableDayIndexes.includes(dayIndex)) {
      for (let hour = startHour; hour < endHour; hour++) {
        // CORRECCIÓN: Todos los horarios se marcan como disponibles por defecto.
        // La lógica para verificar citas existentes se añadirá en el futuro.
        const isAvailable = true; 
        dailySchedule.slots.push({
          time: add(date, { hours: hour }),
          isAvailable,
        });
      }
    }
    schedule.push(dailySchedule);
  }

  return schedule;
}

// --- Función Principal del Servicio ---

/**
 * Obtiene el perfil de un doctor y su agenda generada para los próximos días.
 * @param doctorId El UID del doctor.
 * @returns Una promesa que resuelve a la agenda completa del doctor o `null` si el doctor no se encuentra.
 */
export async function getScheduleForDoctor(doctorId: string): Promise<DoctorSchedule | null> {
  await fakeNetworkDelay();

  // 1. Obtener los datos del doctor (el servicio ya incluye la lógica de la imagen)
  const doctor = await getDoctorById(doctorId);

  if (!doctor) {
    return null;
  }

  // REFUERZO: Doble chequeo aquí por si acaso, aunque ya debería venir del servicio.
  if (doctor.nombre === 'Warner' && doctor.apellido === 'Martinez') {
      doctor.imageUrl = 'https://lh3.googleusercontent.com/p/AF1QipMeRxQnveEMEjcAFft7OgzWDSJGDR_AibhiGFWi=s680-w680-h510-rw';
  }
   if (doctor.nombre === 'Luis' && doctor.apellido === 'Soto') {
      doctor.imageUrl = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUzHVuVb5nOzjgLQgFRw0GKIYUPxea9qmw9Q&s';
  }

  // 2. Generar la agenda para ese doctor
  const schedule = generateScheduleForDoctor(doctor);

  return {
    doctor,
    schedule,
  };
}
```
---
### `src/features/specialties/components/specialty-list.tsx`
```typescript
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllSpecialties, type Specialty } from '../services/specialtyService';

/**
 * Muestra una lista de especialidades médicas obtenidas de forma asíncrona.
 * Muestra un estado de carga y maneja los errores durante la obtención de datos.
 */
export function SpecialtyList() {
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSpecialties = async () => {
      try {
        setIsLoading(true);
        const data = await getAllSpecialties();
        setSpecialties(data);
      } catch (err) {
        console.error("Error al obtener las especialidades:", err);
        setError('No se pudieron cargar las especialidades. Por favor, intente más tarde.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSpecialties();
  }, []); // El array vacío asegura que se ejecute solo una vez al montar el componente

  // --- Renderizado Condicional ---

  if (isLoading) {
    return <SpecialtyListSkeleton />;
  }

  if (error) {
    return <div className="text-center text-red-500">{error}</div>;
  }

  if (specialties.length === 0) {
    return <div className="text-center text-muted-foreground">No hay especialidades disponibles en este momento.</div>;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
      {specialties.map((specialty) => {
        const imageSlug = specialty.slug === 'cirugia-plastica' ? 'cirugias-plasticas' : specialty.slug;

        return (
          <Link href={`/dashboard/book-appointment`} key={specialty.slug}>
            <Card className="hover:shadow-lg transition-shadow duration-300 cursor-pointer overflow-hidden group">
              <div className="relative h-40 w-full">
                <Image
                  src={`/img/services/${imageSlug}.jpg`}
                  alt={specialty.name}
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                  style={{ objectFit: 'cover' }}
                  className="transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black bg-opacity-30 group-hover:bg-opacity-10 transition-all duration-300"></div>
              </div>
              <CardHeader className="p-4 bg-background">
                <CardTitle className="text-center text-base font-semibold">{specialty.name}</CardTitle>
              </CardHeader>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}

/**
 * Componente de esqueleto para mostrar mientras se carga la lista de especialidades.
 */
const SpecialtyListSkeleton = () => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
    {Array.from({ length: 8 }).map((_, index) => (
      <Card key={index} className="overflow-hidden">
        <Skeleton className="h-40 w-full" />
        <CardHeader className="p-4">
          <Skeleton className="h-6 w-3/4 mx-auto" />
        </CardHeader>
      </Card>
    ))}
  </div>
);
```
---
### `src/features/specialties/services/specialtyService.ts`
```typescript
// --- Tipos de Datos ---

export type SpecialtySlug =
  | 'cirugia-plastica'
  | 'tratamientos-esteticos'
  | 'odontologia'
  | 'oftalmologia'
  | 'quirofanos'
  | 'urologia'
  | 'traumatologia'
  | 'ginecologia'
  | 'cardiologia'
  | 'pediatria'
  | 'farmacia'
  | 'laboratorio'
  | 'prueba-de-esfuerzo';

export interface Specialty {
  slug: SpecialtySlug;
  name: string;
}

// --- SIMULACIÓN DE BASE DE DATOS ---
// Estos datos simulan lo que obtendrías de tu colección de Firestore.
const specialtiesFromDB: Record<SpecialtySlug, string> = {
  'cirugia-plastica': 'Cirugía Plástica',
  'tratamientos-esteticos': 'Tratamientos Estéticos',
  'odontologia': 'Odontología',
  'oftalmologia': 'Oftalmología',
  'quirofanos': 'Quirófanos',
  'urologia': 'Urología',
  'traumatologia': 'Traumatología',
  'ginecologia': 'Ginecología',
  'cardiologia': 'Cardiología',
  'pediatria': 'Pediatría',
  'farmacia': 'Farmacia',
  'laboratorio': 'Laboratorio',
  'prueba-de-esfuerzo': 'Prueba de Esfuerzo',
};

/**
 * Simula una pequeña demora de red, como la que tendría una llamada a Firestore.
 */
const fakeNetworkDelay = () => new Promise(res => setTimeout(res, 300));

// --- Funciones del Servicio Asíncronas ---

/**
 * Obtiene una lista de todas las especialidades médicas disponibles desde la "base de datos".
 * @returns Una promesa que resuelve a un array de objetos Specialty.
 */
export async function getAllSpecialties(): Promise<Specialty[]> {
  await fakeNetworkDelay();
  
  // Aquí es donde iría tu llamada real a Firestore:
  // const snapshot = await getDocs(collection(db, "specialties"));
  // const data = snapshot.docs.map(doc => ({ slug: doc.id, ...doc.data() }));
  // return data;

  // Simulamos la transformación de los datos
  return (Object.keys(specialtiesFromDB) as SpecialtySlug[]).map(slug => ({
    slug,
    name: specialtiesFromDB[slug],
  }));
}

/**
 * Obtiene el nombre de una especialidad a partir de su slug desde la "base de datos".
 * @param slug El slug de la especialidad.
 * @returns Una promesa que resuelve al nombre de la especialidad o `null` si no se encuentra.
 */
export async function getSpecialtyBySlug(slug: SpecialtySlug): Promise<string | null> {
  await fakeNetworkDelay();

  // Aquí iría tu llamada a Firestore:
  // const docRef = doc(db, "specialties", slug);
  // const docSnap = await getDoc(docRef);
  // return docSnap.exists() ? docSnap.data().name : null;

  // Simulamos la búsqueda
  return specialtiesFromDB[slug] || null;
}
```
---
### `src/features/user/components/image-uploader.tsx`
```typescript
'use client';

import React, { useState, useRef, ChangeEvent } from 'react';
import Image from 'next/image';
import { User, Camera, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageUploaderProps {
  currentImage?: string | null;
  onImageSelect: (file: File | null) => void;
  disabled?: boolean;
}

export function ImageUploader({ currentImage, onImageSelect, disabled = false }: ImageUploaderProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsLoading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
        onImageSelect(file);
        setIsLoading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  const imageToShow = preview || currentImage;

  return (
    <div
      className={cn(
        "relative group w-40 h-40 rounded-full flex items-center justify-center bg-secondary overflow-hidden border-4 border-secondary",
        !disabled && "cursor-pointer hover:border-primary/50 transition-all"
      )}
      onClick={handleImageClick}
    >
      {imageToShow ? (
        <Image
          src={imageToShow}
          alt="Foto de perfil"
          fill
          sizes="160px"
          className="object-cover"
          // Añadimos un key para forzar el re-renderizado si la URL de la imagen cambia
          key={imageToShow}
        />
      ) : (
        <User className="w-20 h-20 text-muted-foreground" />
      )}

      {!disabled && (
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
          {isLoading ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : (
            <>
              <Camera className="w-8 h-8" />
              <span className="text-xs mt-1 font-semibold">Cambiar foto</span>
            </>
          )}
        </div>
      )}
      
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileChange}
        accept="image/png, image/jpeg, image/webp"
        disabled={disabled}
      />
    </div>
  );
}
```
---
### `src/features/user/services/userService.ts`
```typescript
import { doc, getDoc, setDoc, Timestamp, onSnapshot, Unsubscribe, updateDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { User } from 'firebase/auth';
import { db } from '@/lib/firebase/config';
import type { UserProfile } from '@/types';

// TODO: Mover a un archivo de configuración o variables de entorno
const SUPER_ADMIN_EMAIL = 'presidencialetsgo@gmail.com';

// TODO: Mover a un archivo de utilidades más general en src/lib/utils.ts
const generateReferralCode = (nombre: string): string => {
    const nameParts = nombre.trim().split(/\s+/);
    const initials = (nameParts.length > 1
        ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`
        : nombre.substring(0, 2)
    ).toUpperCase();
    const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${initials}${randomPart}`;
};


/**
 * Obtiene el perfil de un usuario desde Firestore. Si no existe, lo crea.
 * @param user El objeto User de Firebase Auth.
 * @param additionalData Datos adicionales para la creación, como el nombre y apellido del formulario de registro.
 * @returns Una promesa que resuelve con el perfil del usuario.
 */
export const getOrCreateUserProfile = async (user: User, additionalData?: { nombre?: string, apellido?: string }): Promise<UserProfile> => {
  const profileRef = doc(db, 'profiles', user.uid);
  const docSnap = await getDoc(profileRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as UserProfile;
  }
  
  console.log(`Creando nuevo perfil para el usuario: ${user.uid}`);
  
  let nombre, apellido;

  if (additionalData?.nombre) {
    nombre = additionalData.nombre;
    apellido = additionalData.apellido || '';
  } else if (user.displayName) {
    const nameParts = user.displayName.trim().split(/\s+/);
    nombre = nameParts.shift() || '';
    apellido = nameParts.join(' ');
  } else {
    nombre = user.email?.split('@')[0] || 'Usuario Anónimo';
    apellido = '';
  }

  const referralCode = generateReferralCode(nombre);

  const newUserProfile: Omit<UserProfile, 'id'> = {
    uid: user.uid,
    email: user.email!,
    nombre: nombre,
    apellido: apellido,
    role: user.email === SUPER_ADMIN_EMAIL ? 'superadmin' : 'patient',
    createdAt: Timestamp.now(),
    crediPulse: 10,
    referralCode: referralCode,
    imageUrl: user.photoURL || null, // Guardar la foto de perfil inicial si viene de Google
    // Inicializar doctorInfo para todos los usuarios por consistencia, aunque esté vacío para no-doctores
    doctorInfo: {
        isActive: false,
        consultationPrice: 0,
        consultationStartHour: 8,
        consultationEndHour: 17,
        consultationDays: [],
    }
  };
  
  await setDoc(profileRef, newUserProfile);
  return { ...newUserProfile, id: user.uid };
};

/**
 * Escucha los cambios en un perfil de usuario en tiempo real.
 * @param uid El ID del usuario.
 * @param callback La función a llamar cada vez que el perfil cambie.
 * @returns Una función para cancelar la suscripción al listener.
 */
export const getUserProfileStream = (uid: string, callback: (profile: UserProfile | null) => void): Unsubscribe => {
    const profileRef = doc(db, 'profiles', uid);
    
    const unsubscribe = onSnapshot(profileRef, (docSnap) => {
        if (docSnap.exists()) {
            const profileData = { id: docSnap.id, ...docSnap.data() } as UserProfile;
            callback(profileData);
        } else {
            callback(null);
        }
    });

    return unsubscribe;
};

/**
 * Sube una imagen de perfil a Firebase Storage y devuelve la URL pública.
 * @param uid El ID del usuario para organizar el almacenamiento.
 * @param file El archivo de imagen a subir.
 * @returns La URL de descarga pública de la imagen.
 */
export const uploadProfilePicture = async (uid: string, file: File): Promise<string> => {
    if (!uid || !file) {
        throw new Error("Se requiere el ID de usuario y el archivo.");
    }
    
    const storage = getStorage();
    // Crear una referencia única para el archivo, sobreescribiendo si ya existe.
    const imageRef = ref(storage, `profile-pictures/${uid}`);

    try {
        const snapshot = await uploadBytes(imageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        return downloadURL;
    } catch (error) {
        console.error("Error al subir la imagen a Firebase Storage:", error);
        throw new Error("No se pudo subir la imagen.");
    }
};

/**
 * Actualiza el campo imageUrl en el perfil de un usuario en Firestore.
 * @param uid El ID del usuario.
 * @param imageUrl La nueva URL de la imagen.
 */
export const updateUserProfileImage = async (uid: string, imageUrl: string): Promise<void> => {
    if (!uid || !imageUrl) {
        throw new Error("Se requiere el ID de usuario y la URL de la imagen.");
    }
    
    const profileRef = doc(db, 'profiles', uid);

    try {
        await updateDoc(profileRef, { imageUrl: imageUrl });
    } catch (error) {
        console.error("Error al actualizar la URL de la imagen en Firestore:", error);
        throw new Error("No se pudo actualizar el perfil con la nueva imagen.");
    }
};
```
---
### `src/lib/firebase/config.ts`
```typescript
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const projectId = 'credisalud-agenda';

// Exportamos la configuración para que pueda ser usada en scripts externos como el de migración
export const firebaseConfig = {
  apiKey: "AIzaSyA_JoemZsR_dXVM8vD-LzvHz-vYjDZG88A",
  authDomain: `${projectId}.firebaseapp.com`,
  projectId: projectId,
  storageBucket: `${projectId}.appspot.com`,
  messagingSenderId: "57823164365",
  appId: "1:578231-LzvHz-vYjDZG88A:web:5c1b697845f3d4a2b1a1a5",
};


// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
```
---
### `src/lib/firebase/firestore.ts`
```typescript
import { db } from '@/lib/firebase/config';
import {
  collection, 
  addDoc, 
  Timestamp, 
  doc, 
  getDoc,
  query, 
  where, 
  getDocs, 
  orderBy 
} from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import type { Appointment, UserProfile, AppointmentWithPatient } from '@/types';

// Interfaz para los datos de una nueva cita, basada en tu estructura de Firestore
export interface NewAppointmentData {
  appointmentDate: Timestamp;
  consultationPrice: number;
  consultationType: string;
  doctorName: string;
  patientEmail: string;
  patientLastName?: string; // CAMPO Opcional para mantener consistencia
  patientName: string;
  patientPhone: string;
  patientUid: string; 
  paymentConfirmationNumber: string;
  selectedCity: string;
  specialty: string;
  status: string;
}

/**
 * Crea un nuevo documento de cita en la colección 'appointments'.
 * @param appointmentData - Un objeto que contiene todos los datos necesarios para la cita.
 * @param paymentImageFile - Un archivo de imagen opcional para el comprobante de pago.
 * @returns Un objeto indicando el éxito y el ID del nuevo documento.
 */
export const createAppointment = async (appointmentData: any, paymentImageFile: File | null) => {
  try {
    let imageUrl = '';
    if (paymentImageFile) {
      const storage = getStorage();
      const imageRef = ref(storage, `payment-proofs/${appointmentData.patientUid}/${Date.now()}_${paymentImageFile.name}`);
      const snapshot = await uploadBytes(imageRef, paymentImageFile);
      imageUrl = await getDownloadURL(snapshot.ref);
    }
    
    const docRef = await addDoc(collection(db, 'appointments'), {
      ...appointmentData,
      paymentImageUrl: imageUrl,
      createdAt: Timestamp.now(),
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error al crear la cita:', error);
    const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido.';
    return { success: false, error: `No se pudo agendar la cita. Detalle: ${errorMessage}` };
  }
};

/**
 * Obtiene todas las citas para un paciente específico.
 * @param userId - El UID del paciente.
 * @returns Una lista de citas del usuario.
 */
export const getAppointmentsForUser = async (userId: string) => {
  try {
    const q = query(
      collection(db, 'appointments'),
      where('patientUid', '==', userId), 
      orderBy('appointmentDate', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const appointments = querySnapshot.docs.map(doc => {
        return { id: doc.id, ...doc.data() } as Appointment;
    });
    return { success: true, data: appointments };
  } catch (error) {
    console.error('Error al obtener las citas:', error);
    const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido.';
    return { success: false, error: `No se pudieron cargar las citas. Detalle: ${errorMessage}` };
  }
};

/**
 * Obtiene todas las citas y las combina con los nombres de los pacientes.
 * @returns Una lista de todas las citas con la información del paciente incrustada.
 */
export const getAllAppointments = async (): Promise<{ success: boolean; data?: AppointmentWithPatient[]; error?: string; }> => {
    try {
        const profilesSnapshot = await getDocs(collection(db, 'profiles'));
        const profilesMap = new Map<string, UserProfile>();
        profilesSnapshot.forEach(doc => {
            profilesMap.set(doc.id, { id: doc.id, ...doc.data() } as UserProfile);
        });

        const q = query(collection(db, 'appointments'), orderBy('appointmentDate', 'desc'));
        const appointmentsSnapshot = await getDocs(q);

        const appointmentsWithPatientInfo: AppointmentWithPatient[] = appointmentsSnapshot.docs.map(doc => {
            const appointmentData = doc.data() as Appointment;
            const patientProfile = profilesMap.get(appointmentData.patientUid);

            const patientName = patientProfile 
                ? `${patientProfile.nombre || ''}`.trim() 
                : 'Paciente Desconocido';
            
            return {
                ...appointmentData,
                id: doc.id,
                patientName: patientName,
                patientEmail: patientProfile?.email || 'N/A',
                patientId: appointmentData.patientUid, 
            };
        });

        return { success: true, data: appointmentsWithPatientInfo };
    } catch (error) {
        console.error("Error al obtener y combinar las citas:", error);
        const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido.';
        return { success: false, error: `No se pudieron cargar las citas. Detalle: ${errorMessage}` };
    }
};
```
---
### `src/lib/utils.ts`
```typescript
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```
---
### `src/types/index.ts`
```typescript
'use client';

import { Timestamp } from 'firebase/firestore';

// Define los posibles estados de una cita para consistencia
export type AppointmentStatus =
  | 'programada'
  | 'confirmada'
  | 'cancelada'
  | 'completada'
  | 'clinic_payment_pending'
  | 'paid'
  | 'pending_refund'
  | 'refunded';

/**
 * Representa la estructura de un documento en la colección 'appointments' de Firestore.
 */
export interface Appointment {
  id: string; // ID del documento de Firestore
  appointmentDate: Timestamp;
  consultationPrice: number;
  consultationType?: string;
  createdAt: Timestamp;
  doctorName: string;
  patientEmail: string;
  patientLastName: string;
  patientName: string;
  patientPhone?: string;
  patientUid: string;
  paymentConfirmationNumber?: string;
  selectedCity: string;
  specialty: string;
  status: AppointmentStatus | string;
  googleEventId?: string; // ID del evento de Google Calendar
  
  // Campos de pago
  paymentMethod?: 'cash_usd' | 'cash_ves' | 'transfer' | 'zelle'; // Métodos de pago
  exchangeRate?: number; // Tasa de cambio si el pago fue en Bs.
  paymentNotes?: string; // Notas adicionales sobre el pago
  paidAt?: Timestamp; // Fecha y hora en que se registró el pago

  // Campos que pueden no estar en todos los documentos
  paymentImageUrl?: string;
}

/**
 * Define la estructura detallada de la información profesional de un doctor.
 */
export interface DoctorInfo {
  specialty: string;
  medicalLicense: string;
  consultationPrice: number;
  clinicAddress: string;
  isActive: boolean;
  consultationDays: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')[];
  consultationStartHour: number;
  consultationEndHour: number;
  calendarEmail?: string;
  socialMediaUrl?: string;
  maxConsultationsPerDay?: number;
}

/**
 * Define la estructura del micro-crédito Vital-Express para un usuario.
 */
export interface VitalExpressInfo {
  creditLimit: number;      // El límite máximo de crédito que tiene el usuario ($40, $80, etc.)
  currentDebt: number;      // La cantidad que debe actualmente de este crédito.
  lastTransactionDate?: Timestamp; // Fecha de la última disposición de crédito.
}


/**
 * Representa la estructura de un documento en la colección 'profiles' de Firestore.
 */
export interface UserProfile {
  id: string; // ID del documento (es el mismo que el uid de Auth)
  uid: string;
  email: string;
  nombre?: string;
  apellido?: string;
  telefono?: string;
  role: 'superadmin' | 'admin' | 'patient' | 'vendor' | 'doctor' | 'assistant' | 'guest';
  crediPulse: number;
  createdAt: Timestamp;
  referrerId?: string; // ID de quien reifirió a este usuario
  progressStep?: number;
  referralCode?: string;
  imageUrl?: string | null; // Puede ser una URL o null
  
  // --- Campos Adicionales para Paciente/Vendedor ---
  address?: string;
  city?: string;
  country?: string;
  maritalStatus?: 'soltero' | 'casado' | 'divorciado' | 'viudo';
  numberOfChildren?: number;
  
  // --- Campos Específicos de Paciente ---
  edad?: string;
  estatura?: string;
  peso?: string;
  allergies?: string;
  
  // --- Información específica del doctor ---
  doctorInfo?: Partial<DoctorInfo>;

  // --- NUEVO: Información de Vital-Express ---
  vitalExpress?: VitalExpressInfo;
}


/**
 * Extiende la interfaz de Cita para incluir datos del paciente.
 */
export interface AppointmentWithPatient extends Appointment {
  patientName: string;
  patientEmail: string;
  patientId: string;
}
```
---
### `tailwind.config.ts`
```typescript
import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
       fontFamily: {
        sans: ["var(--font-sans)"],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
```
---
### `tsconfig.json`
```json
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```
---
### `tsconfig.scripts.json`
```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "noEmit": false
  },
  "include": [
    "scripts"
  ]
}
```
---
