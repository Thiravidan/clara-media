import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { Server as SocketServer } from 'socket.io';

import { env } from './config/env.js';
import { logger } from './utils/logger.js';
import { errorHandler, notFound } from './middleware/error.js';
import { initSockets } from './sockets/index.js';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import postRoutes from './routes/post.routes.js';
import socialRoutes from './routes/social.routes.js';
import messageRoutes from './routes/message.routes.js';
import uploadRoutes from './routes/upload.routes.js';

const app = express();
const server = http.createServer(app);

const io = new SocketServer(server, {
  cors: { origin: env.CLIENT_URL, credentials: true },
});
initSockets(io);
app.set('io', io);

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.resolve('uploads')));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 300 });
app.use('/api', limiter);

app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', service: 'clara-media-backend', time: new Date().toISOString() })
);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api', socialRoutes);
app.use('/api', messageRoutes);
app.use('/api', uploadRoutes);

app.use(notFound);
app.use(errorHandler);

server.listen(env.PORT, () => {
  logger.info(`Clara-media backend running on http://localhost:${env.PORT}`);
});

export default app;
