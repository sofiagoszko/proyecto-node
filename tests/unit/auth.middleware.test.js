import jwt from 'jsonwebtoken';
import { describe, expect, it, vi } from 'vitest';
import { authentication, authorize } from '../../src/middlewares/auth.middleware.js';
import { generateToken } from '../../src/utils/token.generator.js';

const user = { id: 'u1', role: 'admin' };
const authenticate = (authorization) => {
    const req = { headers: { authorization } };
    const next = vi.fn();
    authentication(req, {}, next);
    return { req, next };
};

describe('generateToken', () => {
    it('incluye id y rol, vence en 1 hora y no suma otros datos', () => {
        const payload = jwt.decode(generateToken({ ...user, email: 'a@b.com', password: 'hash' }));
        expect(payload).toEqual({ ...user, iat: expect.any(Number), exp: payload.iat + 60 * 60 });
    });
});

describe('authentication', () => {
    it('acepta un token válido y completa req.user', () => {
        const { req, next } = authenticate(`Bearer ${generateToken(user)}`);
        expect(req.user).toMatchObject(user);
        expect(next).toHaveBeenCalledWith();
    });

    const secret = process.env.JWT_SECRET;
    it.each([
        ['sin header', undefined],
        ['otro esquema', 'Basic abc'],
        ['token vacío', 'Bearer '],
        ['token malformado', 'Bearer abc'],
        ['otro secreto', `Bearer ${jwt.sign(user, 'otro-secreto')}`],
        ['vencido', `Bearer ${jwt.sign(user, secret, { expiresIn: -1 })}`],
        ['sin firma', `Bearer ${jwt.sign(user, '', { algorithm: 'none' })}`],
        ['otro algoritmo', `Bearer ${jwt.sign(user, secret, { algorithm: 'HS512' })}`],
    ])('responde 401: %s', (_, header) => {
        expect(() => authenticate(header)).toThrow(expect.objectContaining({ status: 401 }));
    });
});

describe('authorize', () => {
    it('deja pasar un rol permitido', () => {
        const next = vi.fn();
        authorize('admin')({ user }, {}, next);
        expect(next).toHaveBeenCalledWith();
    });

    it.each([
        ['otro rol', { id: 'u1', role: 'user' }],
        ['token sin rol', { id: 'u1' }],
        ['sin usuario', undefined],
    ])('responde 403: %s', (_, reqUser) => {
        const next = vi.fn();
        expect(() => authorize('admin')({ user: reqUser }, {}, next)).toThrow(
            expect.objectContaining({ status: 403 }),
        );
        expect(next).not.toHaveBeenCalled();
    });
});
