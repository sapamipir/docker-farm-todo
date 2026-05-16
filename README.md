p# Farm Todo - Arquitectura de Contenedores

## Objetivo Principal

Este proyecto tiene como objetivo principal la **integración de múltiples contenedores Docker** que trabajan de manera coordinada para crear una aplicación full-stack con base de datos.

---

## Arquitectura del Proyecto

### Diagrama 1: Arquitectura de Contenedores

```mermaid
graph TD
    Usuario[Usuario] -->|Puerto 8000| Nginx[Nginx<br/>Proxy Inverso]

    Nginx -->|3000| Frontend[Frontend<br/>React<br/>Node.js]
    Nginx -->|/api| Backend[Backend<br/>FastAPI<br/>Python]

    Backend -->|27017| MongoDB[MongoDB<br/>Base de Datos]
    MongoDB -->|8081| MongoExpress[Mongo Express<br/>Admin UI]

    subgraph "Docker Network"
        Nginx
        Frontend
        Backend
        MongoDB
        MongoExpress
    end
```

### Diagrama 2: Flujo de Solicitudes

```mermaid
sequenceDiagram
    participant U as Usuario
    participant N as Nginx
    participant F as Frontend
    participant B as Backend
    participant M as MongoDB

    Note over U,N: Solicitud web<br/>puerto 8000

    U->>N: GET / (página)
    N->>F: Proxy → frontend:3000
    F-->>U: HTML/JS/CSS

    U->>N: POST /api/todos
    N->>B: Proxy → backend:3001/api/todos
    B->>M: Query MongoDB
    M-->>B: Resultado
    B-->>N: JSON Response
    N-->>U: 200 OK
```

### Diagrama 3: Red y Puertos

```mermaid
flowchart TB
    subgraph "Puertos Externos (Acceso desde host)"
        E1[Puerto 8000<br/>Nginx]
        E2[Puerto 8001<br/>Backend directo]
        E3[Puerto 3000<br/>Frontend directo]
        E4[Puerto 8081<br/>Mongo Express]
    end

    subgraph "Servicios Internos"
        NginxInt[Nginx<br/>:80]
        FrontendInt[Frontend<br/>:3000]
        BackendInt[Backend<br/>:3001]
        MongoDBInt[MongoDB<br/>:27017]
        MongoExpInt[Mongo Express<br/>:8081]
    end

    E1 --> NginxInt
    E2 --> BackendInt
    E3 --> FrontendInt
    E4 --> MongoExpInt
```

---

## Servicios y Contenedores

| Contenedor | Imagen | Puerto Externo | Puerto Interno | Descripcion |
|------------|--------|----------------|-----------------|--------------|
| **Nginx** | nginx:1.30 | 8000 | 80 | Proxy inverso y balanceador |
| **Frontend** | node:22 | 3000 | 3000 | Aplicacion React |
| **Backend** | todo-app/backend | 8001 | 3001 | API REST con FastAPI |
| **MongoDB** | mongo:7 | - | 27017 | Base de datos |
| **Mongo Express** | mongo-express | 8081 | 8081 | Interfaz administrativa |

---

## Requisitos Previos

- [Docker](https://www.docker.com/get-started) >= 20.10
- [Docker Compose](https://docs.docker.com/compose/install/) >= 1.29

Verificar instalacion:
```bash
docker --version
docker compose version
```

---

## Variables de Entorno

El proyecto utiliza un archivo `.env` en la raiz del proyecto. Para configurarlo:

1. Copiar el archivo de ejemplo:
   ```bash
   cp .env.example .env
   ```

2. Editar `.env` con las credenciales deseadas

| Variable | Descripcion | Valor de ejemplo |
|----------|-------------|------------------|
| `MONGODB_URI` | Conexion a MongoDB | `mongodb://root:YOUR_PASSWORD@mongodb:27017/todo?authSource=admin` |

**Nota:** El archivo `.env` contiene credenciales sensibles y no se sube al repositorio (esta en `.gitignore`). Usar `.env.example` como template.

---

## Instrucciones de Uso

### 0. Configuracion inicial (solo la primera vez)

```bash
# Clonar el repositorio
git clone <repositorio>
cd farm-todo

# Copiar variables de entorno
cp .env.example .env

# Instalar dependencias del frontend
cd frontend && npm install && cd ..
```

### 1. Iniciar los servicios

```bash
docker compose up -d
```

### 2. Verificar que todos los contenedores estén activos

```bash
docker compose ps
```

### 3. Acceder a la aplicación

| Servicio | URL |
|----------|-----|
| Aplicacion Principal | http://localhost:8000 |
| Backend API | http://localhost:8001/api |
| Frontend (dev) | http://localhost:3000 |
| Mongo Express | http://localhost:8081 |

### 4. Detener los servicios

```bash
docker compose down
```

### 5. Ver logs

```bash
docker compose logs -f
```

---

## Credenciales

### MongoDB
- **Usuario:** root
- **Password:** ToorOdinSon

### Mongo Express
- **Usuario:** mongoexpressuser
- **Password:** mongoexpresspass

---

## Estructura del Proyecto

```
farm-todo/
├── compose.yaml          # Configuracion de Docker Compose
├── .env.example          # Template de variables de entorno
├── .gitignore            # Archivos ignorados por Git
├── nginx/
│   └── nginx.conf        # Configuracion de Nginx
├── mongodb/
│   └── init.js           # Inicializacion de MongoDB
├── backend/
│   ├── Dockerfile
│   ├── src/
│   │   ├── server.py
│   │   └── dal.py
│   ├── requirements.txt
│   └── pyproject.toml
└── frontend/
    └── (aplicacion React)
```