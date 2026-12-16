import { matchedData, validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

// Se arma a mano { path, msg } porque el error original incluye el valor enviado,
// y eso devolvería contraseñas en la respuesta.
const formatError = ({ path, msg }) => ({ path, msg });

export const checkValidation = (req, res, next) => {
    const result = validationResult(req).formatWith(formatError);

    if (!result.isEmpty()) {
        throw new AppError(400, 'Datos inválidos', result.array({ onlyFirstError: true }));
    }
    next();
};

export const keepValidatedBody = (req, res, next) => {
    req.body = matchedData(req, { locations: ['body'] });
    next();
};
