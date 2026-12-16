# API REST de Productos

[![CI](https://github.com/sofiagoszko/proyecto-node/actions/workflows/ci.yml/badge.svg)](https://github.com/sofiagoszko/proyecto-node/actions/workflows/ci.yml)

API para gestionar un catálogo de productos, con autenticación JWT y permisos por rol. Cualquiera puede consultar el catálogo, solo los administradores pueden modificarlo.

**[Probar la API en Swagger](https://proyecto-node-26134-slg.onrender.com/api/docs)** · [Ver productos](https://proyecto-node-26134-slg.onrender.com/api/products)

> La demo usa el plan gratuito de Render: si estuvo inactiva, la primera respuesta puede tardar cerca de 30 segundos.

**Stack:** Node.js 22 · Express 5 · Firebase Firestore · JWT · Vitest · GitHub Actions

## Funcionalidades

- Registro e inicio de sesión, con contraseñas hasheadas con bcrypt.
- Roles `user` y `admin`.
- Alta, baja, modificación y consulta de productos, con paginación por cursor.
- Validación de todos los datos de entrada y un único formato de error.
- Límite de requests por IP, CORS restringido y headers de seguridad.
- Documentación interactiva con Swagger.
- Tests unitarios y de integración, que corren en cada push.

## Arquitectura

```mermaid
flowchart LR
    Cliente --> Seguridad["Helmet, CORS y límite de requests"]
    Seguridad --> Rutas
    Rutas --> Middlewares["Autenticación, rol y validación"]
    Middlewares --> Controllers
    Controllers --> Models
    Models --> Firestore[(Firestore)]
    Middlewares -. errores .-> Errores["Middleware de errores"]
    Controllers -. errores .-> Errores
```

```
├── index.js            Arranca el servidor
├── firestore.rules     Reglas de la base: acceso directo denegado
├── src/
│   ├── app.js          Configura Express, sin abrir el puerto
│   ├── config/         Variables de entorno, constantes y conexión a Firebase
│   ├── routes/         Endpoints y permisos de cada uno
│   ├── middlewares/    Autenticación, validaciones, límites y errores
│   ├── controllers/    Reciben el request y arman la respuesta
│   ├── models/         Acceso a Firestore
│   ├── docs/           Documento OpenAPI
│   ├── scripts/        Asignación del rol admin
│   ├── seeders/        Productos de ejemplo
│   └── utils/          Errores y tokens
└── tests/              Unitarios, de integración y base en memoria
```

## Decisiones técnicas

- **Firebase Admin SDK en lugar del SDK de cliente.** El de cliente depende de las reglas de Firestore, y para usarlo desde el servidor había que dejarlas abiertas. Con el Admin SDK, las reglas niegan todo acceso directo y la API es la única puerta de entrada.
- **Transacciones en el registro y en los cambios de productos.** Evitan que dos registros simultáneos creen el mismo usuario, o que un producto se borre mientras otro request lo modifica.
- **Paginación por cursor.** En Firestore, saltear documentos también se cobra como lectura. Con un cursor solo se lee la página pedida y un documento más, para saber si hay otra.
- **Rol dentro del token.** Evita consultar la base en cada request. A cambio, un cambio de rol recién se aplica al volver a iniciar sesión.
- **Configuración validada al arrancar.** Si falta una variable de entorno, la API no inicia e indica cuál es.

## Seguridad

- Los errores nunca devuelven los valores enviados ni detalles internos, y los logs no incluyen el body ni los headers.
- Los campos que no están en las validaciones se descartan: no es posible registrarse como admin ni elegir el id de un producto.
- El login responde igual y tarda lo mismo exista o no el email.
- Cada IP puede hacer 10 requests a `/api/auth` y 300 a toda la API cada 10 minutos.

## Instalación

Requiere Node.js 22 o superior y un proyecto de Firebase con Firestore habilitado.

```bash
git clone https://github.com/sofiagoszko/proyecto-node.git
cd proyecto-node
npm install
```

Copiar `.env.example` como `.env` y completar:

| Variable | Obligatoria | Descripción |
|---|---|---|
| `FIREBASE_PROJECT_ID` | Sí | `project_id` de la clave de servicio |
| `FIREBASE_CLIENT_EMAIL` | Sí | `client_email` de la clave de servicio |
| `FIREBASE_PRIVATE_KEY` | Sí | `private_key` de la clave de servicio, en una sola línea |
| `JWT_SECRET` | Sí | Texto largo y aleatorio para firmar los tokens |
| `PORT` | No | Por defecto, 3000 |
| `CORS_ORIGINS` | No | Sitios que pueden usar la API desde el navegador, separados por comas |
| `TRUST_PROXY_HOPS` | No | Cantidad de proxies delante de la API. Por defecto, 0; en Render, 3 |

La clave de servicio se genera en Firebase, en *Configuración del proyecto > Cuentas de servicio > Generar nueva clave privada*. También hay que publicar allí las reglas de [`firestore.rules`](firestore.rules).

```bash
npm run seed                            # Carga productos de ejemplo (no los duplica)
npm run dev                             # Inicia en http://localhost:3000
npm run make-admin usuario@email.com    # Da rol admin a un usuario registrado
```

## Endpoints

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/auth/register` | Registra un usuario | Público |
| POST | `/api/auth/login` | Inicia sesión y devuelve un token | Público |
| GET | `/api/products` | Lista productos por páginas | Público |
| GET | `/api/products/:id` | Obtiene un producto | Público |
| POST | `/api/products` | Crea un producto | Admin |
| PUT | `/api/products/:id` | Modifica un producto | Admin |
| DELETE | `/api/products/:id` | Elimina un producto | Admin |
| GET | `/health` | Indica si la API está en línea | Público |

Los datos de entrada y las respuestas de cada endpoint están en [Swagger](https://proyecto-node-26134-slg.onrender.com/api/docs).

**Autenticación.** El token se envía en el header `Authorization: Bearer <token>`. Si falta, es inválido o venció, la API responde `401`; si el usuario no es admin, `403`.

**Paginación.** `GET /api/products?limit=20&cursor=<nextCursor>` devuelve 20 productos por defecto y 100 como máximo. Cuando `nextCursor` es `null`, no hay más páginas.

**Errores.** Todos tienen el mismo formato; `errors` aparece solo cuando falla una validación:

```json
{
  "ok": false,
  "msg": "Datos inválidos",
  "errors": [{ "path": "price", "msg": "El precio debe ser un número mayor a 0" }]
}
```

## Tests y calidad

```bash
npm test                  # Todos los tests
npm run test:unit         # Unitarios
npm run test:integration  # Integración, por HTTP
npm run lint              # ESLint
npm run format            # Prettier
```

Los tests usan una base en memoria, así que no necesitan credenciales ni tocan Firestore. Esa base ejecuta las transacciones de a una: no reproduce los conflictos entre transacciones simultáneas del servicio real.

## Próximos pasos

- Carrito y órdenes, con descuento de stock en una transacción.
- Filtros y orden por precio o nombre.
- Refresh tokens y cierre de sesión.
- Límite de requests compartido entre instancias.

## Licencia

[MIT](LICENSE) © Sofia Goszko
