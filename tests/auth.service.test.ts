import { register, login } from '../src/modules/auth/auth.service';
import { prisma } from '../src/db/prisma';

beforeAll(async () => {
  // assumes test DB configured via DATABASE_URL
  await prisma.task.deleteMany();
  await prisma.invitation.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

test('register + login works', async () => {
  const reg = await register({
    email: 'leader@example.com',
    phone: '+1234567890',
    password: 'password123',
    name: 'Leader',
    role: 'LEADER',
  });

  expect(reg.user.email).toBe('leader@example.com');
  expect(reg.user.phone).toBe('+1234567890');
  expect(reg.token).toBeTruthy();

  const auth = await login({ email: 'leader@example.com', password: 'password123' });
  expect(auth.user.id).toBe(reg.user.id);
  expect(auth.user.phone).toBe('+1234567890');
  expect(auth.token).toBeTruthy();
});

test('register fails with duplicate email', async () => {
  await register({
    email: 'duplicate@example.com',
    phone: '+1111111111',
    password: 'password123',
    name: 'User 1',
    role: 'LEADER',
  });

  await expect(
    register({
      email: 'duplicate@example.com',
      phone: '+2222222222',
      password: 'password123',
      name: 'User 2',
      role: 'LEADER',
    }),
  ).rejects.toThrow('EMAIL_TAKEN');
});

test('register fails with duplicate phone', async () => {
  await register({
    email: 'user1@example.com',
    phone: '+9999999999',
    password: 'password123',
    name: 'User 1',
    role: 'LEADER',
  });

  await expect(
    register({
      email: 'user2@example.com',
      phone: '+9999999999',
      password: 'password123',
      name: 'User 2',
      role: 'LEADER',
    }),
  ).rejects.toThrow('PHONE_TAKEN');
});
