import { Request, Response } from 'express';
import * as TasksService from './tasks.service';

export async function create(req: Request, res: Response) {
  try {
    const createdByUserId = req.user!.userId;
    const { assignedToUserId, title, description } = req.body as {
      assignedToUserId: string;
      title: string;
      description?: string;
    };
    const task = await TasksService.createTask({ createdByUserId, assignedToUserId, title, description });
    res.status(201).json({ task });
  } catch (e: any) {
    if (e?.message === 'NOT_IN_TEAM') return res.status(403).json({ error: 'Assigned user not in your team' });
    if (e?.message === 'DUPLICATE_TASK') return res.status(409).json({ error: 'A task with the same title already exists for this user' });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function get(req: Request, res: Response) {
  try {
    const requesterUserId = req.user!.userId;
    const requesterRole = req.user!.role;
    const { id } = req.params as { id: string };
    const task = await TasksService.getTask({ taskId: id, requesterUserId, requesterRole });
    res.json({ task });
  } catch (e: any) {
    if (e?.message === 'NOT_FOUND') return res.status(404).json({ error: 'Task not found' });
    if (e?.message === 'FORBIDDEN') return res.status(403).json({ error: 'Forbidden' });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function list(req: Request, res: Response) {
  try {
    const requesterUserId = req.user!.userId;
    const requesterRole = req.user!.role;
    const { status, assignedToUserId } = req.query as { status?: 'OPEN' | 'COMPLETED'; assignedToUserId?: string };
    const tasks = await TasksService.listTasks({ requesterUserId, requesterRole, status, assignedToUserId });
    res.json({ tasks });
  } catch (e: any) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function complete(req: Request, res: Response) {
  try {
    const requesterUserId = req.user!.userId;
    const requesterRole = req.user!.role;
    const { id } = req.params as { id: string };
    const task = await TasksService.completeTask({ requesterUserId, requesterRole, id });
    res.json({ task });
  } catch (e: any) {
    if (e?.message === 'NOT_FOUND') return res.status(404).json({ error: 'Task not found' });
    if (e?.message === 'FORBIDDEN') return res.status(403).json({ error: 'Forbidden' });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function byMember(req: Request, res: Response) {
  try {
    const createdByUserId = req.user!.userId;
    const data = await TasksService.completionByMember(createdByUserId);
    res.json({ data });
  } catch (e: any) {
    res.status(500).json({ error: 'Internal server error' });
  }
}
