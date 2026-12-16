import { AppError } from '../utils/AppError.js';

export const error404 = (req, res, next) => {
    next(new AppError(404, 'Ruta no encontrada'));
};
