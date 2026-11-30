import type { NextFunction, Request, Response } from "express";
import { TokenTypeEnum } from "../common/enum";
import { UnauthorizedException } from "../common/exception";
import { UserRepository } from "../common/repository";
import { decodeToken } from "../common/utils";

export const authentication = (type: TokenTypeEnum = TokenTypeEnum.ACCESS) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [bearer, token] = req.headers.authorization?.split(" ") ?? [];
    if (bearer !== "Bearer" || !token) throw new UnauthorizedException("Missing or invalid authorization header");
    const decoded = decodeToken(token, type);
    if (!decoded) throw new UnauthorizedException("Invalid token");
    const user = await new UserRepository().findById({ id: decoded.payload._id });
    if (!user) throw new UnauthorizedException("User not found");
    req.user = user;
    next();
  } catch (error) { next(error); }
};
