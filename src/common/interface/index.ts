export * from "./error.interface";
export * from "./response.interface";
export * from "./user.interface";

declare global {
  namespace Express {
    interface Request {
      validate?: any;
      user?: any;
    }
  }
}
