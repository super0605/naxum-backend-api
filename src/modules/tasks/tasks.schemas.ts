import { z } from 'zod';

export const createTaskSchema = z.object({
  body: z.object({
    assignedToUserId: z.string().min(1, 'Assigned user ID is required'),
    title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
    description: z.string().max(1000, 'Description too long').optional(),
  }),
});

export const listTasksSchema = z.object({
  query: z.object({
    status: z.enum(['OPEN', 'COMPLETED'], { errorMap: () => ({ message: 'Status must be OPEN or COMPLETED' }) }).optional(),
    assignedToUserId: z.string().min(1).optional(),
  }),
});

export const completeTaskSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Task ID is required'),
  }),
});
