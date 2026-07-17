import { plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';

export async function validateDto<T extends object>(
  cls: new () => T,
  data: object,
): Promise<ValidationError[]> {
  const instance = plainToInstance(cls, data);
  return validate(instance);
}

export function getFieldErrors(
  errors: ValidationError[],
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};

  for (const error of errors) {
    if (error.constraints) {
      fieldErrors[error.property] = Object.values(error.constraints).join(
        ', ',
      );
    }
  }

  return fieldErrors;
}
