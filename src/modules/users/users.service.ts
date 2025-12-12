import { prisma } from '../../db/prisma';

export async function listTeamMembers(inviterUserId: string) {
  return prisma.user.findMany({
    where: { invitedByUserId: inviterUserId },
    select: { id: true, name: true, email: true, role: true, invitedByUserId: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
}
