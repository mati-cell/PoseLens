export class DomainError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = new.target.name;
    this.code = code;
  }
}

export class InvalidBurstError extends DomainError {
  constructor(message: string) {
    super('INVALID_BURST', message);
  }
}
