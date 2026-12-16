import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { JWT_EXPIRES_IN } from '../config/constants.js';

export const generateToken = (id) => {
    const payload = { id };

    return jwt.sign(payload, env.jwtSecret, { expiresIn: JWT_EXPIRES_IN });
};
