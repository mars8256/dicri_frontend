# Sistema de Gestión de Evidencias - DICRI

## 📋 Descripción del Proyecto

Sistema de gestión de expedientes y evidencias para la Dirección de Investigación Criminal (DICRI), desarrollado con arquitectura de contenedores Docker, que permite:

- ✅ Registro y gestión de expedientes criminales
- ✅ Administración de evidencias/indicios por expediente
- ✅ Sistema de revisión y aprobación por coordinadores
- ✅ Generación de reportes y estadísticas
- ✅ Gestión de usuarios con control de roles

## 🏗️ Arquitectura del Sistema

### Stack Tecnológico

**Frontend:**
- React 19.2.0
- React Router DOM 7.9.6
- Axios 1.13.2
- CSS3 personalizado

**Backend:**
- Node.js con Express
- JWT para autenticación
- Bcrypt para hash de contraseñas
- CORS configurado

**Base de Datos:**
- Microsoft SQL Server 2019

**Infraestructura:**
- Docker & Docker Compose
- Nginx (proxy reverso y servidor estático)

## 👥 Roles del Sistema

### 1. Administrador (Rol 1)
- Gestión completa de usuarios
- Acceso a todos los módulos del sistema
- Puede crear/editar/desactivar usuarios
- Gestión de expedientes y evidencias
- Revisión de expedientes
- Generación de reportes

### 2. Técnico (Rol 2)
- Creación y gestión de expedientes
- Registro de evidencias/indicios
- Envío de expedientes a revisión
- Visualización de reportes

### 3. Coordinador (Rol 3)
- Revisión de expedientes en estado "En Revisión"
- Aprobación o rechazo de expedientes
- Debe justificar rechazos
- Visualización de reportes

## 📱 Módulos del Sistema

### 1. Login y Autenticación
- Pantalla de inicio de sesión
- Validación con JWT
- Token almacenado en localStorage
- Redirección automática según rol

### 2. Dashboard
- Menú principal con módulos según rol
- Información del usuario logueado
- Navegación intuitiva con cards

### 3. Gestión de Usuarios (Solo Administradores)
**Archivo:** `src/pages/Usuarios.js`
**Funcionalidades:**
- Listar todos los usuarios
- Crear nuevos usuarios
- Editar usuarios existentes
- Desactivar usuarios (borrado lógico)
- Filtros por rol y estado
- Validación de campos requeridos

**Endpoints utilizados:**
```javascript
GET    /api/usuarios          // Listar todos
GET    /api/usuarios?id=X     // Obtener por ID
POST   /api/usuarios          // Crear/Actualizar
DELETE /api/usuarios/:id      // Desactivar
```

### 4. Gestión de Expedientes
**Archivo:** `src/pages/Expedientes.js`
**Funcionalidades:**
- Vista en grid de expedientes
- Crear nuevo expediente
- Asignar técnico responsable
- Estados: Borrador, En Revisión, Aprobado, Rechazado
- Navegación al detalle del expediente

**Endpoints utilizados:**
```javascript
GET  /api/expedientes           // Listar todos
GET  /api/expedientes?id=X      // Obtener por ID
POST /api/expedientes           // Crear
PUT  /api/expedientes/:id       // Actualizar
```

### 5. Detalle de Expediente y Evidencias
**Archivo:** `src/pages/ExpedienteDetalle.js`
**Funcionalidades:**
- Ver información completa del expediente
- Gestión de evidencias/indicios:
  - Agregar nueva evidencia
  - Editar evidencia existente
  - Eliminar evidencia (borrado lógico)
- Enviar expediente a revisión
- No permite edición si está aprobado

**Endpoints utilizados:**
```javascript
GET    /api/evidencias?idExpediente=X    // Listar por expediente
POST   /api/evidencias                   // Crear
PUT    /api/evidencias/:id               // Actualizar
DELETE /api/evidencias/:id               // Eliminar
```

