export class AppError extends Error {
    code: string;
    statusCode: number;

    constructor(
        message: string,
        code: string,
        statusCode: number = 500
    ) {
        super(message);
        this.name = 'AppError';
        this.code = code;
        this.statusCode = statusCode;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if (typeof (Error as any).captureStackTrace === 'function') {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (Error as any).captureStackTrace(this, AppError);
        }
    }
}

export class ValidationError extends AppError {
    constructor(message: string) {
        super(message, 'VALIDATION_ERROR', 400);
        this.name = 'ValidationError';
    }
}

export class NotFoundError extends AppError {
    constructor(resource: string) {
        super(`${resource} not found`, 'NOT_FOUND', 404);
        this.name = 'NotFoundError';
    }
}

export class UnauthorizedError extends AppError {
    constructor(message: string = 'Unauthorized') {
        super(message, 'UNAUTHORIZED', 401);
        this.name = 'UnauthorizedError';
    }
}

export class ForbiddenError extends AppError {
    constructor(message: string = 'Forbidden') {
        super(message, 'FORBIDDEN', 403);
        this.name = 'ForbiddenError';
    }
}

export class ErrorHandler {
    static handle(error: unknown): AppError {
        if (error instanceof AppError) {
            return error;
        }

        if (error instanceof Error) {
            return new AppError(error.message, 'INTERNAL_ERROR', 500);
        }

        if (typeof error === 'string') {
            return new AppError(error, 'INTERNAL_ERROR', 500);
        }

        return new AppError('An unknown error occurred', 'UNKNOWN_ERROR', 500);
    }

    static getMessage(error: unknown): string {
        if (error instanceof Error) {
            return error.message;
        }

        if (typeof error === 'string') {
            return error;
        }

        return 'An unknown error occurred';
    }
}
