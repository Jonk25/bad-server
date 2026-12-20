import { errors } from 'celebrate';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import 'dotenv/config';
import express, { json, urlencoded } from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import path from 'path';
import { rateLimit } from 'express-rate-limit';
import { DB_ADDRESS } from './config';
import errorHandler from './middlewares/error-handler';
import serveStatic from './middlewares/serverStatic';
import { csrfProtection, getCsrfToken } from './middlewares/csrf';
import { sanitizeRequest } from './middlewares/sanitize-request';
import routes from './routes';

const { PORT = 3000 } = process.env;
const app = express();

app.set('trust proxy', 1);

const corsOptions = {
  origin: process.env.ORIGIN_ALLOW ?? 'http://localhost:5173',
  credentials: true,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-site' } }));

app.use(serveStatic(path.join(__dirname, 'public')));

app.use(cookieParser());
app.use(json({ limit: '100kb' }));
app.use(urlencoded({ extended: true, limit: '100kb', parameterLimit: 50 }));

// Rate limit (тест №19)
app.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Слишком много запросов' },
}));

app.get('/auth/csrf-token', getCsrfToken);
app.use(csrfProtection);

// Защита от NoSQL-инъекций
app.use(sanitizeRequest);

app.use(routes);
app.use(errors());
app.use(errorHandler);

const bootstrap = async () => {
  try {
    await mongoose.connect(DB_ADDRESS);
    await app.listen(PORT, () => console.log(`Сервер запущен на порту ${PORT}`));
  } catch (error) {
    console.error(error);
  }
};

bootstrap();