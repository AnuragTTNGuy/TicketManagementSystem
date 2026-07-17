export type FieldErrors = Record<string, string>;

export const INVALID_STATUS_TRANSITION_CODE = "INVALID_STATUS_TRANSITION";

export interface TransitionErrorDetails {
  errorCode: typeof INVALID_STATUS_TRANSITION_CODE;
  currentStatus: string;
  requestedStatus: string;
  allowedTransitions: string[];
}

export class ApiError extends Error {
  fieldErrors: FieldErrors;
  statusCode: number;
  errorCode?: string;
  transitionError?: TransitionErrorDetails;

  constructor(
    message: string,
    fieldErrors: FieldErrors = {},
    statusCode = 400,
    options?: {
      errorCode?: string;
      transitionError?: TransitionErrorDetails;
    },
  ) {
    super(message);
    this.name = "ApiError";
    this.fieldErrors = fieldErrors;
    this.statusCode = statusCode;
    this.errorCode = options?.errorCode;
    this.transitionError = options?.transitionError;
  }

  isInvalidStatusTransition(): boolean {
    return this.errorCode === INVALID_STATUS_TRANSITION_CODE;
  }
}

export function getFieldError(
  fieldErrors: FieldErrors,
  field: string,
): string | undefined {
  return fieldErrors[field];
}

export function parseApiError(response: Response, bodyText: string): ApiError {
  try {
    const body = JSON.parse(bodyText) as {
      message?: string | string[];
      fieldErrors?: FieldErrors;
      statusCode?: number;
      errorCode?: string;
      currentStatus?: string;
      requestedStatus?: string;
      allowedTransitions?: string[];
    };

    const fieldErrors = body.fieldErrors ?? {};
    let message = "Something went wrong";

    if (typeof body.message === "string") {
      message = body.message;
    } else if (Array.isArray(body.message)) {
      message = body.message.join(", ");
    }

    if (
      message === "Validation failed" &&
      Object.keys(fieldErrors).length > 0
    ) {
      message = Object.values(fieldErrors).join(" ");
    }

    const transitionError =
      body.errorCode === INVALID_STATUS_TRANSITION_CODE &&
      body.currentStatus &&
      body.requestedStatus &&
      Array.isArray(body.allowedTransitions)
        ? {
            errorCode: INVALID_STATUS_TRANSITION_CODE,
            currentStatus: body.currentStatus,
            requestedStatus: body.requestedStatus,
            allowedTransitions: body.allowedTransitions,
          }
        : undefined;

    return new ApiError(
      message,
      fieldErrors,
      body.statusCode ?? response.status,
      {
        errorCode: body.errorCode,
        transitionError,
      },
    );
  } catch {
    return new ApiError(
      bodyText || `Request failed: ${response.status}`,
      {},
      response.status,
    );
  }
}

export function getErrorState(
  error: unknown,
  fallbackMessage: string,
): { message: string; fieldErrors: FieldErrors } {
  if (error instanceof ApiError) {
    return {
      message: error.message,
      fieldErrors: error.fieldErrors,
    };
  }

  return {
    message: error instanceof Error ? error.message : fallbackMessage,
    fieldErrors: {},
  };
}
