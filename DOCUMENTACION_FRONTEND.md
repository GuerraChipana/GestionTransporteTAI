# Documentación técnica del frontend — Sistema de Transporte TAI

> **Repositorio:** `GuerraChipana/GestionTransporteTAI`  
> **Rama documentada:** `feat/sesiones-refresh-token`  
> **Revisión:** 29-11-2026  
> **Alcance:** documentación basada en la inspección estática del código versionado en esta rama. No equivale a una prueba visual completa ni a una validación del backend desplegado.

## 1. Resumen

Aplicación web de administración del Sistema de Transporte Municipal. Permite iniciar sesión con credenciales locales o Google y operar módulos de personas, vehículos, conductores, asociaciones, empadronamientos, TUC, aseguradoras, seguros vehiculares, usuarios y reportes. Incluye gestión de perfil, cambio de contraseña y visualización/revocación de sesiones por dispositivo.

La aplicación es una SPA construida con React y Vite.

## 2. Stack tecnológico

| Área | Tecnología |
|---|---|
| UI | React 19 |
| Build/dev server | Vite 8 |
| Lenguaje de componentes | JavaScript + JSX |
| Rutas | React Router DOM 7 |
| HTTP | Axios 1.13 |
| Formularios | React Hook Form |
| Iconos | lucide-react y @lucide/lab |
| Gráficos | Recharts |
| Notificaciones | Sonner |
| Estilos | Tailwind CSS 4 mediante plugin Vite |
| Autenticación Google | @react-oauth/google |
| Lint | ESLint 9 |

Scripts disponibles en `package.json`:

- `npm run dev`: servidor local Vite.
- `npm run build`: compilación de producción.
- `npm run preview`: vista previa del build.
- `npm run lint`: análisis ESLint.

## 3. Estructura del proyecto

| Ruta | Responsabilidad |
|---|---|
| `src/api/` | Instancia Axios e interceptores |
| `src/assets/` | Recursos gráficos importados |
| `src/components/auth/` | Componentes de autorización de rutas |
| `src/components/layout/` | Elementos auxiliares del layout |
| `src/components/ui/` | Componentes reutilizables de interfaz |
| `src/context/` | Contextos globales, actualmente tema |
| `src/features/` | Formularios y vistas específicas por módulo |
| `src/layouts/` | Estructura visual compartida del dashboard |
| `src/pages/` | Páginas y pantallas principales |
| `src/routes/` | Definición y protección de rutas |
| `src/services/` | Funciones de comunicación con la API |
| `src/utils/` | Utilidades como lectura de claims JWT |
| `public/` | Imágenes, logo y recursos públicos |

## 4. Inicio y navegación

- `src/main.jsx`: punto de entrada de React; monta la aplicación y proveedores globales.
- `src/App.jsx`: componente raíz.
- `src/routes/AppRouter.jsx`: declara las rutas públicas y privadas.
- `src/routes/PrivateRoute.jsx`: comprueba que exista un JWT interpretable y, cuando corresponde, que el rol del usuario esté permitido.
- `src/layouts/DashboardLayout.jsx`: estructura el dashboard, menú lateral, cabecera, menú de usuario y cierre de sesión.

Rutas principales observadas:

| Ruta | Pantalla |
|---|---|
| `/` | Inicio público |
| `/administracion-login` | Login |
| `/dashboard` | Inicio del panel |
| `/dashboard/perfil` | Perfil |
| `/dashboard/cambiar-password` | Cambio de contraseña |
| `/dashboard/sesiones` | Sesiones y dispositivos |
| `/dashboard/usuarios` | Administración de usuarios |
| `/dashboard/personas` | Personas |
| `/dashboard/vehiculos` | Vehículos |
| `/dashboard/conductores` | Conductores |
| `/dashboard/asociaciones` | Asociaciones |
| `/dashboard/empadronamientos` | Empadronamientos |
| `/dashboard/tucs` | TUC |
| `/dashboard/aseguradoras` | Aseguradoras |
| `/dashboard/vehiculos-seguros` | Seguros vehiculares |
| `/dashboard/reportes` | Dashboard estadístico y exportaciones |

Las pantallas de usuarios y reportes tienen restricciones de rol en el enrutador. Esto mejora la experiencia, pero no reemplaza la autorización obligatoria del backend.

## 5. Autenticación en el navegador

### 5.1 Login local y Google

Pantalla: `src/pages/LoginPage.jsx`  
Servicio: `src/services/auth.js`

- Login local envía correo y contraseña a `/auth/login`.
- Login Google obtiene una credencial de Google y la envía a `/auth/google`.
- La respuesta se normaliza para aceptar el envoltorio de API.
- Si se reciben ambos tokens, se guardan `token` y `refreshToken` en `localStorage`.
- Se guarda `metodoLogin` para distinguir LOCAL/GOOGLE y se navega al dashboard.

