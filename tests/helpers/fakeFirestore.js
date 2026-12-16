const collections = new Map();
let lastId = 0;
let failure = null;
let transactionQueue = Promise.resolve();

const getDocuments = (name) => {
    if (!collections.has(name)) {
        collections.set(name, new Map());
    }
    return collections.get(name);
};

const failIfNeeded = () => {
    if (failure) {
        throw failure;
    }
};

const createSnapshot = (name, id) => {
    const data = structuredClone(getDocuments(name).get(id));
    return { id, exists: data !== undefined, data: () => data };
};

const createRef = (name, id = `auto-${++lastId}`) => ({
    id,
    get: async () => {
        failIfNeeded();
        return createSnapshot(name, id);
    },
    create: (data) => {
        if (getDocuments(name).has(id)) {
            throw new Error('ALREADY_EXISTS');
        }
        getDocuments(name).set(id, structuredClone(data));
    },
    update: (changes) => {
        if (!getDocuments(name).has(id)) {
            throw new Error('NOT_FOUND');
        }
        Object.assign(getDocuments(name).get(id), structuredClone(changes));
    },
    delete: () => getDocuments(name).delete(id),
});

const createQuery = (name, { filter = () => true, after = '', max = Infinity } = {}) => ({
    where: (field, operator, value) => {
        if (operator !== '==') {
            throw new Error(`Operador no soportado en la base falsa: ${operator}`);
        }
        return createQuery(name, { filter: (data) => data[field] === value, after, max });
    },
    orderBy: () => createQuery(name, { filter, after, max }),
    startAfter: (id) => createQuery(name, { filter, after: id, max }),
    limit: (count) => createQuery(name, { filter, after, max: count }),
    get: async () => {
        failIfNeeded();
        const docs = [...getDocuments(name)]
            .filter(([id, data]) => id > after && filter(data))
            .map(([id]) => id)
            .sort()
            .slice(0, max)
            .map((id) => createSnapshot(name, id));
        return { docs, empty: docs.length === 0 };
    },
});

const runTransaction = (callback) => {
    const run = async () => {
        const writes = [];
        const result = await callback({
            get: (target) => target.get(),
            create: (ref, data) => writes.push(() => ref.create(data)),
            update: (ref, changes) => writes.push(() => ref.update(changes)),
            delete: (ref) => writes.push(() => ref.delete()),
        });
        writes.forEach((write) => write());
        return result;
    };

    const result = transactionQueue.then(run);
    transactionQueue = result.catch(() => {});
    return result;
};

export const fakeDb = {
    collection: (name) => ({
        ...createQuery(name),
        doc: (id) => createRef(name, id),
        add: async (data) => {
            failIfNeeded();
            const ref = createRef(name);
            ref.create(data);
            return ref;
        },
    }),
    runTransaction,
};

export const resetDb = () => {
    collections.clear();
    failure = null;
};

export const breakDb = (error) => {
    failure = error;
};

export const seedDocument = (name, id, data) => getDocuments(name).set(id, structuredClone(data));

export const readDocuments = (name) =>
    [...getDocuments(name)].map(([id, data]) => ({ ...structuredClone(data), id }));
