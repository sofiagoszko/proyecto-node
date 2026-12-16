import { rateLimit } from 'express-rate-limit';
import { RATE_LIMITS } from '../config/constants.js';
import { AppError } from '../utils/AppError.js';

const createLimiter = (options) =>
    rateLimit({
        ...options,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
        handler: (req, res, next) => next(new AppError(429)),
    });

export const apiLimiter = createLimiter(RATE_LIMITS.API);

export const authLimiter = createLimiter(RATE_LIMITS.AUTH);
