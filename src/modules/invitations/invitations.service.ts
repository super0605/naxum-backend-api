import { prisma } from '../../db/prisma';
import crypto from 'crypto';
import { InvitationStatus } from '@prisma/client';
import { normalizePhone } from '../../lib/phone';

export async function createInvitation(
  inviterUserId: string,
  inviteePhoneRaw: string,
  inviteeName?: string,
) {
  const inviteePhone = normalizePhone(inviteePhoneRaw);
  
  // Check if phone number belongs to a registered user who is already in the team
  const existingUser = await prisma.user.findUnique({
    where: { phone: inviteePhone },
    select: { id: true, invitedByUserId: true },
  });

  if (existingUser && existingUser.invitedByUserId === inviterUserId) {
    throw new Error('ALREADY_MEMBER');
  }

  // Check for existing pending invitation from the same inviter to the same phone
  const existingPending = await prisma.invitation.findFirst({
    where: {
      inviterUserId,
      inviteePhone,
      status: InvitationStatus.PENDING,
    },
  });

  if (existingPending) {
    throw new Error('DUPLICATE_INVITATION');
  }

  // Also check if the user is already a member (invitation was accepted)
  const existingAccepted = await prisma.invitation.findFirst({
    where: {
      inviterUserId,
      inviteePhone,
      status: InvitationStatus.ACCEPTED,
    },
  });

  if (existingAccepted) {
    throw new Error('ALREADY_INVITED');
  }

  const token = crypto.randomBytes(24).toString('hex');

  const invitation = await prisma.invitation.create({
    data: { inviterUserId, inviteePhone, inviteeName, token },
  });

  return { invitation, inviteUrl: `naxum://invite?token=${token}` };
}

export async function listLeaderInvitations(inviterUserId: string) {
  return prisma.invitation.findMany({
    where: { inviterUserId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function listMyInvitations(phoneRaw: string) {
  const phone = normalizePhone(phoneRaw);
  return prisma.invitation.findMany({
    where: { inviteePhone: phone },
    orderBy: { createdAt: 'desc' },
  });
}

export async function acceptMyInvitation(params: {
  invitationId: string;
  userId: string;
  userPhoneRaw: string;
}) {
  const phone = normalizePhone(params.userPhoneRaw);

  const inv = await prisma.invitation.findUnique({ where: { id: params.invitationId } });
  if (!inv) throw new Error('NOT_FOUND');
  if (inv.inviteePhone !== phone) throw new Error('PHONE_MISMATCH');
  if (inv.status !== InvitationStatus.PENDING) throw new Error('NOT_PENDING');

  // 1) mark invitation accepted and link inviteeUserId
  const updated = await prisma.invitation.update({
    where: { id: inv.id },
    data: { status: InvitationStatus.ACCEPTED, inviteeUserId: params.userId },
  });

  // 2) attach member to leader hierarchy if not already set
  await prisma.user.update({
    where: { id: params.userId },
    data: { invitedByUserId: inv.inviterUserId },
  });

  return updated;
}

export async function declineMyInvitation(params: {
  invitationId: string;
  userId: string;
  userPhoneRaw: string;
}) {
  const phone = normalizePhone(params.userPhoneRaw);

  const inv = await prisma.invitation.findUnique({ where: { id: params.invitationId } });
  if (!inv) throw new Error('NOT_FOUND');
  if (inv.inviteePhone !== phone) throw new Error('PHONE_MISMATCH');
  if (inv.status !== InvitationStatus.PENDING) throw new Error('NOT_PENDING');

  return prisma.invitation.update({
    where: { id: inv.id },
    data: { status: InvitationStatus.DECLINED, inviteeUserId: params.userId },
  });
}

export async function checkInvitationStatus(inviterUserId: string, phoneNumbers: string[]) {
  // Create a map of normalized phone -> original phone(s) for response mapping
  // Note: Multiple formats might normalize to the same number, we'll use the first occurrence
  const normalizedToOriginal = new Map<string, string>();
  const normalizedPhones: string[] = [];
  
  for (const originalPhone of phoneNumbers) {
    const normalized = normalizePhone(originalPhone);
    if (!normalizedToOriginal.has(normalized)) {
      normalizedToOriginal.set(normalized, originalPhone);
    }
    normalizedPhones.push(normalized);
  }
  
  // Get all invitations for these phone numbers from this inviter
  const invitations = await prisma.invitation.findMany({
    where: {
      inviterUserId,
      inviteePhone: { in: normalizedPhones },
    },
    select: {
      inviteePhone: true,
      status: true,
    },
  });

  // Get all users with these phone numbers who are already team members
  const teamMembers = await prisma.user.findMany({
    where: {
      phone: { in: normalizedPhones },
      invitedByUserId: inviterUserId,
    },
    select: {
      phone: true,
    },
  });

  const memberPhones = new Set(teamMembers.map(m => m.phone));
  const invitationMap = new Map(invitations.map(inv => [inv.inviteePhone, inv.status]));

  // Build response array - iterate through original phone numbers to preserve order
  const statusList: Array<{ phone: string; status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'MEMBER' | 'NOT_INVITED'; canInvite: boolean }> = [];
  const processedNormalized = new Set<string>();

  for (const originalPhone of phoneNumbers) {
    const normalized = normalizePhone(originalPhone);
    
    // Skip if we've already processed this normalized phone (duplicate formats)
    if (processedNormalized.has(normalized)) continue;
    processedNormalized.add(normalized);
    
    if (memberPhones.has(normalized)) {
      statusList.push({ phone: originalPhone, status: 'MEMBER', canInvite: false });
    } else {
      const invStatus = invitationMap.get(normalized);
      if (invStatus === InvitationStatus.PENDING) {
        statusList.push({ phone: originalPhone, status: 'PENDING', canInvite: false });
      } else if (invStatus === InvitationStatus.ACCEPTED) {
        statusList.push({ phone: originalPhone, status: 'ACCEPTED', canInvite: false });
      } else if (invStatus === InvitationStatus.DECLINED) {
        statusList.push({ phone: originalPhone, status: 'DECLINED', canInvite: true }); // Can re-invite if declined
      } else {
        statusList.push({ phone: originalPhone, status: 'NOT_INVITED', canInvite: true });
      }
    }
  }

  return statusList;
}
