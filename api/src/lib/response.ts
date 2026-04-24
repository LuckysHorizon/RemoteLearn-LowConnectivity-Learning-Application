import type { Response } from 'express';

interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: { code: string; message: string; field?: string } | null;
  meta?: { page?: number; total?: number; server_time: string };
}

export function sendSuccess<T>(res: Response, data: T, status = 200, meta?: Record<string, unknown>) {
  const response: ApiResponse<T> = {
    success: true,
    data,
    error: null,
    meta: {
      server_time: new Date().toISOString(),
      ...meta,
    },
  };
  return res.status(status).json(response);
}

export function sendError(res: Response, code: string, message: string, status = 400, field?: string) {
  const response: ApiResponse<null> = {
    success: false,
    data: null,
    error: { code, message, field },
    meta: { server_time: new Date().toISOString() },
  };
  return res.status(status).json(response);
}