### 6. Revisión de Expedientes (Coordinadores)
**Archivo:** `src/pages/Revisiones.js`
**Funcionalidades:**
- Listar expedientes en estado "En Revisión"
- Revisar información del expediente
- Aprobar expediente
- Rechazar expediente (con justificación obligatoria)
- Al aprobar/rechazar se crea registro de revisión
- Actualiza estado del expediente automáticamente

**Endpoints utilizados:**
```javascript
GET  /api/expedientes              // Filtrar en revisión
POST /api/revisiones               // Crear revisión
PUT  /api/expedientes/:id          // Actualizar estado
```

### 7. Reportes y Estadísticas
**Archivo:** `src/pages/Reportes.js`
**Funcionalidades:**
- Tarjetas con estadísticas generales
- Filtros por fecha (inicio/fin)
- Filtro por estado del expediente
- Tabla con resultados filtrados
- Exportación a CSV
- Visualización de:
  - Total de expedientes
  - Cantidad por estado
  - Información del técnico
  - Fechas de registro y actualización

## 🔐 Seguridad Implementada

### Autenticación JWT
```javascript
// Token generado en login
const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

// Middleware de autenticación
const authMiddleware = (req, res, next) => {
    const token = req.header('Authorization').replace('Bearer ', '');
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
};
```

### Hash de Contraseñas
```javascript
const salt = await bcrypt.genSalt(10);
const hashedPassword = await bcrypt.hash(Password, salt);
```

### Rutas Protegidas
```javascript
<ProtectedRoute 
    element={Usuarios} 
    allowedRoles={[1]}  // Solo administradores
/>
```

### CORS Configurado
```javascript
const corsOptions = {
    origin: ['http://localhost', 'http://localhost:3000'],
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization']
};
```

## 🐳 Configuración Docker

### docker-compose.yml
```yaml
services:
  db:
    image: mcr.microsoft.com/mssql/server:2019-latest
    ports: ["1433:1433"]
    
  api:
    build: ./backend
    ports: ["5000:5000"]
    depends_on: [db]
    
  frontend:
    build: ./frontend
    ports: ["80:80"]
    depends_on: [api]
```

### Nginx Configuration (Proxy Reverso)
```nginx
location /api/ {
    proxy_pass http://api:5000/api/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}
```

## 🚀 Cómo Ejecutar el Proyecto

### Prerrequisitos
- Docker Desktop instalado
- Git

### Pasos de Instalación

1. **Clonar el repositorio**
```powershell
git clone <url-repositorio>
cd dicri-gestion-evidencia
```

2. **Configurar variables de entorno**
```powershell
# Frontend/.env.production
REACT_APP_API_URL=/api/auth

# Backend (en docker-compose.yml)
DB_HOST=db
DB_USER=SA
DB_PASSWORD=PasswordSeguro123!
DB_NAME=DICRIDB
```

3. **Levantar los contenedores**
```powershell
docker-compose up -d
```

4. **Verificar que los contenedores estén corriendo**
```powershell
docker-compose ps
```

5. **Acceder a la aplicación**
- Frontend: http://localhost
- Backend API: http://localhost:5000/api
- Base de datos: localhost:1433

### Detener el Sistema
```powershell
docker-compose down
```

### Reconstruir Imágenes
```powershell
docker-compose build
docker-compose up -d
```

## 📊 Estructura del Proyecto

```
dicri-gestion-evidencia/
├── backend/
│   ├── server.js           # Servidor Express con endpoints
│   ├── db.js              # Configuración de BD
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── public/
│   │   ├── nginx.conf     # Configuración Nginx
│   │   └── index.html
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.js      # Contexto de autenticación
│   │   ├── pages/
│   │   │   ├── LoginPage.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Usuarios.js
│   │   │   ├── Expedientes.js
│   │   │   ├── ExpedienteDetalle.js
│   │   │   ├── Revisiones.js
│   │   │   └── Reportes.js
│   │   ├── router/
│   │   │   └── AppRouter.js        # Rutas protegidas
│   │   ├── services/
│   │   │   └── api.js             # Cliente HTTP con Axios
│   │   └── styles/                # CSS de cada componente
│   ├── package.json
│   ├── Dockerfile
│   └── .env.production
├── db-scripts/
│   └── init.sql           # Scripts de inicialización
└── docker-compose.yml
```

