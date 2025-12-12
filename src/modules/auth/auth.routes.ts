import { Router } from 'express';
import * as AuthController from './auth.controller';
import { validate } from '../../middlewares/validate';
import { loginSchema, registerSchema } from './auth.schemas';
import { requireAuth } from '../../middlewares/auth';

export const authRoutes = Router();

authRoutes.post('/register', validate(registerSchema), AuthController.register);
authRoutes.post('/login', validate(loginSchema), AuthController.login);
authRoutes.get('/me', requireAuth, AuthController.me);
