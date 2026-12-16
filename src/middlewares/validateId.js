import { param } from 'express-validator';
import { DOCUMENT_ID_PATTERN } from '../config/constants.js';
import { checkValidation } from './validate.middleware.js';

export const validateId = [
    param('id')
        .matches(DOCUMENT_ID_PATTERN).withMessage('El ID no tiene un formato válido'),

    checkValidation,
];