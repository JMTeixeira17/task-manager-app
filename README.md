# Gestor de Tareas

Aplicación full-stack para gestión de tareas construida con React, Express.js, PostgreSQL y Prisma ORM.

## Requisitos Previos

- Node.js 18+
- Docker y Docker Compose
- npm o yarn

## Instalación

### 1. Iniciar PostgreSQL con Docker

```bash
docker-compose up -d
```

Esto iniciará PostgreSQL en el puerto 5434 con:
- Usuario: postgres
- Contraseña: postgres
- Base de datos: tasks_db

### 2. Configurar el Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

La API estará disponible en http://localhost:3001

### 3. Configurar el Frontend

```bash
cd frontend
npm install
npm run dev
```

El frontend estará disponible en http://localhost:5173

## Endpoints de la API

### Autenticación

| Método | Endpoint | Descripción | Body |
|--------|----------|-------------|------|
| POST | `/auth/register` | Registrar nuevo usuario | `{ name, email, password }` |
| POST | `/auth/login` | Iniciar sesión | `{ email, password }` |

### Tareas (Protegido - requiere token Bearer)

| Método | Endpoint | Descripción | Body |
|--------|----------|-------------|------|
| GET | `/tasks` | Listar tareas del usuario | - |
| POST | `/tasks` | Crear tarea | `{ title, description?, status?, priority? }` |
| PUT | `/tasks/:id` | Actualizar tarea | `{ title?, description?, status?, priority? }` |
| DELETE | `/tasks/:id` | Eliminar tarea | - |

### Campos de Tarea

- **status**: `PENDING` | `IN_PROGRESS` | `COMPLETED`
- **priority**: `LOW` | `MEDIUM` | `HIGH`

## Estructura del Proyecto

```
task-app/
├── docker-compose.yml
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── index.js
│       ├── middleware/
│       │   └── auth.js
│       └── routes/
│           ├── auth.js
│           └── tasks.js
└── frontend/
    └── src/
        ├── api/
        ├── components/
        ├── context/
        └── pages/
```

## Características

- Autenticación de usuarios con JWT
- Operaciones CRUD para tareas
- Filtros por estado y prioridad
- Búsqueda de tareas por título/descripción
- Indicadores visuales de prioridad
- Rutas protegidas
- Diseño responsivo
