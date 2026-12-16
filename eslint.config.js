import js from '@eslint/js';

export default [
    { ignores: ['coverage/'] },
    js.configs.recommended,
    {
        languageOptions: {
            globals: {
                Buffer: 'readonly',
                console: 'readonly',
                process: 'readonly',
                structuredClone: 'readonly',
            },
        },
        rules: {
            'no-unused-vars': ['error', { argsIgnorePattern: '^next$' }],
            eqeqeq: 'error',
            'prefer-const': 'error',
        },
    },
];
