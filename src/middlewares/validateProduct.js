import { body } from 'express-validator';
import { PRODUCT_DESCRIPTION_MAX_LENGTH, PRODUCT_TITLE_MAX_LENGTH } from '../config/constants.js';
import { checkValidation, keepValidatedBody } from './validate.middleware.js';

export const validateProduct = [
    body('title')
        .isString()
        .withMessage('El nombre del producto debe ser un string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('El nombre del producto no puede estar vacío')
        .isLength({ max: PRODUCT_TITLE_MAX_LENGTH })
        .withMessage(`El nombre no puede superar los ${PRODUCT_TITLE_MAX_LENGTH} caracteres`),

    body('description')
        .isString()
        .withMessage('La descripción del producto debe ser un string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('La descripción del producto no puede estar vacía')
        .isLength({ max: PRODUCT_DESCRIPTION_MAX_LENGTH })
        .withMessage(`La descripción no puede superar los ${PRODUCT_DESCRIPTION_MAX_LENGTH} caracteres`),

    body('price')
        .not()
        .isArray()
        .withMessage('El precio debe ser un número mayor a 0')
        .bail()
        .isFloat({ gt: 0, max: Number.MAX_SAFE_INTEGER })
        .withMessage('El precio debe ser un número mayor a 0')
        .bail()
        .toFloat(),

    body('stock')
        .not()
        .isArray()
        .withMessage('El stock debe ser un entero mayor o igual a 0')
        .bail()
        .isInt({ min: 0, max: Number.MAX_SAFE_INTEGER })
        .withMessage('El stock debe ser un entero mayor o igual a 0')
        .bail()
        .toInt(),

    checkValidation,
    keepValidatedBody,
];
