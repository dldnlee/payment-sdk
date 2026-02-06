/**
 * Base error class for all payment SDK errors
 */
export class PaymentSDKError extends Error {
  public readonly code: string;
  public readonly originalError?: unknown;

  constructor(message: string, code: string, originalError?: unknown) {
    super(message);
    this.name = 'PaymentSDKError';
    this.code = code;
    this.originalError = originalError;

    // Maintains proper stack trace in V8 environments
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      originalError:
        this.originalError instanceof Error
          ? { message: this.originalError.message, name: this.originalError.name }
          : this.originalError,
    };
  }
}
