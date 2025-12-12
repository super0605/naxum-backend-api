import { prisma } from '../../db/prisma';
import { TaskStatus } from '@prisma/client';

export async function createTask(params: {
  createdByUserId: string;
  assignedToUserId: string;
  title: string;
  description?: string;
}) {
  // ensure assigned user belongs to creator's team (direct report)
  const member = await prisma.user.findFirst({
    where: { id: params.assignedToUserId, invitedByUserId: params.createdByUserId },
    select: { id: true },
  });
  if (!member) throw new Error('NOT_IN_TEAM');

  // Check for duplicate task: same title, same assigned user, same creator, and status is OPEN
  const existingTask = await prisma.task.findFirst({
    where: {
      createdByUserId: params.createdByUserId,
      assignedToUserId: params.assignedToUserId,
      title: params.title,
      status: TaskStatus.OPEN,
    },
  });

  if (existingTask) {
    throw new Error('DUPLICATE_TASK');
  }

  return prisma.task.create({
    data: {
      createdByUserId: params.createdByUserId,
      assignedToUserId: params.assignedToUserId,
      title: params.title,
      description: params.description,
    },
  });
}

export async function getTask(params: {
  taskId: string;
  requesterUserId: string;
  requesterRole: 'LEADER' | 'MEMBER';
}) {
  const task = await prisma.task.findUnique({
    where: { id: params.taskId },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  if (!task) throw new Error('NOT_FOUND');

  // Authorization: Leaders can see tasks they created, Members can see tasks assigned to them
  if (params.requesterRole === 'LEADER' && task.createdByUserId !== params.requesterUserId) {
    throw new Error('FORBIDDEN');
  }
  if (params.requesterRole === 'MEMBER' && task.assignedToUserId !== params.requesterUserId) {
    throw new Error('FORBIDDEN');
  }

  return task;
}

export async function listTasks(params: {
  requesterUserId: string;
  requesterRole: 'LEADER' | 'MEMBER';
  status?: 'OPEN' | 'COMPLETED';
  assignedToUserId?: string;
}) {
  // Leaders: tasks they created. Members: tasks assigned to them.
  const where: any = {};
  if (params.requesterRole === 'LEADER') {
    where.createdByUserId = params.requesterUserId;
  } else {
    where.assignedToUserId = params.requesterUserId;
  }
  if (params.status) where.status = params.status;
  if (params.assignedToUserId && params.requesterRole === 'LEADER') {
    where.assignedToUserId = params.assignedToUserId;
  }

  return prisma.task.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      assignedTo: { select: { id: true, name: true } },
    },
  });
}

export async function completeTask(params: { requesterUserId: string; requesterRole: 'LEADER' | 'MEMBER'; id: string }) {
  const task = await prisma.task.findUnique({ where: { id: params.id } });
  if (!task) throw new Error('NOT_FOUND');

  // Members can only complete their own tasks; leaders can complete tasks they created.
  if (params.requesterRole === 'MEMBER' && task.assignedToUserId !== params.requesterUserId) throw new Error('FORBIDDEN');
  if (params.requesterRole === 'LEADER' && task.createdByUserId !== params.requesterUserId) throw new Error('FORBIDDEN');

  if (task.status === TaskStatus.COMPLETED) return task;

  return prisma.task.update({
    where: { id: params.id },
    data: { status: TaskStatus.COMPLETED, completedAt: new Date() },
  });
}

export async function completionByMember(createdByUserId: string) {
  const tasks = await prisma.task.findMany({
    where: { createdByUserId },
    include: { assignedTo: { select: { id: true, name: true } } },
  });

  const map = new Map<string, { memberId: string; memberName: string; total: number; completed: number }>();
  for (const t of tasks) {
    const key = t.assignedToUserId;
    const cur = map.get(key) ?? { memberId: key, memberName: t.assignedTo.name, total: 0, completed: 0 };
    cur.total += 1;
    if (t.status === TaskStatus.COMPLETED) cur.completed += 1;
    map.set(key, cur);
  }
  return Array.from(map.values()).map((x) => ({
    ...x,
    completionRate: x.total === 0 ? 0 : Math.round((x.completed / x.total) * 100),
  }));
}
