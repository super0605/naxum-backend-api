import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler } from './middlewares/errorHandler';

import { authRoutes } from './modules/auth/auth.routes';
import { invitationsRoutes } from './modules/invitations/invitations.routes';
import { teamRoutes } from './modules/team/team.routes';
import { tasksRoutes } from './modules/tasks/tasks.routes';
import { usersRoutes } from './modules/users/users.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan('dev'));

  app.get('/health', (_req, res) => res.json({ ok: true }));

  app.use('/auth', authRoutes);
  app.use('/users', usersRoutes);
  app.use('/invitations', invitationsRoutes);
  app.use('/team', teamRoutes);
  app.use('/tasks', tasksRoutes);

  app.use(errorHandler);
  return app;
}
