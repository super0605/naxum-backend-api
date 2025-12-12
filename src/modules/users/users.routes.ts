import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth';
import * as UsersController from './users.controller';

export const usersRoutes = Router();

usersRoutes.get('/members', requireAuth, UsersController.listMembers);
