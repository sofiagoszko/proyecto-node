# API REST de Productos

[![CI](https://github.com/sofiagoszko/proyecto-node/actions/workflows/ci.yml/badge.svg)](https://github.com/sofiagoszko/proyecto-node/actions/workflows/ci.yml)

API REST con Express y Firebase Firestore para gestión de productos con autenticación JWT.

---

## Estructura del proyecto

```
proyecto-node/
├── index.js
├── .env.example
├── firestore.rules
├── package.json
├── tests/
│   ├── helpers/
│   ├── integration/
│   └── unit/
└── src/
    ├── app.js
    ├── config/
    │   ├── constants.js
    │   ├── env.js
    │   └── firebase.js
    ├── controllers/
    │   ├── auth.controller.js
    │   └── products.controller.js
    ├── docs/
    │   └── openapi.js
    ├── middlewares/
    │   ├── auth.middleware.js
    │   ├── error.middleware.js
    │   ├── error404.middleware.js
    │   ├── rateLimit.middleware.js
    │   ├── validate.middleware.js
    │   ├── validateId.js
    │   ├── validateLogin.js
    │   ├── validatePagination.js
    │   ├── validateProduct.js
    │   └── validateRegister.js
    ├── models/
    │   ├── Product.js
    │   └── Users.js
    ├── routes/
    │   ├── auth.routes.js
    │   └── products.routes.js
    ├── scripts/
    │   └── makeAdmin.js
    ├── seeders/
    │   └── productos.seeder.js
    └── utils/
        ├── AppError.js
        └── token.generator.js
```

---

## Librerías utilizadas

| Librería | Versión |
|---|---|
| express | ^5.2.1 |
| firebase-admin | ^14.7.0 |
| jsonwebtoken | ^9.0.3 |
| bcrypt | ^6.0.0 |
| express-validator | ^7.3.2 |
| dotenv | ^17.4.2 |
| cors | ^2.8.6 |
| helmet | ^8.2.0 |
| express-rate-limit | ^8.7.6 |
| swagger-ui-express | ^5.0.1 |

---

## Requisitos previos

- Node.js v22 o superior
- Una cuenta en Firebase con un proyecto creado y Firestore habilitado

---

## Instalación y configuración

**1. Clonar el repositorio e instalar dependencias**

```bash
npm install
```

**2. Crear el archivo `.env` en la raíz del proyecto**

Copiar `.env.example` como `.env` y completar los valores. Las credenciales salen de Firebase: *Configuración del proyecto > Cuentas de servicio > Generar nueva clave privada*.

---

## Cómo correrlo

```bash
# Producción
npm start

# Desarrollo (con hot reload)
npm run dev

# Cargar productos de ejemplo en Firestore (se puede repetir: no duplica)
npm run seed

# Dar rol de admin a un usuario ya registrado
npm run make-admin usuario@email.com
```

La API queda disponible en `http://localhost:3000`.

---

## Tests y calidad

```bash
npm test                  # Todos los tests
npm run test:unit         # Solo unitarios
npm run test:integration  # Solo integración (HTTP)
npm run lint              # ESLint
npm run format            # Prettier
```

Los tests usan una base en memoria: no necesitan credenciales ni tocan Firestore. Esa base ejecuta las transacciones de a una, por lo que no reproduce los conflictos entre transacciones simultáneas de Firestore.

GitHub Actions corre lint, formato y tests en cada push a `main` y en cada pull request.

---

## Autenticación

Los usuarios se registran y loguean contra la colección `users` de Firestore (passwords hasheados con bcrypt). Los endpoints de escritura de productos (POST, PUT, DELETE) requieren **rol `admin`** y un token JWT en el header:

```
Authorization: Bearer <token>
```

El token se obtiene haciendo login luego de registrarse. Todos los usuarios se crean con rol `user`; el rol `admin` solo se asigna con `npm run make-admin`. El rol viaja en el token, así que un cambio de rol se aplica al volver a iniciar sesión.

- `401`: falta el token, es inválido o venció.
- `403`: el token es válido, pero el usuario no es admin.

**Límite de requests por IP, cada 10 minutos:** 10 en `/api/auth` y 300 en toda la API. Al superarlo se responde `429`.

---

## Endpoints

La documentación interactiva (Swagger) está en `/api/docs`. `GET /health` indica si la API está en línea.

### Autenticación

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Registra un nuevo usuario | No |
| POST | `/api/auth/login` | Inicia sesión y devuelve un token JWT | No |

**POST `/api/auth/register`:**
```json
{
  "name": "Sofia",
  "email": "user@email.com",
  "password": "StrongPass123."
}
```
La contraseña debe tener mínimo 8 caracteres, con al menos una mayúscula, una minúscula, un número y un símbolo.

**Respuesta exitosa (201):**
```json
{
  "message": "Bienvenido/a!",
  "id": "<id del usuario>",
  "email": "user@email.com"
}
```

**POST `/api/auth/login` — Body:**
```json
{
  "email": "user@email.com",
  "password": "StrongPass123."
}
```

**Respuesta exitosa (200):**
```json
{
  "message": "Bienvenido/a!",
  "token": "<jwt>"
}
```

---

### Productos

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| GET | `/api/products` | Lista productos por páginas | No |
| GET | `/api/products/:id` | Obtiene un producto por ID | No |
| POST | `/api/products` | Crea un nuevo producto | Admin |
| PUT | `/api/products/:id` | Modifica un producto existente | Admin |
| DELETE | `/api/products/:id` | Elimina un producto | Admin |


---

**Paginación:** `GET /api/products?limit=20&cursor=<nextCursor>`

- `limit`: productos por página. Por defecto 20, máximo 100.
- `cursor`: el `nextCursor` de la respuesta anterior. Cuando `nextCursor` es `null`, no hay más páginas.

---

### Errores

Todos los errores tienen el mismo formato. `errors` aparece solo cuando fallan las validaciones:

```json
{
  "ok": false,
  "msg": "Datos inválidos",
  "errors": [{ "path": "price", "msg": "El precio debe ser un número mayor a 0" }]
}
```

---

### Link de deploy

[https://proyecto-node-26134-slg.onrender.com/](https://proyecto-node-26134-slg.onrender.com/)

