import { matchedData, query } from 'express-validator';
import { DOCUMENT_ID_PATTERN, PAGE_SIZE_DEFAULT, PAGE_SIZE_MAX } from '../config/constants.js';
import { checkValidation } from './validate.middleware.js';

export const validatePagination = [
    query('limit')
        .default(PAGE_SIZE_DEFAULT)
        .not()
        .isArray()
        .withMessage('El límite debe ser un entero mayor a 0')
        .bail()
        .isInt({ min: 1 })
        .withMessage('El límite debe ser un entero mayor a 0')
        .bail()
        .toInt()
        .customSanitizer((limit) => Math.min(limit, PAGE_SIZE_MAX)),

    query('cursor')
        .optional()
        .not()
        .isArray()
        .withMessage('El cursor no tiene un formato válido')
        .bail()
        .matches(DOCUMENT_ID_PATTERN)
        .withMessage('El cursor no tiene un formato válido'),

    checkValidation,

    (req, res, next) => {
        req.pagination = matchedData(req, { locations: ['query'] });
        next();
    },
];
