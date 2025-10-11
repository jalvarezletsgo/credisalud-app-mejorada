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

                                                                        ### **Niveles y Beneficios**

| Nivel                 | Rango de Puntos | Color del Pulso | Beneficios Clave                                                                        |
| --------------------- | --------------- | --------------- | --------------------------------------------------------------------------------------- |
| **Nuevo Amigo**       | 0 - 199         | ⚪️ Gris (Tenue) | Acceso al marketplace, agendamiento y financiamiento básico con condiciones estándar.     |
| **Miembro Confiable** | 200 - 499       | 🟢 Verde (Estable) | Pequeño descuento en comisiones, acceso prioritario a promociones.                      |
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
                                                                                                                    
