# Task Manager - Kanban Board Application

Aplicación web de gestión de tareas tipo Kanban desarrollada como prueba técnica profesional.

## 🏗️ Arquitectura

Monorepositorio con backend y frontend completamente separados:

```
task-manager/
├── packages/
│   ├── backend/   (Spring Boot + MySQL)
│   └── frontend/  (React + Vite)
```

## 🛠️ Stack Tecnológico

### Backend
- **Java 17**
- **Spring Boot 4.0.1**
- **Spring Data JPA**
- **Spring Security**
- **MySQL 8.0**
- **Lombok**
- **SpringDoc OpenAPI (Swagger)**

### Frontend
- **React 18**
- **Vite 5**
- **React Router DOM**
- **Axios**
- **CSS Modules**

## 📋 Características

- ✅ Gestión de usuarios
- ✅ Gestión de proyectos con clave única (ej: `PROY`)
- ✅ Tableros Kanban por proyecto
- ✅ Columnas predefinidas (Backlog, En Progreso, Hecho)
- ✅ Tareas con ID único formato `PROY-001`
- ✅ Prioridad automática basada en fecha de vencimiento
- ✅ Auditoría de cambios de prioridad
- ✅ API REST completa
- ✅ Autenticación con Bearer Token
- ✅ Documentación Swagger

## 🚀 Instalación y Configuración

### Prerrequisitos

- Java 17 o superior
- Maven 3.6+
- Node.js 18+ y npm
- MySQL 8.0+

### 1. Configurar Base de Datos

```sql
CREATE DATABASE taskmanager;
```

**Credenciales configuradas:**
- Usuario: `root`
- Contraseña: `smmg`
- Puerto: `3306`

Si necesitas cambiar las credenciales, edita:
```
packages/backend/src/main/resources/application.properties
```

### 2. Backend - Spring Boot

```bash
cd packages/backend

# Instalar dependencias y compilar
./mvnw clean install

# Ejecutar aplicación
./mvnw spring-boot:run
```

El backend estará disponible en: `http://localhost:8080/api/v1`

**Swagger UI:** `http://localhost:8080/api/v1/swagger-ui.html`

### 3. Frontend - React + Vite

```bash
cd packages/frontend

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev
```

El frontend estará disponible en: `http://localhost:5173`

## 📁 Estructura del Proyecto

### Backend

```
backend/src/main/java/com/taskmanager/
├── domain/              # Capa de dominio
│   ├── model/           # Entidades JPA
│   ├── enums/           # Enumeraciones
│   └── repository/      # Interfaces de repositorio
│
├── application/         # Capa de aplicación
│   ├── service/         # Lógica de negocio
│   ├── dto/             # DTOs
│   │   ├── request/     # DTOs de entrada
│   │   └── response/    # DTOs de salida
│   └── mapper/          # Mappers Entity <-> DTO
│
├── infrastructure/      # Capa de infraestructura
│   ├── config/          # Configuraciones
│   ├── security/        # Seguridad
│   └── scheduler/       # Jobs programados
│
└── presentation/        # Capa de presentación
    ├── controller/      # REST Controllers
    └── exception/       # Manejo de excepciones
```

### Frontend

```
frontend/src/
├── components/          # Componentes reutilizables
├── pages/              # Páginas/Vistas
│   ├── Login.jsx
│   └── Dashboard.jsx
├── services/           # Servicios de API
│   ├── api.js          # Cliente Axios
│   └── index.js        # Servicios por entidad
├── context/            # React Context
│   └── AuthContext.jsx
├── hooks/              # Custom hooks
└── utils/              # Utilidades
```

## 🔌 API Endpoints

### Autenticación
- `POST /auth/login` - Iniciar sesión

### Usuarios
- `GET /users` - Listar usuarios
- `POST /users` - Crear usuario
- `GET /users/{id}` - Obtener usuario
- `PUT /users/{id}` - Actualizar usuario
- `DELETE /users/{id}` - Eliminar usuario
- `GET /users/{id}/tasks` - Tareas del usuario

### Proyectos
- `GET /projects` - Listar proyectos
- `POST /projects` - Crear proyecto
- `GET /projects/{id}` - Obtener proyecto
- `PUT /projects/{id}` - Actualizar proyecto
- `DELETE /projects/{id}` - Eliminar proyecto
- `GET /projects/{id}/tasks` - Tareas del proyecto
- `GET /projects/{id}/boards` - Tableros del proyecto
- `POST /projects/{id}/boards` - Crear tablero

### Tableros
- `GET /boards/{id}` - Obtener tablero
- `DELETE /boards/{id}` - Eliminar tablero

### Tareas
- `GET /tasks` - Listar tareas (con filtros)
- `POST /tasks` - Crear tarea
- `GET /tasks/{id}` - Obtener tarea
- `PUT /tasks/{id}` - Actualizar tarea
- `PATCH /tasks/{id}/move` - Mover tarea
- `DELETE /tasks/{id}` - Eliminar tarea

**Documentación completa:** Ver `implementation_plan.md`

## 🎯 Reglas de Negocio

### Prioridad Automática

Si una tarea cumple:
- Fecha de vencimiento < 24 horas
- Estado ≠ "Hecho"

Entonces:
- Prioridad → ALTA (automáticamente)
- Se registra en `TaskPriorityLog`

**Implementación:**
- Validación al crear/actualizar tareas
- Job programado cada hora

### Generación de Task ID

Formato: `{PROJECT_KEY}-{SEQUENCE}`

Ejemplos: `VENT-001`, `VENT-002`, `INV-001`

### Columnas Predefinidas

Al crear un Board, se crean automáticamente:
1. Backlog
2. En Progreso
3. Hecho

## 🧪 Testing

### Backend

```bash
cd packages/backend

# Ejecutar tests
./mvnw test

# Con cobertura
./mvnw test jacoco:report
```

### Frontend

```bash
cd packages/frontend

# Ejecutar tests (cuando estén implementados)
npm test
```

## 📝 Próximos Pasos

Ver archivo `task.md` para el plan completo de desarrollo.

**Estado actual:**
- ✅ Análisis y diseño completado
- ✅ Configuración de proyectos
- ✅ Estructura de carpetas
- ✅ Servicios frontend básicos
- ⏳ Implementación de entidades backend
- ⏳ Implementación de servicios backend
- ⏳ Implementación de controladores
- ⏳ Páginas adicionales frontend

## 📄 Documentación Adicional

- `implementation_plan.md` - Plan técnico detallado
- `task.md` - Checklist de desarrollo

## 👨‍💻 Autor

Desarrollado como prueba técnica profesional para demostrar conocimientos en:
- Arquitectura limpia
- Spring Boot
- React
- API REST
- Diseño de bases de datos
- Buenas prácticas de desarrollo

## 📜 Licencia

Este proyecto es de uso educativo y de demostración.
