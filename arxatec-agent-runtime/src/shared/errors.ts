export class AgentRuntimeError extends Error {
  readonly code: string;
  readonly statusCode: number;
  readonly details?: Record<string, unknown>;

  constructor(
    code: string,
    message: string,
    statusCode = 500,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'AgentRuntimeError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export class ToolExecutionError extends AgentRuntimeError {
  constructor(toolName: string, message: string, details?: Record<string, unknown>) {
    super('TOOL_EXECUTION_FAILED', `Tool "${toolName}": ${message}`, 422, details);
    this.name = 'ToolExecutionError';
  }
}

export class ValidationError extends AgentRuntimeError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('VALIDATION_ERROR', message, 400, details);
    this.name = 'ValidationError';
  }
}

export class RetryExhaustedError extends AgentRuntimeError {
  constructor(operation: string, attempts: number) {
    super('RETRY_EXHAUSTED', `${operation} failed after ${attempts} attempts`, 503, {
      operation,
      attempts,
    });
    this.name = 'RetryExhaustedError';
  }
}
