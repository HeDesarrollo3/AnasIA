# InmunoAI - Guía de Instalación y Configuración

## Tabla de Contenidos

1. [Requisitos Previos](#requisitos-previos)
2. [Instalación de Herramientas Base](#instalación-de-herramientas-base)
3. [Configuración de SQL Server](#configuración-de-sql-server)
4. [Configuración del Backend API (NestJS)](#configuración-del-backend-api-nestjs)
5. [Configuración del Microservicio de Predicción (FastAPI)](#configuración-del-microservicio-de-predicción-fastapi)
6. [Configuración del Frontend (React)](#configuración-del-frontend-react)
7. [Ejecución del Sistema Completo](#ejecución-del-sistema-completo)
8. [Verificación de Funcionamiento](#verificación-de-funcionamiento)
9. [Solución de Problemas Comunes](#solución-de-problemas-comunes)

---

## Requisitos Previos

### Software Requerido

- **Node.js**: v22.16.0
- **npm**: v10.9.2
- **Python**: v3.13.3
- **pipenv**: v2024.4.1
- **SQL Server**: 2014 o superior
- **Git**: Para clonar el repositorio

### Hardware Recomendado

- **RAM**: Mínimo 8 GB (recomendado 16 GB para el modelo de predicción)
- **Disco**: 10 GB libres
- **Procesador**: Multi-core (el modelo de predicción se beneficia de GPU CUDA si está disponible)

---

## Instalación de Herramientas Base

### 1. Node.js y npm

**Descargar Node.js v22.16.0:**

1. Ir a https://nodejs.org/
2. Descargar la versión v22.16.0 (LTS recomendado)
3. Ejecutar el instalador
4. Verificar instalación:
   ```powershell
   node --version  # Debe mostrar v22.16.0
   npm --version   # Debe mostrar v10.9.2
   ```

### 2. Python 3.13.3

**Descargar Python:**

1. Ir a https://www.python.org/downloads/
2. Descargar Python 3.13.3
3. **IMPORTANTE**: Durante la instalación, marcar "Add Python to PATH"
4. Verificar instalación:
   ```powershell
   python --version  # Debe mostrar Python 3.13.3
   ```

### 3. Pipenv

**Instalar pipenv globalmente:**

```powershell
pip install pipenv==2024.4.1
```

Verificar instalación:

```powershell
pipenv --version  # Debe mostrar pipenv, version 2024.4.1
```

### 4. Git

**Descargar Git:**

1. Ir a https://git-scm.com/download/win
2. Descargar e instalar
3. Configurar usuario (opcional):
   ```powershell
   git config --global user.name "Tu Nombre"
   git config --global user.email "tu@email.com"
   ```

---

## Configuración de SQL Server

### 1. Instalación de SQL Server 2014

Si no tienes SQL Server 2014 instalado:

1. Descargar SQL Server 2014 Express o superior
2. Durante la instalación, habilitar:
   - Motor de base de datos
   - Autenticación mixta (Windows y SQL Server)

### 2. Habilitar TCP/IP en SQL Server

**Abrir SQL Server Configuration Manager:**

1. Buscar "SQL Server Configuration Manager" en el menú inicio
2. Ir a: SQL Server Network Configuration → Protocols for [INSTANCIA]
3. Hacer clic derecho en "TCP/IP" → Habilitar
4. Hacer clic derecho en "TCP/IP" → Properties
5. En la pestaña "IP Addresses", buscar la sección "IPAll"
6. Configurar:
   - TCP Port: `1433`
7. Reiniciar el servicio de SQL Server:
   - SQL Server Services → SQL Server ([INSTANCIA]) → Clic derecho → Restart

### 3. Crear Base de Datos y Usuario

**Abrir SQL Server Management Studio (SSMS) o ejecutar estos comandos:**

```sql
-- Crear la base de datos
CREATE DATABASE InmunoAI;
GO

-- Crear login y usuario
USE [master];
GO

CREATE LOGIN [InmunoAI] WITH PASSWORD = 'Hola12345678';
GO

USE [InmunoAI];
GO

CREATE USER [InmunoAI] FOR LOGIN [InmunoAI];
GO

-- Dar permisos completos al usuario
ALTER ROLE db_owner ADD MEMBER [InmunoAI];
GO
```

### 4. Verificar Conectividad

**La conectividad se verificará automáticamente cuando inicies el backend API.** El backend utiliza la configuración de TypeORM que se conectará a la base de datos al iniciar.

Si quieres verificar manualmente, puedes usar SQL Server Management Studio (SSMS) para conectarte con las credenciales:

- **Server**: localhost,1433
- **Autenticación**: SQL Server Authentication
- **Usuario**: InmunoAI
- **Contraseña**: Hola12345678
- **Base de datos**: InmunoAI

---

## Configuración del Backend API (NestJS)

### 1. Clonar el Repositorio	

```powershell
# Navegar a la carpeta donde quieres clonar el proyecto
cd C:\carpeta

# Clonar el repositorio
git clone https://github.com/SistemasHE/modhel-app.git

# Entrar a la carpeta del proyecto
cd modhel-app
```

### 2. Configurar Variables de Entorno

**Crear archivo `.env` en la carpeta `api`:**

```powershell
cd api
Copy-Item .env.example .env
```

**Editar el archivo `.env` con estos valores exactos:**

```bash
# ========================================
# CONFIGURACIÓN DEL API (Backend)
# ========================================

# Puerto de la aplicación API
PORT=8001

# URL base de la API (para construcción de URLs en respuestas)
API_BASE_URL=http://localhost:8001

# JWT Configuration
JWT_SECRET=7k9m2p5s8v1b4n7q0t3w6z9c2f5h8k1n4p7r0u3x6a9d2g5j8m1q4t7w0z3c6f9i2l5o8r1u4x7a0e3h6k9n2q5t8w1z4c7f0i3l6o9r2u5x8a1d4g7j0m3p6s9v2y5b8e1h4k7n0q3t6w9z2c5f8i1l4o7r0u3x6a9d2g7j0m3p6s9v2y5b8e1h4k7n0q3t6w9z2c5f8i1l4o7r0u3x6a9d2g5j8m1q4t7w0z3c6f9i2l5o8r1u4x7a0d3g6j9m2p5s8v1b4e7h0k3n6q9t2w5z8c1f4i7l0o3r6u9x2a5d8g1j4m7p0s3v6y9b2e5h8k1n4q7t0w3z6c9f2i5l8o1r4u7x0a3d6g9j2m5p8s1v4y7b0e3h6k9n2q5t8w1z4c7f0i3l6o9r2u5x8a1d4g7j0m3p6s9v2y5b8e1h4k7n0q3t6w9z2c5f8i1l4o7r0u3x6a9d2g5j8m1q4t7w0z3c6f9i2l5o8r1u4
JWT_ACCESS_EXPIRATION=40m
JWT_REFRESH_EXPIRATION=2h

# Database Configuration - SQL Server
DB_HOST=localhost
DB_PORT=1433
DB_USERNAME=InmunoAI
DB_PASSWORD=Hola12345678
DB_NAME=InmunoAI

# Configuración del entorno
NODE_ENV=development

# Configuración de logging
LOG_LEVEL=debug

# URL del frontend para CORS
FRONTEND_URL=http://localhost:3000
```

### 3. Instalar Dependencias

**Dentro de la carpeta `api`:**

```powershell
npm install
```

**Dependencias principales instaladas:**

- NestJS v11.0.1 (Framework backend)
- TypeORM v0.3.26 (ORM para SQL Server)
- mssql v11.0.1 (Driver SQL Server)
- bcrypt v6.0.0 (Encriptación de contraseñas)
- JWT v11.0.0 (Autenticación)
- class-validator v0.14.2 (Validación de DTOs)
- class-transformer v0.5.1 (Transformación de datos)

### 4. Crear Tablas de Base de Datos

TypeORM creará automáticamente las tablas al iniciar la aplicación en modo desarrollo gracias a la configuración `synchronize: true`.

**Las entidades que se crearán son:**

- `Users` - Usuarios del sistema
- `Patients` - Información de pacientes
- `Results` - Resultados de exámenes
- `Predictions` - Predicciones del modelo
- `CorrectedResults` - Correcciones manuales
- `Traceabilities` - Trazabilidad de acciones
- `BlacklistedTokens` - Tokens JWT invalidados

### 5. Crear Usuario Administrador

Existen dos formas de crear el usuario administrador inicial:

#### Opción 1: Usando el Script de Node.js (Recomendado)

Este script utiliza el servicio de usuarios de NestJS, por lo que hashea automáticamente la contraseña y aplica todas las validaciones.

**1. Editar el archivo `api/src/scripts/create-admin-user.ts`:**

Modificar los datos del usuario administrador en el objeto `adminUserData`:

```typescript
const adminUserData = {
  username: 'admin',                      // Nombre de usuario para login
  email: 'admin@example.com',             // Email del administrador
  password: 'ChangeThisPassword123',      // Contraseña (será hasheada automáticamente)
  fullName: 'Nombre del Administrador',   // Nombre completo
  professionalCard: '123456789',          // Tarjeta profesional
  role: UserRole.ADMIN,                   // Rol (mantener como ADMIN)
  isActive: true,                         // Estado activo (mantener true)
};
```

**2. Ejecutar el script:**

```powershell
npm run seed:admin
```

Si el usuario ya existe, el script lo detectará y no creará un duplicado.

#### Opción 2: Ejecutar Consulta SQL Directamente

Si prefieres crear el usuario directamente en SQL Server Management Studio (SSMS):

```sql
USE InmunoAI;
GO

INSERT INTO Users (
    username,
    password,
    fullName,
    email,
    professionalCard,
    role,
    isActive,
    dateJoined
)
VALUES (
    'admin',                                                              -- username
    '$2b$10$iXrQj3qjNdTZj79Bpnsl..9ROwF0W3o.gkETSWv1m74LvdEwMCtyW',      -- password hasheada (ejemplo)
    'Nombre del Administrador',                                           -- fullName
    'admin@example.com',                                                  -- email
    '123456789',                                                          -- professionalCard
    'ADMIN',                                                              -- role
    1,                                                                    -- isActive (1 = true)
    GETDATE()                                                             -- dateJoined (fecha actual)
);
GO
```

**IMPORTANTE**:

- Reemplaza los valores con los datos del administrador que deseas crear
- La contraseña debe estar hasheada con bcrypt antes de insertarla
- Para generar un hash bcrypt, puedes usar herramientas online o ejecutar código con la librería bcrypt

### 6. Ejecutar la API

```powershell
npm run start:dev
```

La API estará disponible en: **http://localhost:8001**

**Verificar que está funcionando:**

**Revisar la consola del servidor:**

Debe mostrar:

```

Application is running on port 8001

Timezone: America/Bogota
```

---

## Configuración del Microservicio de Predicción (FastAPI)

### 1. Navegar a la Carpeta

```powershell
cd api-predictor
```

### 2. Configurar Variables de Entorno

**Crear archivo `.env`:**

```powershell
Copy-Item .env.example .env
```

**Contenido del archivo `.env`:**

```bash
# Configuración de API Keys
API_KEYS=INMUNOAI_API_KEY_0gRV85ojQJL8vJD9lhBw3um2eCHTxUM1cxGjjtpKKtE

# Configuración de la aplicación
APP_NAME="InmunoAI Prediction API"
DEBUG=true

# Configuración de clasificación jerárquica
ENABLE_HIERARCHICAL_CLASSIFICATION=true

# Thresholds por nivel de clasificación (valores entre 0 y 1)
THRESHOLD_GENERAL=0.85
THRESHOLD_COMPETENT=0.80
THRESHOLD_EXPERT=0.75
```

### 3. Crear Entorno Virtual e Instalar Dependencias

**Instalar dependencias con pipenv:**

```powershell
pipenv install
```

**Dependencias principales instaladas:**

- FastAPI (Framework web para API)
- Uvicorn (Servidor ASGI)
- PyTorch (Framework de Deep Learning)
- torchvision (Utilidades de visión computacional)
- Ultralytics (YOLOv8)
- OpenCV (Procesamiento de imágenes)
- NumPy (Operaciones numéricas)
- Pillow (Manipulación de imágenes)
- Pydantic-settings (Configuración)

**NOTA**: La instalación puede tardar varios minutos, especialmente PyTorch que es un paquete grande.

### 4. Verificar Modelos de Predicción

**Los modelos deben estar en la carpeta `models/`:**

```
api-predictor/
  models/
    best_general.pt
    best_cytoplasmic_competent.pt
    best_cytoplasmic_speckled_expert.pt
    best_mitotic_expert.pt
    best_nuclear_competent.pt
    best_nucleolar_expert.pt
```

**Los modelos ya están incluidos en el repositorio** en la carpeta `api-predictor/models/`. Si por alguna razón no están presentes, verificar que se clonó correctamente el repositorio.

### 5. Ejecutar el Microservicio

**Activar entorno virtual y ejecutar:**

```powershell
pipenv run python main.py
```

El microservicio estará disponible en: **http://localhost:8000**

## Configuración del Frontend (React)

### 1. Navegar a la Carpeta

```powershell
cd frontend
```

### 2. Configurar Variables de Entorno

**Crear archivo `.env`:**

```powershell
Copy-Item .env.example .env
```

**Contenido del archivo `.env`:**

```bash
# ========================================
# CONFIGURACIÓN DEL FRONTEND
# ========================================

# Puerto del frontend
PORT=3000

# URL base de la API para el frontend
REACT_APP_API_BASE_URL=http://localhost:8001/api/v1

# Configuraciones adicionales del frontend
REACT_APP_APP_NAME=Inmuno-AI
REACT_APP_VERSION=1.0.0

# URL del backend para desarrollo
REACT_APP_BACKEND_URL=http://localhost:8001

# API de predicción
REACT_APP_PREDICTION_API_URL=http://localhost:8000/api/v1
REACT_APP_API_KEY=INMUNOAI_API_KEY_0gRV85ojQJL8vJD9lhBw3um2eCHTxUM1cxGjjtpKKtE
```

### 3. Instalar Dependencias

```powershell
npm install
```

**Dependencias principales instaladas:**

- React v19.1.1 (Framework UI)
- React Router v7.8.2 (Enrutamiento)
- Axios v1.11.0 (Cliente HTTP)
- Chart.js v4.5.0 (Gráficos)
- Recharts v3.2.1 (Gráficos avanzados)
- Lucide React v0.542.0 (Iconos)
- TailwindCSS v3.3.3 (Estilos)

### 4. Ejecutar el Frontend

```powershell
npm start
```

El frontend estará disponible en: **http://localhost:3000**

**Se abrirá automáticamente el navegador con la pantalla de login.**

---

### Puertos Utilizados

- **3000**: Frontend React
- **8000**: Microservicio de Predicción (FastAPI)
- **8001**: Backend API (NestJS)
- **1433**: SQL Server

**Verificar que estos puertos estén disponibles antes de iniciar.**

---

## Solución de Problemas Comunes

### Error: "Cannot connect to SQL Server"

**Causas posibles:**

1. SQL Server no está corriendo

   - Solución: Iniciar el servicio de SQL Server desde Services (services.msc)
2. TCP/IP no está habilitado

   - Solución: Seguir los pasos de [Habilitar TCP/IP](#2-habilitar-tcpip-en-sql-server)
3. Firewall bloqueando el puerto 1433

   - Solución: Agregar regla de firewall:

   ```powershell
   New-NetFirewallRule -DisplayName "SQL Server" -Direction Inbound -LocalPort 1433 -Protocol TCP -Action Allow
   ```
4. Credenciales incorrectas

   - Solución: Verificar usuario `InmunoAI` y contraseña `Hola12345678` en SQL Server

### Error: "Port 3000/8000/8001 already in use"

**Solución:**

1. Identificar proceso usando el puerto:

   ```powershell
   netstat -ano | findstr :3000
   ```
2. Terminar el proceso (usar el PID de la columna final):

   ```powershell
   taskkill /PID [PID] /F
   ```
3. O cambiar el puerto en el archivo `.env` correspondiente

## Información Adicional

### Estructura del Proyecto

```
modhel-app/
├── api/                    # Backend NestJS (Puerto 8001)
│   ├── src/
│   │   ├── modules/       # Módulos funcionales
│   │   ├── entities/      # Entidades de base de datos
│   │   └── DTOs/          # Data Transfer Objects
│   └── uploads/           # Archivos subidos
├── api-predictor/         # Microservicio FastAPI (Puerto 8000)
│   ├── app/
│   │   ├── routers/       # Endpoints
│   │   └── services/      # Lógica de predicción
│   └── models/            # Modelos YOLOv8 (.pt)
├── frontend/              # React App (Puerto 3000)
│   ├── src/
│   │   ├── components/    # Componentes React
│   │   ├── pages/         # Páginas
│   │   └── services/      # API calls
│   └── public/
└── docs/                  # Documentación
```