### 5.2 Lectura del JWT

`src/utils/tokenUtils.js` decodifica el payload JWT en el cliente para mostrar identificador, correo, rol, nombre, apellidos, foto y fechas. Esta decodificación no verifica la firma; solo interpreta claims. La autorización real debe seguir realizándose en el backend.

### 5.3 Renovación automática

`src/api/axiosInstance.js` configura una instancia Axios con:
- URL base desde `VITE_API_URL`.
- Interceptor de petición que adjunta `Authorization: Bearer <token>`.
- Interceptor de respuesta que, ante 401 de una petición protegida, intenta `POST /auth/refresh`.
- Una promesa compartida (`refreshPromise`) para que peticiones concurrentes reutilicen una misma renovación en curso.
- Actualización de ambos tokens tras la rotación.
- Reintento de la petición original una sola vez.
- Limpieza de credenciales y redirección al login si la renovación falla.

Los endpoints de login, Google y refresh se excluyen del intento automático de renovación para evitar bucles.

### 5.4 Cierre de sesión

`src/services/auth.js` expone `LogoutCurrentSession`, que llama a `DELETE /sesiones/actual`. El layout limpia tokens, método de login, identificador de sesión y sessionStorage, y redirige al login incluso si el servidor no pudo completar la revocación.

## 6. Gestión de sesiones y dispositivos

Archivos:
- `src/pages/dashboard/Sesiones.jsx`
- `src/services/sesiones.js`
- `src/layouts/DashboardLayout.jsx`

Servicio:
- `listarSesiones()`: GET `/sesiones`.
- `revocarSesion(sessionId)`: DELETE `/sesiones/{sessionId}`.
- `revocarOtrasSesiones()`: DELETE `/sesiones/otras`.

La página de sesiones presenta:
- lista de dispositivos registrados;
- tipo de dispositivo, navegador y sistema operativo;
- dirección IP cuando el backend la devuelve;
- fecha de inicio y última actividad;
- identificación visual de la sesión actual;
- acción para cerrar una sesión remota;
- acción para cerrar las demás sesiones;
- estados de carga y notificaciones.

La identificación del dispositivo actual utiliza primero una marca explícita del backend si existe y luego el identificador de sesión disponible en el JWT/almacenamiento local. La pantalla también contempla el caso en que solo hay una sesión activa para evitar mostrarla como un dispositivo remoto.

La información de dispositivo depende del User-Agent que interpreta el backend; no es una huella de hardware. La dirección IP también puede corresponder a un proxy.

## 7. Módulos de negocio y componentes

Las páginas del dashboard coordinan carga de datos, filtros, paginación, modales y acciones. Los componentes de formulario/detalle se agrupan bajo `src/features`.

| Módulo | Página | Componentes característicos |
|---|---|---|
| Aseguradoras | `pages/dashboard/Aseguradoras.jsx` | `features/aseguradoras/ModalAseguradora.jsx` |
| Asociaciones | `pages/dashboard/Asociaciones.jsx` | `features/asocicaciones/ModalAsociacion.jsx` |
| Conductores | `pages/dashboard/Conductores.jsx` | `ModalConductor.jsx`, `ModalVerConductor.jsx` |
| Empadronamientos | `pages/dashboard/Empadronamientos.jsx` | `ModalEmpadronamiento.jsx`, `ModalVerEmpadronamiento.jsx` |
| Personas | `pages/dashboard/Personas.jsx` | `ModalPersona.jsx`, `ModalVerPersona.jsx` |
| TUC | `pages/dashboard/Tucs.jsx` | `AutocompleteSelect.jsx`, `ModalTuc.jsx`, `ModalVerTuc.jsx` |
| Usuarios | `pages/dashboard/Usuarios.jsx` | `ModalUsuario.jsx`, `ModalEstadoUsuario.jsx` |
| Vehículos | `pages/dashboard/Vehiculos.jsx` | `ModalVehiculo.jsx`, `ModalVerVehiculo.jsx` |
| Seguros | `pages/dashboard/VehiculosSeguros.jsx` | `ModalVehiculoSeguro.jsx`, `ModalVerVehiculoSeguro.jsx` |
| Reportes | `pages/dashboard/Reportes.jsx` | Gráficos Recharts y descarga de Excel |
| Perfil | `pages/dashboard/perfil/Perfil.jsx` | Vista de datos de cuenta |
| Contraseña | `pages/dashboard/perfil/Password.jsx` | Cambio de credenciales |

