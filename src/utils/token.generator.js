import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { JWT_ALGORITHM, JWT_EXPIRES_IN } from '../config/constants.js';

export const generateToken = ({ id, role }) => {
    const payload = { id, role };

    return jwt.sign(payload, env.jwtSecret, { algorithm: JWT_ALGORITHM, expiresIn: JWT_EXPIRES_IN });
};
