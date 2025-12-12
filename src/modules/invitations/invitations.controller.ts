import { Request, Response } from 'express';
import * as InvitationsService from './invitations.service';
import { prisma } from '../../db/prisma';

export async function create(req: Request, res: Response) {
  try {
    const { inviteePhone, inviteeName } = req.body;
    const result = await InvitationsService.createInvitation(req.user!.userId, inviteePhone, inviteeName);
    res.status(201).json(result);
  } catch (e: any) {
    if (e?.message === 'DUPLICATE_INVITATION') {
      return res.status(409).json({ error: 'A pending invitation already exists for this phone number' });
    }
    if (e?.message === 'ALREADY_INVITED') {
      return res.status(409).json({ error: 'This user has already been invited and accepted' });
    }
    if (e?.message === 'ALREADY_MEMBER') {
      return res.status(409).json({ error: 'This user is already a member of your team' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function listLeader(req: Request, res: Response) {
  try {
    const invitations = await InvitationsService.listLeaderInvitations(req.user!.userId);
    res.json({ invitations });
  } catch (e: any) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function listMy(req: Request, res: Response) {
  const me = await prisma.user.findUnique({ where: { id: req.user!.userId } });
  if (!me) return res.status(404).json({ error: 'User not found' });

  const invitations = await InvitationsService.listMyInvitations(me.phone);
  res.json({ invitations });
}

export async function acceptMy(req: Request, res: Response) {
  const me = await prisma.user.findUnique({ where: { id: req.user!.userId } });
  if (!me) return res.status(404).json({ error: 'User not found' });

  try {
    const invitation = await InvitationsService.acceptMyInvitation({
      invitationId: req.params.id,
      userId: me.id,
      userPhoneRaw: me.phone,
    });
    res.json({ invitation });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
}

export async function declineMy(req: Request, res: Response) {
  const me = await prisma.user.findUnique({ where: { id: req.user!.userId } });
  if (!me) return res.status(404).json({ error: 'User not found' });

  try {
    const invitation = await InvitationsService.declineMyInvitation({
      invitationId: req.params.id,
      userId: me.id,
      userPhoneRaw: me.phone,
    });
    res.json({ invitation });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
}

export async function checkStatus(req: Request, res: Response) {
  try {
    const { phoneNumbers } = req.body as { phoneNumbers: string[] };
    const statusList = await InvitationsService.checkInvitationStatus(req.user!.userId, phoneNumbers);
    res.json({ statuses: statusList });
  } catch (e: any) {
    res.status(500).json({ error: 'Internal server error' });
  }
}
