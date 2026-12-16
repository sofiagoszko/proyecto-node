import {
    PAGE_SIZE_DEFAULT,
    PAGE_SIZE_MAX,
    PASSWORD_MIN_LENGTH,
    PRODUCT_DESCRIPTION_MAX_LENGTH,
    PRODUCT_TITLE_MAX_LENGTH,
    USER_NAME_MAX_LENGTH,
} from '../config/constants.js';

const ref = (name) => ({ $ref: `#/components/schemas/${name}` });

const json = (schema) => ({ 'application/json': { schema } });

const error = (description) => ({ description, content: json(ref('Error')) });

const productResponse = (description) => ({
    description,
    content: json({
        type: 'object',
        properties: { message: { type: 'string' }, product: ref('Product') },
    }),
});

const errors = {
    400: error('Datos inválidos'),
    401: error('Falta el token, es inválido o venció'),
    403: error('El usuario no es admin'),
    404: error('Producto no encontrado'),
    429: error('Demasiados requests'),
};

const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'string' } };
const adminOnly = [{ bearerAuth: [] }];
const productBody = { required: true, content: json(ref('ProductInput')) };

export const openapi = {
    openapi: '3.0.3',
    info: {
        title: 'API REST de Productos',
        version: '1.0.0',
        description: 'Gestión de productos con autenticación JWT y roles.',
    },
    servers: [{ url: '/' }],
    tags: [{ name: 'Autenticación' }, { name: 'Productos' }, { name: 'Estado' }],
    paths: {
        '/api/auth/register': {
            post: {
                tags: ['Autenticación'],
                summary: 'Registra un usuario con rol user',
                requestBody: { required: true, content: json(ref('RegisterInput')) },
                responses: {
                    201: {
                        description: 'Usuario creado',
                        content: json({
                            type: 'object',
                            properties: {
                                message: { type: 'string' },
                                id: { type: 'string' },
                                email: { type: 'string', format: 'email' },
                            },
                        }),
                    },
                    400: errors[400],
                    409: error('El email ya está registrado'),
                    429: errors[429],
                },
            },
        },
        '/api/auth/login': {
            post: {
                tags: ['Autenticación'],
                summary: 'Inicia sesión y devuelve un token JWT',
                requestBody: { required: true, content: json(ref('LoginInput')) },
                responses: {
                    200: {
                        description: 'Sesión iniciada',
                        content: json({
                            type: 'object',
                            properties: { message: { type: 'string' }, token: { type: 'string' } },
                        }),
                    },
                    400: errors[400],
                    401: error('Email o contraseña incorrectos'),
                    429: errors[429],
                },
            },
        },
        '/api/products': {
            get: {
                tags: ['Productos'],
                summary: 'Lista productos por páginas',
                parameters: [
                    {
                        name: 'limit',
                        in: 'query',
                        description: `Productos por página. Si supera ${PAGE_SIZE_MAX}, se usa ${PAGE_SIZE_MAX}.`,
                        schema: { type: 'integer', minimum: 1, default: PAGE_SIZE_DEFAULT },
                    },
                    {
                        name: 'cursor',
                        in: 'query',
                        description: 'Valor de nextCursor de la página anterior.',
                        schema: { type: 'string' },
                    },
                ],
                responses: {
                    200: {
                        description: 'Página de productos',
                        content: json({
                            type: 'object',
                            properties: {
                                message: { type: 'string' },
                                products: { type: 'array', items: ref('Product') },
                                nextCursor: {
                                    type: 'string',
                                    nullable: true,
                                    description: 'null si es la última página',
                                },
                            },
                        }),
                    },
                    400: errors[400],
                    429: errors[429],
                },
            },
            post: {
                tags: ['Productos'],
                summary: 'Crea un producto (solo admin)',
                security: adminOnly,
                requestBody: productBody,
                responses: {
                    201: productResponse('Producto creado'),
                    400: errors[400],
                    401: errors[401],
                    403: errors[403],
                    429: errors[429],
                },
            },
        },
        '/api/products/{id}': {
            parameters: [idParam],
            get: {
                tags: ['Productos'],
                summary: 'Obtiene un producto',
                responses: {
                    200: productResponse('Producto encontrado'),
                    400: errors[400],
                    404: errors[404],
                    429: errors[429],
                },
            },
            put: {
                tags: ['Productos'],
                summary: 'Modifica un producto (solo admin)',
                security: adminOnly,
                requestBody: productBody,
                responses: { 200: productResponse('Producto modificado'), ...errors },
            },
            delete: {
                tags: ['Productos'],
                summary: 'Elimina un producto (solo admin)',
                security: adminOnly,
                responses: { 200: productResponse('Producto eliminado'), ...errors },
            },
        },
        '/health': {
            get: {
                tags: ['Estado'],
                summary: 'Indica si la API está en línea',
                responses: {
                    200: {
                        description: 'En línea',
                        content: json({
                            type: 'object',
                            properties: { status: { type: 'string', example: 'ok' } },
                        }),
                    },
                },
            },
        },
    },
    components: {
        securitySchemes: {
            bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        },
        schemas: {
            RegisterInput: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                    name: { type: 'string', maxLength: USER_NAME_MAX_LENGTH, example: 'Sofia' },
                    email: { type: 'string', format: 'email', example: 'user@email.com' },
                    password: {
                        type: 'string',
                        format: 'password',
                        minLength: PASSWORD_MIN_LENGTH,
                        description: 'Con mayúscula, minúscula, número y símbolo.',
                        example: 'StrongPass123.',
                    },
                },
            },
            LoginInput: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                    email: { type: 'string', format: 'email', example: 'user@email.com' },
                    password: { type: 'string', format: 'password', example: 'StrongPass123.' },
                },
            },
            ProductInput: {
                type: 'object',
                required: ['title', 'description', 'price', 'stock'],
                properties: {
                    title: {
                        type: 'string',
                        maxLength: PRODUCT_TITLE_MAX_LENGTH,
                        example: 'Teclado Mecánico',
                    },
                    description: {
                        type: 'string',
                        maxLength: PRODUCT_DESCRIPTION_MAX_LENGTH,
                        example: 'Teclado con switches rojos',
                    },
                    price: { type: 'number', minimum: 0, exclusiveMinimum: true, example: 54999 },
                    stock: { type: 'integer', minimum: 0, example: 8 },
                },
            },
            Product: {
                allOf: [
                    ref('ProductInput'),
                    { type: 'object', properties: { id: { type: 'string', example: 'teclado-mecanico' } } },
                ],
            },
            Error: {
                type: 'object',
                properties: {
                    ok: { type: 'boolean', example: false },
                    msg: { type: 'string' },
                    errors: {
                        type: 'array',
                        description: 'Solo cuando fallan las validaciones',
                        items: {
                            type: 'object',
                            properties: { path: { type: 'string' }, msg: { type: 'string' } },
                        },
                    },
                },
            },
        },
    },
};
