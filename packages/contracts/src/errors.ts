export class ContractError extends Error {
  constructor(message: string, public readonly code: string, public readonly cause?: unknown) {
    super(message); this.name = 'ContractError';
  }
}
export class ValidationError extends ContractError {
  constructor(message: string, public readonly field?: string, cause?: unknown) { super(message, 'VALIDATION_ERROR', cause); this.name = 'ValidationError'; }
}
export class EncodeError extends ContractError {
  constructor(message: string, cause?: unknown) { super(message, 'ENCODE_ERROR', cause); this.name = 'EncodeError'; }
}
export class DecodeError extends ContractError {
  constructor(message: string, cause?: unknown) { super(message, 'DECODE_ERROR', cause); this.name = 'DecodeError'; }
}
export class SyncConflictError extends ContractError {
  constructor(message: string, public readonly serverVersion: number, public readonly clientVersion: number, cause?: unknown) { super(message, 'SYNC_CONFLICT', cause); this.name = 'SyncConflictError'; }
}
export class NotFoundError extends ContractError {
  constructor(resource: string, id: string, cause?: unknown) { super(`${resource} not found: ${id}`, 'NOT_FOUND', cause); this.name = 'NotFoundError'; }
}
export class UnauthorizedError extends ContractError {
  constructor(message = 'Unauthorized', cause?: unknown) { super(message, 'UNAUTHORIZED', cause); this.name = 'UnauthorizedError'; }
}
export function isContractError(err: unknown): err is ContractError { return err instanceof ContractError; }
export function assertDefined<T>(value: T | undefined, message: string): T { if (value === undefined) throw new ValidationError(message); return value; }
export function assertNotNull<T>(value: T | null, message: string): T { if (value === null) throw new ValidationError(message); return value; }
