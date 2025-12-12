import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format').min(1, 'Email is required'),
    phone: z.string().min(7, 'Phone number must be at least 7 characters').max(20, 'Phone number too long'),
    password: z.string().min(8, 'Password must be at least 8 characters').max(100, 'Password too long'),
    name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
    role: z.enum(['LEADER', 'MEMBER'], { errorMap: () => ({ message: 'Role must be LEADER or MEMBER' }) }).default('LEADER'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format').min(1, 'Email is required'),
    password: z.string().min(1, 'Password is required'),
  }),
});
