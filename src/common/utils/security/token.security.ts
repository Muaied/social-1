import jwt from "jsonwebtoken";
import { RoleEnum, TokenTypeEnum } from "../../enum";
import {
  ACCESS_ADMIN_TOKEN_SIGNATURE, ACCESS_TOKEN_EXPIRES_IN, ACCESS_USER_TOKEN_SIGNATURE,
  REFRESH_ADMIN_TOKEN_SIGNATURE, REFRESH_TOKEN_EXPIRES_IN, REFRESH_USER_TOKEN_SIGNATURE,
} from "../../../config";

export const getSignature = (role: RoleEnum, type: TokenTypeEnum): string => {
  if (type == TokenTypeEnum.ACCESS) return role == RoleEnum.ADMIN ? ACCESS_ADMIN_TOKEN_SIGNATURE : ACCESS_USER_TOKEN_SIGNATURE;
  return role == RoleEnum.ADMIN ? REFRESH_ADMIN_TOKEN_SIGNATURE : REFRESH_USER_TOKEN_SIGNATURE;
};

export const generateToken = ({ payload, role, type }: { payload: object; role: RoleEnum; type: TokenTypeEnum }): string =>
  jwt.sign(payload, getSignature(role, type), {
    expiresIn: type == TokenTypeEnum.ACCESS ? ACCESS_TOKEN_EXPIRES_IN : REFRESH_TOKEN_EXPIRES_IN,
  });

export const generateCredentials = (user: { _id: any; role: RoleEnum }) => ({
  accessToken: generateToken({ payload: { _id: String(user._id) }, role: user.role, type: TokenTypeEnum.ACCESS }),
  refreshToken: generateToken({ payload: { _id: String(user._id) }, role: user.role, type: TokenTypeEnum.REFRESH }),
});

export const verifyToken = ({ token, role, type }: { token: string; role: RoleEnum; type: TokenTypeEnum }) =>
  jwt.verify(token, getSignature(role, type)) as jwt.JwtPayload & { _id: string };

export const decodeToken = (token: string, type: TokenTypeEnum) => {
  for (const role of [RoleEnum.USER, RoleEnum.ADMIN]) {
    try { return { payload: verifyToken({ token, role, type }), role }; } catch { }
  }
  return null;
};
