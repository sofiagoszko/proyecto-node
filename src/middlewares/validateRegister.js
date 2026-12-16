import { body } from 'express-validator';
import { PASSWORD_MAX_BYTES, PASSWORD_MIN_LENGTH, USER_NAME_MAX_LENGTH } from '../config/constants.js';
import { checkValidation, keepValidatedBody } from './validate.middleware.js';

export const validateRegister = [
    body('name')
        .isString()
        .withMessage('Ingrese su nombre')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('El nombre no puede estar vacío')
        .isLength({ max: USER_NAME_MAX_LENGTH })
        .withMessage(`El nombre no puede superar los ${USER_NAME_MAX_LENGTH} caracteres`),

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
        .isLength({ min: PASSWORD_MIN_LENGTH })
        .withMessage(`La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres`)
        .custom((password) => Buffer.byteLength(password) <= PASSWORD_MAX_BYTES)
        .withMessage('La contraseña es demasiado larga')
        .isStrongPassword({
            minLength: PASSWORD_MIN_LENGTH,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 1,
        })
        .withMessage(
            'La contraseña debe contener una mayúscula, una minúscula, un número y un caracter especial',
        ),

    checkValidation,
    keepValidatedBody,
];
