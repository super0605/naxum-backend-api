import { Router } from 'express';
import { requireAuth, requireRole } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import * as InvitationsController from './invitations.controller';
import { createInvitationSchema, checkInvitationStatusSchema } from './invitations.schemas';

export const invitationsRoutes = Router();

// Leader
invitationsRoutes.post(
  '/',
  requireAuth,
  requireRole(['LEADER']),
  validate(createInvitationSchema),
  InvitationsController.create,
);
invitationsRoutes.get('/', requireAuth, requireRole(['LEADER']), InvitationsController.listLeader);
invitationsRoutes.post(
  '/check-status',
  requireAuth,
  requireRole(['LEADER']),
  validate(checkInvitationStatusSchema),
  InvitationsController.checkStatus,
);

// Member
invitationsRoutes.get('/my', requireAuth, requireRole(['MEMBER']), InvitationsController.listMy);
invitationsRoutes.post('/:id/accept', requireAuth, requireRole(['MEMBER']), InvitationsController.acceptMy);
invitationsRoutes.post('/:id/decline', requireAuth, requireRole(['MEMBER']), InvitationsController.declineMy);
