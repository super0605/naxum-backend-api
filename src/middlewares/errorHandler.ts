import { NextFunction, Request, Response } from 'express';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  console.error('Error:', err);

  // Handle known error types
  if (err instanceof Error) {
    // Prisma errors
    if (err.name === 'PrismaClientKnownRequestError') {
      const prismaError = err as any;
      if (prismaError.code === 'P2002') {
        return res.status(409).json({ error: 'A record with this value already exists' });
      }
      if (prismaError.code === 'P2025') {
        return res.status(404).json({ error: 'Record not found' });
      }
    }

    // Validation errors (from Zod)
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: 'Validation error', details: (err as any).errors });
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  }

  // Default to 500
  res.status(500).json({ error: 'Internal server error' });
}
