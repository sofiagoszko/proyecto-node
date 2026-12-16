import { describe, expect, it } from 'vitest';
import { validateId } from '../../src/middlewares/validateId.js';
import { validatePagination } from '../../src/middlewares/validatePagination.js';
import { runValidation } from '../helpers/http.js';

describe('validateId', () => {
    it.each(['4fTqXyZ0aBcDeFgHiJkL', 'monitor-24', 'a_b'])('acepta %s', async (id) => {
        expect(await runValidation(validateId, { params: { id } })).toBeNull();
    });

    it.each(['a/b', 'a/b/c', '..', ' ', 'con espacio', '__reservado__', 'a'.repeat(129)])(
        'rechaza "%s"',
        async (id) => {
            const error = await runValidation(validateId, { params: { id } });
            expect(error.status).toBe(400);
        },
    );

    it('no modifica el body, que se valida después', async () => {
        const req = { params: { id: 'abc' }, body: { title: 'Mouse' } };
        await runValidation(validateId, req);
        expect(req.body).toEqual({ title: 'Mouse' });
    });
});

describe('validatePagination', () => {
    const paginate = async (query) => {
        const req = { query };
        const error = await runValidation(validatePagination, req);
        return { error, pagination: req.pagination };
    };

    it.each([
        [{}, { limit: 20 }],
        [{ limit: '5' }, { limit: 5 }],
        [{ limit: '100' }, { limit: 100 }],
        [{ limit: '99999' }, { limit: 100 }],
        [
            { limit: '5', cursor: 'abc' },
            { limit: 5, cursor: 'abc' },
        ],
    ])('interpreta %j como %j', async (query, expected) => {
        const { error, pagination } = await paginate(query);
        expect(error).toBeNull();
        expect(pagination).toEqual(expected);
    });

    it.each([
        { limit: '0' },
        { limit: '-1' },
        { limit: '1.5' },
        { limit: 'abc' },
        { limit: ['1', '2'] },
        { cursor: 'a/b' },
        { cursor: ['a', 'b'] },
    ])('rechaza %j', async (query) => {
        expect((await paginate(query)).error.status).toBe(400);
    });
});
