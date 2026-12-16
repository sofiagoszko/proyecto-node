import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { JWT_ALGORITHM } from '../config/constants.js';
import { AppError } from '../utils/AppError.js';

export const authentication = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new AppError(401);
    }

    const token = authHeader.split(' ')[1];

    try {
        req.user = jwt.verify(token, env.jwtSecret, { algorithms: [JWT_ALGORITHM] });
    } catch {
        throw new AppError(401);
    }
    next();
};

export const authorize =
    (...allowedRoles) =>
    (req, res, next) => {
        if (!allowedRoles.includes(req.user?.role)) {
            throw new AppError(403);
        }
        next();
    };
