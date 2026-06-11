# DentPlus — Sistema de Gestión de Afiliados

![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?style=flat-square&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.18-000000?style=flat-square&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?style=flat-square&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)

Plataforma web para administrar afiliados de una red dental, con autenticación por usuario, persistencia en PostgreSQL y cálculo automático de descuentos según nivel de membresía.

---

## Tabla de Contenidos

- [Características](#características)
- [Stack Tecnológico](#stack-tecnológico)
- [Arquitectura](#arquitectura)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Variables de Entorno](#variables-de-entorno)
- [Instalación y Uso](#instalación-y-uso)
- [Scripts Disponibles](#scripts-disponibles)
- [Rutas de la Aplicación](#rutas-de-la-aplicación)
- [Modelo de Datos](#modelo-de-datos)
- [Uso de Inteligencia Artificial](#uso-de-inteligencia-artificial)
- [Licencia](#licencia)

---

## Características

- **Autenticación completa**: registro, inicio de sesión y cierre de sesión con manejo de sesiones seguras.
- **Aislamiento por usuario**: cada cuenta gestiona exclusivamente sus propios afiliados.
- **CRUD completo de afiliados**: creación, listado, visualización de detalle, edición y eliminación.
- **Tres niveles de membresía** con descuentos diferenciados:
  - **Silver** — 5% de descuento
  - **Gold** — 10% de descuento
  - **Platinum** — 20% de descuento
- **Simulador de descuentos** interactivo por afiliado.
- **Persistencia en PostgreSQL** mediante Prisma ORM.
- **Validación de datos** con Zod en formularios y rutas.
- **Hash de contraseñas** con bcryptjs, aplicado en la capa de controlador.

---

## Stack Tecnológico

| Tecnología         | Versión | Rol                                      |
|--------------------|---------|------------------------------------------|
| Node.js            | 20.x    | Runtime de servidor                      |
| TypeScript         | 5.3     | Lenguaje tipado                          |
| Express            | 4.18    | Framework HTTP                           |
| Express Handlebars | 7.1     | Motor de plantillas (vistas HTML)        |
| Prisma ORM         | 5.22    | Acceso a base de datos                   |
| PostgreSQL         | 16      | Base de datos relacional                 |
| Docker / Compose   | —       | Imagen multi-stage y orquestación de servicios (app + PostgreSQL) |
| express-session    | 1.19    | Manejo de sesiones de usuario            |
| bcryptjs           | 3.0     | Hash de contraseñas                      |
| Zod                | 4.4     | Validación de esquemas                   |
| method-override    | 3.0     | Soporte PUT/DELETE en formularios HTML   |
| ts-node-dev        | 2.0     | Recarga automática en desarrollo         |
| pnpm               | 11.4    | Gestor de paquetes                       |

---

## Arquitectura

El proyecto sigue el patrón **MVC (Model-View-Controller)**, con una capa de middleware para protección de rutas y validación de datos.

| Capa           | Archivos                                          | Responsabilidad                                                          |
|----------------|---------------------------------------------------|--------------------------------------------------------------------------|
| **Model**      | `UserModel.ts`, `AffiliateModel.ts`               | Acceso a datos vía Prisma (operaciones de base de datos puras)           |
| **Controller** | `AuthController.ts`, `AffiliateController.ts`     | Procesar requests, aplicar lógica de negocio (hash, validación) y seleccionar la vista |
| **Router**     | `authRoutes.ts`, `affiliateRoutes.ts`             | Mapeo de URLs a métodos del controlador                                  |
| **View**       | `views/`                                          | Presentación de datos al usuario sin lógica de negocio                   |
| **Middleware** | `auth.ts`, `validateAffiliate.ts`                 | Protección de rutas y validación de datos de entrada                     |
| **Utils**      | `utils/hash.ts`                                   | Funciones reutilizables: `hashPassword` y `comparePassword` (bcryptjs)   |

> El hash de contraseñas se realiza en `AuthController` antes de persistir o comparar datos, manteniendo el modelo como una capa de acceso a datos sin efectos secundarios.

---

## Estructura del Proyecto

```
dentplus/
├── src/
│   ├── app.ts                             # Punto de entrada: Express, sesiones y middleware
│   ├── database/
│   │   ├── prisma.ts                      # Instancia de PrismaClient (conexión a la BD)
│   │   ├── schema.prisma                  # Modelos y datasource PostgreSQL
│   │   └── migrations/                    # Historial de migraciones SQL
│   ├── models/
│   │   ├── UserModel.ts                   # Operaciones de usuario (buscar, crear)
│   │   └── AffiliateModel.ts              # CRUD de afiliados y cálculo de descuentos
│   ├── controllers/
│   │   ├── AuthController.ts              # Login, registro y logout (incluye hash de contraseñas)
│   │   └── AffiliateController.ts         # Acciones CRUD y simulador
│   ├── routes/
│   │   ├── authRoutes.ts                  # Rutas de autenticación
│   │   └── affiliateRoutes.ts             # Rutas de afiliados (protegidas)
│   ├── middleware/
│   │   ├── auth.ts                        # Protección de rutas (requireAuth)
│   │   └── validateAffiliate.ts           # Validación del body de afiliado
│   ├── validators/
│   │   ├── userValidator.ts               # Esquemas Zod para login/registro
│   │   └── affiliateValidator.ts          # Esquemas Zod para afiliados
│   ├── types/
│   │   ├── User.ts                        # Interfaz User
│   │   ├── Affiliate.ts                   # Interfaz Affiliate
│   │   └── express-session.d.ts           # Extensión de tipos de sesión
│   ├── utils/
│   │   └── hash.ts                        # hashPassword y comparePassword (bcryptjs)
│   └── views/
│       ├── layouts/
│       │   ├── main.handlebars            # Layout principal (con navegación)
│       │   └── auth.handlebars            # Layout para páginas de autenticación
│       ├── auth/
│       │   ├── login.handlebars
│       │   └── register.handlebars
│       └── affiliates/
│           ├── index.handlebars           # Listado de afiliados
│           ├── show.handlebars            # Detalle + simulador de descuentos
│           └── form.handlebars            # Formulario crear/editar
├── Dockerfile                             # Multi-stage build (deps → build → runner)
├── docker-compose.yml                     # Orquesta la app y PostgreSQL juntos
├── .dockerignore                          # Excluye archivos innecesarios del contexto de build
├── .env.example                           # Variables de entorno documentadas
├── package.json
└── tsconfig.json
```

---

## Variables de Entorno

Copia `.env.example` a `.env` y ajusta los valores según tu entorno:

```bash
cp .env.example .env
```

| Variable         | Descripción                                          | Ejemplo                                               |
|------------------|------------------------------------------------------|-------------------------------------------------------|
| `DATABASE_URL`   | URL de conexión a PostgreSQL                         | `postgresql://USUARIO:CONTRASEÑA@HOST:PUERTO/DB`      |
| `PORT`           | Puerto en que corre el servidor                      | `3000`                                                |
| `SESSION_SECRET` | Clave secreta para firmar las sesiones               | `un-secreto-largo-y-aleatorio`                        |
| `NODE_ENV`       | Entorno de ejecución                                 | `development` \| `production`                         |

> **Nota:** El archivo `.env` contiene credenciales reales y **nunca debe subirse al repositorio**. El archivo `.env.example` es la plantilla documentada que sí se incluye en el control de versiones.

---

## Instalación y Uso

### Requisitos previos (comunes)

- [Node.js](https://nodejs.org/) v18 o superior
- [pnpm](https://pnpm.io/) v8 o superior

---

### Con Docker (recomendado)

Requiere [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y corriendo.

**1. Clonar el repositorio**

```bash
git clone <url-del-repositorio>
cd dentplus
```

**2. (Opcional) Personalizar el secreto de sesión**

Crea un archivo `.env` en la raíz del proyecto:

```env
SESSION_SECRET="un-secreto-largo-y-aleatorio"
```

Si omites este paso se usará un valor por defecto válido para desarrollo local.

**3. Levantar la aplicación completa**

```bash
docker compose up --build
```

Esto construye la imagen de la app con un multi-stage build (TypeScript → JavaScript), levanta el contenedor de PostgreSQL 16, ejecuta las migraciones automáticamente al iniciar y sirve la aplicación en el puerto 3000.

La aplicación estará disponible en **http://localhost:3000**

**Detener los servicios:**

```bash
docker compose down
```

**Detener y eliminar los datos persistidos:**

```bash
docker compose down -v
```

---

### Sin Docker

Requiere tener **PostgreSQL instalado localmente** (v14 o superior recomendado).

**1. Clonar el repositorio**

```bash
git clone <url-del-repositorio>
cd dentplus
```

**2. Instalar dependencias**

```bash
pnpm install
```

**3. Crear la base de datos en PostgreSQL**

Desde `psql` u otro cliente:

```sql
CREATE DATABASE dentplus;
```

**4. Configurar variables de entorno**

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales locales de PostgreSQL:

```env
DATABASE_URL="postgresql://<tu-usuario>:<tu-contraseña>@localhost:5432/dentplus"
PORT=3000
SESSION_SECRET="un-secreto-largo-y-aleatorio"
NODE_ENV=development
```

**5. Ejecutar las migraciones**

```bash
pnpm db:migrate
```

**6. Iniciar en modo desarrollo**

```bash
pnpm dev
```

La aplicación estará disponible en **http://localhost:3000**

---

## Scripts Disponibles

| Comando            | Descripción                                           |
|--------------------|-------------------------------------------------------|
| `pnpm dev`         | Inicia el servidor en modo desarrollo con hot-reload  |
| `pnpm build`       | Compila TypeScript a JavaScript en `/dist`            |
| `pnpm start`       | Ejecuta el servidor desde los archivos compilados     |
| `pnpm db:migrate`  | Crea o aplica migraciones en la base de datos         |
| `pnpm db:push`     | Sincroniza el schema sin crear archivos de migración  |
| `pnpm db:generate` | Regenera el cliente de Prisma                         |

---

## Rutas de la Aplicación

### Autenticación

| Método | Ruta               | Descripción                    |
|--------|--------------------|--------------------------------|
| `GET`  | `/login`           | Formulario de inicio de sesión |
| `POST` | `/login`           | Procesar inicio de sesión      |
| `GET`  | `/login/register`  | Formulario de registro         |
| `POST` | `/login/register`  | Procesar registro              |
| `POST` | `/logout`          | Cerrar sesión                  |

### Afiliados (requieren sesión activa)

| Método   | Ruta                        | Descripción                            |
|----------|-----------------------------|----------------------------------------|
| `GET`    | `/affiliates`               | Listado de afiliados del usuario       |
| `GET`    | `/affiliates/new`           | Formulario para crear un afiliado      |
| `POST`   | `/affiliates`               | Guardar nuevo afiliado                 |
| `GET`    | `/affiliates/:id`           | Ver detalle y simulador de descuentos  |
| `GET`    | `/affiliates/:id/edit`      | Formulario para editar afiliado        |
| `PUT`    | `/affiliates/:id`           | Guardar cambios de un afiliado         |
| `DELETE` | `/affiliates/:id`           | Eliminar afiliado                      |
| `POST`   | `/affiliates/:id/simulate`  | Calcular descuento para un monto dado  |

---

## Modelo de Datos

### Usuario (`User`)

```typescript
interface User {
  id: number;
  name: string;
  email: string;       // único por usuario
  password: string;    // almacenado con hash bcrypt (hash aplicado en AuthController)
}
```

### Afiliado (`Affiliate`)

```typescript
interface Affiliate {
  id: number;
  userId: number;      // referencia al usuario propietario
  firstName: string;
  lastName: string;
  email: string;
  membershipType: 'silver' | 'gold' | 'platinum';
}
```

### Tabla de Descuentos

| Membresía  | Descuento | Precio final sobre $100.000 |
|------------|-----------|------------------------------|
| Silver     | 5%        | $95.000                      |
| Gold       | 10%       | $90.000                      |
| Platinum   | 20%       | $80.000                      |

---

## Uso de Inteligencia Artificial

### Herramienta utilizada

**Claude (Anthropic)** — asistente de inteligencia artificial integrado en el editor a través de Claude Code (extensión de VS Code).

### Prompts utilizados

Durante el desarrollo del proyecto se utilizó IA para las siguientes tareas:

1. *"Por favor, reorganiza la configuración de Prisma y la conexión a la base de datos en un directorio dedicado, separado de la lógica principal de la aplicación."* — mover `src/lib/prisma.ts` y el schema de Prisma a una carpeta `src/database/`.

2. *"Aplica la misma reorganización al archivo `schema.prisma` y al historial de migraciones; actualiza además el campo `prisma` en `package.json` para que los comandos de Prisma apunten al nuevo directorio."* — mover el schema y las migraciones a `src/database/` y ajustar la configuración del paquete.

3. *"Muéstrame cómo está configurado el cliente de Prisma y cómo se establece la conexión a PostgreSQL mediante la variable de entorno `DATABASE_URL`."* — revisar el cliente de Prisma y comprender el flujo de conexión a la base de datos.

4. *"Stagea los archivos modificados y crea un commit con un mensaje descriptivo que refleje los cambios realizados."* — preparar y registrar los cambios en el historial de Git.

5. *"Explícame el propósito de Docker en el contexto del desarrollo de software: qué son los contenedores, las imágenes y los volúmenes, y cuándo conviene utilizarlos."* — obtener una explicación conceptual de Docker y su rol en entornos de desarrollo.

6. *"Revisa si la configuración actual de Docker Compose y el archivo `.env.example` son suficientes para los requerimientos de este proyecto, o si es necesario incorporar algo adicional."* — validar que el entorno dockerizado cubre todos los requisitos del proyecto.

7. *"Agrega un Dockerfile con multi-stage build (deps → build → runner) y actualiza el docker-compose.yml para que levante la app y PostgreSQL juntos con un solo `docker compose up --build`, sin pasos manuales adicionales."* — dockerizar completamente la aplicación para que sea reproducible en cualquier máquina.


### Qué aprendí del proceso

- **Organización de proyecto**: separar la configuración de base de datos en su propio directorio (`src/database/`) mejora la legibilidad y el mantenimiento del proyecto. Prisma permite personalizar la ubicación del schema mediante el campo `"prisma"` en `package.json`.

- **Separación de responsabilidades (MVC)**: el modelo debe limitarse al acceso a datos. La lógica de negocio, como el hash de contraseñas, pertenece al controlador, ya que es una decisión de la aplicación y no del almacenamiento.

- **Utilidades reutilizables**: extraer funciones transversales (como hash) a `src/utils/` evita duplicación y permite que cualquier capa las importe sin acoplarse a una implementación concreta.

- **Docker como herramienta de desarrollo**: Docker no reemplaza la aplicación, sino que resuelve el problema del entorno inconsistente ("funciona en mi máquina") al levantar servicios como PostgreSQL en contenedores controlados y reproducibles, sin instalaciones manuales en el sistema operativo.

- **Variables de entorno**: es fundamental distinguir entre `.env` (credenciales reales, excluido del repositorio) y `.env.example` (plantilla documentada, incluida en el repositorio), y gestionar correctamente ambos casos en el `.gitignore`.

- **Flujo de trabajo con IA**: la IA es un asistente que ejecuta tareas técnicas concretas, no un reemplazo del entendimiento propio. Revisar cada cambio antes de continuar permite comprender qué se modificó y por qué, consolidando el aprendizaje.

---

## Licencia

Este proyecto está bajo la licencia **MIT**.
