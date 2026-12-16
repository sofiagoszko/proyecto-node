import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const authentication = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new AppError(401);
    }

    const token = authHeader.split(' ')[1];

    try {
        req.user = jwt.verify(token, env.jwtSecret);
    } catch {
        throw new AppError(403);
    }
    next();
};
