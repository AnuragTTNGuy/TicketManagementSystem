import { BadRequestException, ValidationPipe } from '@nestjs/common';

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: {
      enableImplicitConversion: true,
    },
    exceptionFactory: (errors) => {
      const fieldErrors: Record<string, string> = {};

      for (const error of errors) {
        if (error.constraints) {
          fieldErrors[error.property] = Object.values(error.constraints).join(
            ', ',
          );
        }
      }

      return new BadRequestException({
        message: 'Validation failed',
        fieldErrors,
      });
    },
  });
}
