export class AppError extends Error {
  public readonly statusCode: number;
  public readonly meta?: { code: string };

  constructor(message: string, statusCode: number, meta?: { code: string }) {
    super(message);
    this.statusCode = statusCode;
    this.meta = meta;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
