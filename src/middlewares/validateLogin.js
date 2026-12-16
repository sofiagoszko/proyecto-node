import { body } from 'express-validator';
import { checkValidation, keepValidatedBody } from './validate.middleware.js';

export const validateLogin = [
    body('email')
        .isString()
        .withMessage('El email debe ser un string')
        .bail()
        .trim()
        .toLowerCase()
        .isEmail()
        .withMessage('Ingrese un email válido'),

    body('password')
        .isString()
        .withMessage('La contraseña debe ser un string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('La contraseña no puede estar vacía'),

    checkValidation,
    keepValidatedBody,
];
