import type { NextFunction, Request, Response } from 'express';
import { AuthValidationError } from '../services/authService.ts';
import { GeminiConfigError } from '../services/geminiClient.ts';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AuthValidationError || err instanceof GeminiConfigError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  console.error('Unhandled server error:', err);

  if (res.headersSent) {
    return;
  }

  res.status(500).json({
    error: 'Something went wrong on our server. Please try again shortly.',
  });
}