Componentes reutilizables:
- `ModalCambioEstado.jsx`: confirmación/cambio de estado.
- `SelectBuscador.jsx`: selector con búsqueda.
- `TablePagination.jsx`: controles de paginación.
- `TableToolbar.jsx`: barra de acciones/filtros.
- `RoleGuard.jsx`: guard de rol reutilizable.
- `ThemeContext.jsx`: estado y alternancia de tema.

## 8. Servicios HTTP

Los servicios de `src/services/` separan las llamadas a la API de las pantallas:

| Servicio | Responsabilidad |
|---|---|
| `auth.js` | Login local, Google y cierre de sesión actual |
| `sesiones.js` | Listado y revocación de sesiones |
| `aseguradoraService.js` | Operaciones de aseguradoras |
| `asociacionService.js` | Operaciones de asociaciones |
| `busquedaService.js` | Búsquedas del sistema |
| `conductorService.js` | Operaciones de conductores |
| `empadronamientoService.js` | Operaciones de empadronamientos |
| `personaService.js` | Operaciones de personas |
| `reporteService.js` | Resumen de dashboard y descarga Excel |
| `tucService.js` | Operaciones de TUC |
| `usuarioService.js` | Operaciones de usuarios |
| `vehiculoService.js` | Operaciones de vehículos |
| `vehiculoSeguroService.js` | Operaciones de seguros vehiculares |
| `downloadQueue.js` | Utilidad de cola de descargas |

La mayoría de los servicios de dominio usan la instancia compartida de Axios para heredar autenticación e interceptores.

## 9. Estilos y experiencia de usuario

- Tailwind CSS se utiliza para componer layouts, formularios, tablas, estados y responsive design.
- Lucide aporta iconografía.
- Sonner presenta mensajes de éxito/error.
- Recharts presenta visualizaciones del módulo de reportes.
- `src/index.css` contiene estilos globales.
- `ThemeContext` gestiona el tema claro/oscuro en las vistas que lo consumen.
- Los recursos de marca se encuentran en `public/` y `src/assets/`.

## 10. Variables de entorno

Variable principal observada:

```env
VITE_API_URL=https://<host-del-backend>/api
```

El valor debe apuntar al prefijo API del backend. No se debe escribir una URL productiva sensible ni credenciales en el repositorio. La configuración de Google OAuth también debe coincidir con el Client ID aceptado por el backend y con los dominios autorizados en Google Cloud.

## 11. Ejecución local

Requisitos: Node.js compatible con la versión de Vite del proyecto y npm.

```bash
npm install
npm run dev
```

Compilación y revisión:

```bash
npm run lint
npm run build
npm run preview
```

Configurar `.env` con `VITE_API_URL` antes de iniciar o compilar.

## 12. Flujo de datos resumido

1. El usuario entra a la ruta de login.
2. Login local o Google se comunica con el backend.
3. El frontend guarda access token y refresh token.
4. Las rutas privadas leen claims del access token para mostrar la interfaz y comprobar existencia de sesión.
5. Axios añade el bearer token a las peticiones protegidas.
6. Si una petición recibe 401, Axios intenta renovar tokens y repetirla una vez.
7. El backend devuelve los datos y el frontend actualiza páginas, tablas, modales o reportes.
8. El usuario puede consultar dispositivos y revocar sesiones desde el módulo de sesiones.
9. Al cerrar sesión, se solicita revocar la sesión actual y se limpian las credenciales locales.

## 13. Consideraciones de seguridad y mantenimiento

- El contenido del JWT decodificado en el navegador no es una prueba de autenticidad; nunca usarlo como única barrera de autorización.
- Access y refresh tokens están actualmente en `localStorage`; valorar en una iteración posterior el uso de refresh token en cookie HttpOnly/Secure/SameSite y una estrategia compatible con CSRF.
- No imprimir tokens, contraseñas ni respuestas sensibles en consola.
- Mantener sincronizados nombres de rutas, endpoints y DTOs con el backend.
- Evitar duplicar interceptores o crear instancias Axios paralelas para endpoints protegidos.
- Conservar el bloqueo de reintento para prevenir bucles de renovación.
- Probar el cierre de sesión cuando el backend no esté disponible.
- Ejecutar `npm run lint` y `npm run build` antes de integrar cambios.
- Revisar el responsive design en resoluciones móviles y de escritorio.

## 14. Límites de esta documentación

Se inspeccionó el código de la rama indicada en GitHub. No se ejecutó el proyecto, no se validó el build en un entorno local, no se probaron los flujos contra el backend productivo y no se comprobó la configuración real del hosting. Los comportamientos descritos son los implementados/observados en el código fuente de esa rama.
