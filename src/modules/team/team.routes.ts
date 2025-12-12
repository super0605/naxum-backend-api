import { Router } from 'express';
import { requireAuth, requireRole } from '../../middlewares/auth';
import * as TeamController from './team.controller';

export const teamRoutes = Router();

teamRoutes.get('/members', requireAuth, requireRole(['LEADER']), TeamController.members);
teamRoutes.get('/hierarchy', requireAuth, requireRole(['LEADER']), TeamController.hierarchy);
teamRoutes.get('/stats', requireAuth, requireRole(['LEADER']), TeamController.stats);
