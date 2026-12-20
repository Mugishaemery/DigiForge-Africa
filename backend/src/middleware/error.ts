import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/environment';
import { HttpError } from '../utils/http';

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: 'Route not found' });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err instanceof ZodError) {
    const message = err.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join('; ');
    return res.status(400).json({ error: message });
  }
  const e = err as { name?: string; code?: number };
  if (e?.name === 'CastError') return res.status(400).json({ error: 'Invalid identifier' });
  if (e?.code === 11000) return res.status(409).json({ error: 'Duplicate value' });
  console.error('[error]', err);
  res.status(500).json({ error: env.isProd ? 'Internal server error' : String((err as Error)?.message ?? err) });
}
