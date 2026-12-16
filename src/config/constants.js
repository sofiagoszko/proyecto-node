export const COLLECTIONS = {
    PRODUCTS: 'products',
    USERS: 'users',
};

export const BCRYPT_ROUNDS = 10;

export const JWT_EXPIRES_IN = '1h';

export const DEFAULT_PORT = 3000;

export const PASSWORD_MAX_BYTES = 72;
export const PASSWORD_MIN_LENGTH = 8;
export const USER_NAME_MAX_LENGTH = 15;

export const PRODUCT_TITLE_MAX_LENGTH = 50;
export const PRODUCT_DESCRIPTION_MAX_LENGTH = 100;

export const DOCUMENT_ID_PATTERN = /^(?!__.*__$)[A-Za-z0-9_-]{1,128}$/;
