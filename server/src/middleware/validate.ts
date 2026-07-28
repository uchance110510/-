import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ZodType } from 'zod';

type RequestPart = 'body' | 'params' | 'query';

export function validate<T>(schema: ZodType<T>, source: RequestPart = 'body'): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction): void => {
    const result = schema.safeParse(request[source]);

    if (!result.success) {
      next(result.error);
      return;
    }

    Object.assign(request[source], result.data);
    next();
  };
}
