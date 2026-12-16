import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './src/config/env.js';
import { BODY_SIZE_LIMIT } from './src/config/constants.js';
import { apiLimiter } from './src/middlewares/rateLimit.middleware.js';
import { error404 } from './src/middlewares/error404.middleware.js';
import { error } from './src/middlewares/error.middleware.js';
import productsRouter from './src/routes/products.routes.js';
import authRouter from './src/routes/auth.routes.js';

const app = express();
app.set('trust proxy', env.trustProxyHops);

app.use(helmet());
app.use(cors({ origin: env.corsOrigins }));
app.use('/api', apiLimiter);
app.use(express.json({ limit: BODY_SIZE_LIMIT }));

app.get("/", (req, res) => {
    res.send('API funcionando');
});

app.use('/api/products', productsRouter);
app.use('/api/auth', authRouter);


app.use(error404);
app.use(error);

app.listen(env.port, () => {
    console.log(`API escuchando en puerto ${env.port}`);
});