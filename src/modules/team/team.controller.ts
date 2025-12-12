import { Request, Response } from 'express';
import * as TeamService from './team.service';

export async function members(req: Request, res: Response) {
  try {
    const requesterId = req.user!.userId;
    const members = await TeamService.listMembers(requesterId);
    res.json({ members });
  } catch (e: any) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function hierarchy(req: Request, res: Response) {
  try {
    const requesterId = req.user!.userId;
    const tree = await TeamService.getHierarchy(requesterId);
    res.json({ tree });
  } catch (e: any) {
    if (e?.message === 'NOT_FOUND') return res.status(404).json({ error: 'User not found' });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function stats(req: Request, res: Response) {
  try {
    const requesterId = req.user!.userId;
    const stats = await TeamService.getStats(requesterId);
    res.json({ stats });
  } catch (e: any) {
    res.status(500).json({ error: 'Internal server error' });
  }
}