## 📝 Endpoints de la API

### Autenticación
- `POST /api/auth/login` - Iniciar sesión

### Usuarios
- `GET /api/usuarios` - Listar usuarios
- `GET /api/usuarios?id=X` - Obtener usuario por ID
- `POST /api/usuarios` - Crear/Actualizar usuario
- `DELETE /api/usuarios/:id` - Desactivar usuario

### Expedientes
- `GET /api/expedientes` - Listar expedientes
- `GET /api/expedientes?id=X` - Obtener expediente por ID
- `POST /api/expedientes` - Crear expediente
- `PUT /api/expedientes/:id` - Actualizar expediente

### Evidencias
- `GET /api/evidencias?idExpediente=X` - Listar por expediente
- `GET /api/evidencias?incluirInactivos=true` - Incluir eliminadas
- `POST /api/evidencias` - Crear evidencia
- `PUT /api/evidencias/:id` - Actualizar evidencia
- `DELETE /api/evidencias/:id` - Eliminar evidencia (lógico)

### Revisiones
- `GET /api/revisiones?idExpediente=X` - Listar por expediente
- `POST /api/revisiones` - Crear revisión
- `PUT /api/revisiones/:id` - Actualizar revisión

## 🎨 Diseño UI/UX

### Paleta de Colores
- Primario: #667eea (Púrpura)
- Secundario: #764ba2 (Morado)
- Success: #28a745 (Verde)
- Warning: #ffc107 (Amarillo)
- Danger: #dc3545 (Rojo)
- Info: #17a2b8 (Cyan)

### Componentes Reutilizables
- Modales responsivos
- Tarjetas (Cards) con hover effects
- Tablas con paginación visual
- Badges de estado
- Botones con estados (loading, disabled)
- Formularios validados

## 🔄 Flujo de Trabajo

### Proceso de Gestión de Expedientes

1. **Técnico crea expediente**
   - Estado inicial: "Borrador"
   - Asigna técnico responsable

2. **Técnico agrega evidencias/indicios**
   - Registra tipo de archivo
   - Describe ubicación o características

3. **Técnico envía a revisión**
   - Cambia estado a "En Revisión"
   - Ya no puede editar evidencias

4. **Coordinador revisa**
   - Puede aprobar o rechazar
   - Si rechaza, debe justificar

5. **Estados finales**
   - **Aprobado**: Expediente cerrado
   - **Rechazado**: Técnico debe corregir

## 🧪 Testing

### Pruebas Recomendadas

**Login:**
- Usuario: admin / Password: admin123 (Administrador)
- Usuario: tecnico1 / Password: tecnico123 (Técnico)
- Usuario: coord1 / Password: coord123 (Coordinador)

**Flujo Completo:**
1. Login como técnico
2. Crear expediente
3. Agregar 2-3 evidencias
4. Enviar a revisión
5. Logout
6. Login como coordinador
7. Revisar y aprobar/rechazar
8. Login como administrador
9. Ver reportes

## 📈 Mejoras Futuras

- [ ] Upload de archivos físicos (imágenes, PDFs)
- [ ] Notificaciones en tiempo real
- [ ] Historial de cambios (auditoría)
- [ ] Búsqueda avanzada con filtros múltiples
- [ ] Exportación a PDF de expedientes
- [ ] Dashboard con gráficas (Chart.js)
- [ ] Paginación en tablas
- [ ] Ordenamiento de columnas
- [ ] Firma digital de aprobaciones

## 👨‍💻 Autor

**Proyecto de Prueba Técnica - DICRI**
Fecha: Noviembre 2025

## 📄 Licencia

Proyecto educativo para evaluación técnica.
