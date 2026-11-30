export class ApplicationException extends Error {
  constructor(message: string, public statusCode: number, options?: ErrorOptions) {
    super(message, options);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}
export class BadRequestException extends ApplicationException {
  constructor(message: string, options?: ErrorOptions) { super(message, 400, options); }
}
export class UnauthorizedException extends ApplicationException {
  constructor(message: string, options?: ErrorOptions) { super(message, 401, options); }
}
export class NotFoundException extends ApplicationException {
  constructor(message: string, options?: ErrorOptions) { super(message, 404, options); }
}
export class ConflictRequestException extends ApplicationException {
  constructor(message: string, options?: ErrorOptions) { super(message, 409, options); }
}
