import type { Response } from "express";

export const successResponse = <T = any>({
  res, message = "Done", data = undefined, status = 200,
}: { res: Response; message?: string; data?: T; status?: number }): Response =>
  res.status(status).json({ message, status, data });
