import { prisma } from '../../db/prisma';
import { hashPassword, verifyPassword } from '../../lib/password';
import { signAccessToken } from '../../lib/jwt';
import { normalizePhone } from '../../lib/phone';
import { UserRole } from '@prisma/client';

export async function register(params: {
  email: string;
  phone: string;
  password: string;
  name: string;
  role: 'LEADER' | 'MEMBER';
}) {
  const email = params.email.toLowerCase().trim();
  const phone = normalizePhone(params.phone);

  const existingEmail = await prisma.user.findUnique({ where: { email } });
  if (existingEmail) throw new Error('EMAIL_TAKEN');

  const existingPhone = await prisma.user.findUnique({ where: { phone } });
  if (existingPhone) throw new Error('PHONE_TAKEN');

  const passwordHash = await hashPassword(params.password);

  const user = await prisma.user.create({
    data: {
      email,
      phone,
      passwordHash,
      name: params.name,
      role: params.role as UserRole,
    },
  });

  const token = signAccessToken({ userId: user.id, role: user.role });

  return {
    user: {
      id: user.id,
      email: user.email,
      phone: user.phone,
      name: user.name,
      role: user.role,
      invitedByUserId: user.invitedByUserId,
      createdAt: user.createdAt,
    },
    token,
  };
}

export async function login(params: { email: string; password: string }) {
  const user = await prisma.user.findUnique({ where: { email: params.email } });
  if (!user) throw new Error('INVALID_CREDENTIALS');

  const ok = await verifyPassword(params.password, user.passwordHash);
  if (!ok) throw new Error('INVALID_CREDENTIALS');

  const token = signAccessToken({ userId: user.id, role: user.role });
  return {
    user: {
      id: user.id,
      email: user.email,
      phone: user.phone,
      name: user.name,
      role: user.role,
      invitedByUserId: user.invitedByUserId,
    },
    token,
  };
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, phone: true, name: true, role: true, invitedByUserId: true, createdAt: true },
  });
  if (!user) throw new Error('NOT_FOUND');
  return user;
}
