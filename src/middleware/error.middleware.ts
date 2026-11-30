import type { NextFunction, Request, Response } from "express";
import type { IError } from "../common/interface";

export const globalErrorHandling = (error: IError, req: Request, res: Response, next: NextFunction) => {
  const status = error.statusCode ?? (["JsonWebTokenError", "TokenExpiredError"].includes(error.name) ? 401 : 500);
  return res.status(status).json({
    err_message: status == 500 ? "Something went wrong" : error.message,
    status,
    stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    cause: error.cause,
  });
};
