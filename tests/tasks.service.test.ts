import { prisma } from '../src/db/prisma';
import { createTask, completeTask, listTasks } from '../src/modules/tasks/tasks.service';
import { hashPassword } from '../src/lib/password';

let leaderId = '';
let memberId = '';

beforeAll(async () => {
  await prisma.task.deleteMany();
  await prisma.invitation.deleteMany();
  await prisma.user.deleteMany();

  const p = await hashPassword('password123');
  const leader = await prisma.user.create({
    data: { email: 'lead@x.com', phone: '+1111111111', passwordHash: p, name: 'Lead', role: 'LEADER' },
  });
  const member = await prisma.user.create({
    data: { email: 'mem@x.com', phone: '+2222222222', passwordHash: p, name: 'Mem', role: 'MEMBER', invitedByUserId: leader.id },
  });
  leaderId = leader.id;
  memberId = member.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

test('leader can create task for member and member can complete it', async () => {
  const task = await createTask({ createdByUserId: leaderId, assignedToUserId: memberId, title: 'Call prospect' });
  expect(task.title).toBe('Call prospect');

  const tasksForMember = await listTasks({ requesterUserId: memberId, requesterRole: 'MEMBER' });
  expect(tasksForMember.length).toBe(1);

  const done = await completeTask({ requesterUserId: memberId, requesterRole: 'MEMBER', id: task.id });
  expect(done.status).toBe('COMPLETED');
});
