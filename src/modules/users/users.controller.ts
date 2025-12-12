import { Request, Response } from 'express';
import * as UsersService from './users.service';

export async function listMembers(req: Request, res: Response) {
  const requesterId = req.user!.userId;
  const members = await UsersService.listTeamMembers(requesterId);
  res.json({ members });
}
