import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const authentication = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        const err = new Error();
        err.status = 401;
        return next(err);
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, env.jwtSecret);
        req.user = decoded;
        next();
    } catch (e) {
        const err = new Error();
        err.status = 403;
        return next(err);
    }
};
