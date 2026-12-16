import app from './src/app.js';
import { env } from './src/config/env.js';

app.listen(env.port, () => {
    console.log(`API escuchando en puerto ${env.port}`);
});
