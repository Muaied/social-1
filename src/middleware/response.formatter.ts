import type { NextFunction, Request, Response } from "express";
import type { IResponse } from "../common/interface";
import { successResponse } from "../common/utils";

export const responseFormatter = (handler: (req: Request, res: Response, next: NextFunction) => Promise<IResponse | any>) =>
  async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
    try {
      const result = (await handler(req, res, next)) || {};
      if (res.headersSent) return;
      const { data, status, message } = result;
      return successResponse({ res, data, status, message });
    } catch (error) {
      next(error);
    }
  };
