import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth';
import { requireRole } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import * as TasksController from './tasks.controller';
import { completeTaskSchema, createTaskSchema, listTasksSchema } from './tasks.schemas';

export const tasksRoutes = Router();

tasksRoutes.post('/', requireAuth, requireRole(['LEADER']), validate(createTaskSchema), TasksController.create);
tasksRoutes.get('/', requireAuth, validate(listTasksSchema), TasksController.list);
tasksRoutes.get('/:id', requireAuth, TasksController.get);
tasksRoutes.patch('/:id/complete', requireAuth, validate(completeTaskSchema), TasksController.complete);
tasksRoutes.get('/by-member', requireAuth, requireRole(['LEADER']), TasksController.byMember);
