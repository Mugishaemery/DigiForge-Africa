import { NextFunction, Request, RequestHandler, Response } from 'express';
import { Types } from 'mongoose';

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };

const OBJECT_ID = /^[a-f0-9]{24}$/i;

export function parseId(id: unknown): string {
  if (typeof id !== 'string' || !OBJECT_ID.test(id)) throw new HttpError(400, 'Invalid id');
  return id;
}

export const oid = (id: string) => new Types.ObjectId(id);
