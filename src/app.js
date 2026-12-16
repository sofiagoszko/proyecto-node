import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { BODY_SIZE_LIMIT } from './config/constants.js';
import { openapi } from './docs/openapi.js';
import { apiLimiter } from './middlewares/rateLimit.middleware.js';
import { error404 } from './middlewares/error404.middleware.js';
import { error } from './middlewares/error.middleware.js';
import productsRouter from './routes/products.routes.js';
import authRouter from './routes/auth.routes.js';

const app = express();
app.set('trust proxy', env.trustProxyHops);

app.use(helmet());
app.use(cors({ origin: env.corsOrigins }));
app.use('/api', apiLimiter);
app.use(express.json({ limit: BODY_SIZE_LIMIT }));

app.get('/', (req, res) => {
    res.send('API funcionando');
});

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

app.use('/api/products', productsRouter);
app.use('/api/auth', authRouter);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi));

app.use(error404);
app.use(error);

export default app;
