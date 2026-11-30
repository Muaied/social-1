import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { BadRequestException } from "../common/exception";

export const validation = (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
  const result = schema.safeParse({ body: req.body, params: req.params, query: req.query });
  if (!result.success) {
    throw new BadRequestException("Validation Error", {
      cause: result.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    });
  }
  req.validate = result.data;
  next();
};
