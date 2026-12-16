import { describe, expect, it } from 'vitest';
import { validateLogin } from '../../src/middlewares/validateLogin.js';
import { validateRegister } from '../../src/middlewares/validateRegister.js';
import { runValidation } from '../helpers/http.js';

const valid = { name: 'Ana', email: 'ana@example.com', password: 'StrongPass1.' };
const validate = async (middlewares, changes) => {
    const req = { body: { ...valid, ...changes } };
    const error = await runValidation(middlewares, req);
    return { error, body: req.body };
};

describe('validateRegister', () => {
    it('acepta datos válidos', async () => {
        const { error, body } = await validate(validateRegister);
        expect(error).toBeNull();
        expect(body).toEqual(valid);
    });

    it('normaliza el email', async () => {
        const { body } = await validate(validateRegister, { email: ' Ana@Example.COM ' });
        expect(body.email).toBe('ana@example.com');
    });

    it('descarta el rol enviado por el usuario', async () => {
        const { body } = await validate(validateRegister, { role: 'admin' });
        expect(body).not.toHaveProperty('role');
    });

    it.each([
        ['name', ''],
        ['name', 'a'.repeat(16)],
        ['name', 5],
        ['email', 'no-es-email'],
        ['email', ['ana@example.com']],
        ['email', undefined],
        ['password', 'Aa1.'],
        ['password', 'sinmayuscula1.'],
        ['password', 'SINMINUSCULA1.'],
        ['password', 'SinNumeros.'],
        ['password', 'SinSimbolo1'],
        ['password', ['StrongPass1.']],
    ])('rechaza %s = %j', async (field, value) => {
        const { error } = await validate(validateRegister, { [field]: value });
        expect(error.status).toBe(400);
        expect(error.errors).toEqual([{ path: field, msg: expect.any(String) }]);
    });

    it('mide el máximo de la contraseña en bytes, no en caracteres', async () => {
        const inBytes = (total) => `Aa1.${'ñ'.repeat((total - 4) / 2)}`;
        expect((await validate(validateRegister, { password: inBytes(72) })).error).toBeNull();
        expect((await validate(validateRegister, { password: inBytes(74) })).error.status).toBe(400);
    });

    it('no incluye la contraseña en el error', async () => {
        const { error } = await validate(validateRegister, { password: 'claveDebil' });
        expect(JSON.stringify(error.errors)).not.toContain('claveDebil');
    });
});

describe('validateLogin', () => {
    it('acepta credenciales y descarta el resto de los campos', async () => {
        const { error, body } = await validate(validateLogin, { email: 'ANA@example.com' });
        expect(error).toBeNull();
        expect(body).toEqual({ email: 'ana@example.com', password: valid.password });
    });

    it('no exige formato de contraseña fuerte', async () => {
        const { error } = await validate(validateLogin, { password: 'x' });
        expect(error).toBeNull();
    });

    it.each([
        ['email', 'no-es-email'],
        ['email', { $ne: null }],
        ['password', ''],
        ['password', ['x']],
    ])('rechaza %s = %j', async (field, value) => {
        const { error } = await validate(validateLogin, { [field]: value });
        expect(error.status).toBe(400);
        expect(error.errors[0].path).toBe(field);
    });
});
