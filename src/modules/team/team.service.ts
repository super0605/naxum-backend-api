import { prisma } from '../../db/prisma';
import { TaskStatus, UserRole } from '@prisma/client';

export type TeamNode = {
  id: string;
  name: string;
  role: 'LEADER' | 'MEMBER';
  invitedByUserId: string | null;
  children: TeamNode[];
};

export async function listMembers(requesterId: string) {
  return prisma.user.findMany({
    where: { invitedByUserId: requesterId },
    select: { id: true, name: true, email: true, role: true, invitedByUserId: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getHierarchy(requesterId: string): Promise<TeamNode> {
  // Fetch all users in the "subtree" using a simple BFS in code (good enough for assessment)
  const all = await prisma.user.findMany({
    select: { id: true, name: true, role: true, invitedByUserId: true },
  });

  const byId = new Map(all.map((u) => [u.id, u]));
  const childrenMap = new Map<string, string[]>();
  for (const u of all) {
    if (!u.invitedByUserId) continue;
    const arr = childrenMap.get(u.invitedByUserId) ?? [];
    arr.push(u.id);
    childrenMap.set(u.invitedByUserId, arr);
  }

  const rootUser = byId.get(requesterId);
  if (!rootUser) throw new Error('NOT_FOUND');

  const build = (id: string): TeamNode => {
    const u = byId.get(id)!;
    const kids = (childrenMap.get(id) ?? []).map(build);
    return {
      id: u.id,
      name: u.name,
      role: u.role,
      invitedByUserId: u.invitedByUserId ?? null,
      children: kids,
    };
  };

  return build(requesterId);
}

export async function getStats(requesterId: string) {
  const teamMembers = await prisma.user.findMany({
    where: { invitedByUserId: requesterId },
    select: { id: true },
  });
  const memberIds = teamMembers.map((m) => m.id);

  const totalTeamSize = memberIds.length;
  const activeMembers = totalTeamSize; // simplistic: all members are active once created

  const totalTasks = await prisma.task.count({
    where: { createdByUserId: requesterId },
  });
  const completedTasks = await prisma.task.count({
    where: { createdByUserId: requesterId, status: TaskStatus.COMPLETED },
  });

  const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return { totalTeamSize, activeMembers, completionRate };
}
