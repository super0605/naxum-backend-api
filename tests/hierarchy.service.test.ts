import { prisma } from '../src/db/prisma';
import { getHierarchy } from '../src/modules/team/team.service';
import { hashPassword } from '../src/lib/password';

beforeAll(async () => {
  await prisma.task.deleteMany();
  await prisma.invitation.deleteMany();
  await prisma.user.deleteMany();

  const p = await hashPassword('password123');
  const leader = await prisma.user.create({
    data: { email: 'l@x.com', phone: '+1111111111', passwordHash: p, name: 'L', role: 'LEADER' },
  });
  const m1 = await prisma.user.create({
    data: { email: 'm1@x.com', phone: '+2222222222', passwordHash: p, name: 'M1', role: 'MEMBER', invitedByUserId: leader.id },
  });
  await prisma.user.create({
    data: { email: 'm2@x.com', phone: '+3333333333', passwordHash: p, name: 'M2', role: 'MEMBER', invitedByUserId: leader.id },
  });
  await prisma.user.create({
    data: { email: 'm1a@x.com', phone: '+4444444444', passwordHash: p, name: 'M1A', role: 'MEMBER', invitedByUserId: m1.id },
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});

test('builds hierarchy tree', async () => {
  const leader = await prisma.user.findUnique({ where: { email: 'l@x.com' } });
  const tree = await getHierarchy(leader!.id);

  expect(tree.children.length).toBe(2);
  const m1 = tree.children.find((c) => c.name === 'M1');
  expect(m1?.children.length).toBe(1);
});
