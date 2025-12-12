import { Request, Response } from 'express';
import * as AuthService from './auth.service';

export async function register(req: Request, res: Response) {
  try {
    const { email, phone, password, name, role } = req.body as {
      email: string;
      phone: string;
      password: string;
      name: string;
      role: 'LEADER' | 'MEMBER';
    };
    const result = await AuthService.register({ email, phone, password, name, role });
    res.status(201).json(result);
  } catch (e: any) {
    if (e?.message === 'EMAIL_TAKEN') return res.status(409).json({ error: 'Email already in use' });
    if (e?.message === 'PHONE_TAKEN') return res.status(409).json({ error: 'Phone number already in use' });
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const result = await AuthService.login({ email, password });
    res.json(result);
  } catch (e: any) {
    if (e?.message === 'INVALID_CREDENTIALS') return res.status(401).json({ error: 'Invalid credentials' });
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function me(req: Request, res: Response) {
  try {
    const userId = req.user!.userId;
    const user = await AuthService.getMe(userId);
    res.json({ user });
  } catch (e: any) {
    if (e?.message === 'NOT_FOUND') return res.status(404).json({ error: 'User not found' });
    return res.status(500).json({ error: 'Internal server error' });
  }
}
