import { AppError } from '../utils/AppError.js';

const errorMessages = {
    400: 'Bad Request: error de sintaxis o formato en request',
    401: 'Unauthorized: credenciales inválidas',
    403: 'Forbidden: acceso no autorizado',
    404: 'Not Found: recurso no encontrado',
    413: 'Payload Too Large: el contenido enviado es demasiado grande',
    429: 'Too Many Requests: demasiados intentos, probá de nuevo más tarde',
    500: 'Internal Server Error: fallo en servidor',
};

const getStatus = (err) => {
    const status = err.status || err.statusCode;
    return status >= 400 && status < 600 ? status : 500;
};

export const error = (err, req, res, next) => {
    const status = getStatus(err);

    if (status >= 500) {
        console.error(`${req.method} ${req.path}`, err.stack);
    }

    const defaultMsg = errorMessages[status] || errorMessages[status < 500 ? 400 : 500];
    const msg = (err instanceof AppError && err.message) || defaultMsg;

    res.status(status).json({
        ok: false,
        msg,
        ...(err instanceof AppError && err.errors && { errors: err.errors }),
    });
};
