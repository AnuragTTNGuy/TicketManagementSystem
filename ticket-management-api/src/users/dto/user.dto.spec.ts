import { getFieldErrors, validateDto } from '../../test/validate-dto';
import { CreateUserDto, UpdateUserDto } from './user.dto';

describe('CreateUserDto', () => {
  it('accepts valid input', async () => {
    const errors = await validateDto(CreateUserDto, {
      name: 'Jane Doe',
      email: 'jane@company.com',
      role: 'agent',
    });

    expect(errors).toHaveLength(0);
  });

  it('requires name and email', async () => {
    const fieldErrors = getFieldErrors(await validateDto(CreateUserDto, {}));

    expect(fieldErrors.name).toBeDefined();
    expect(fieldErrors.email).toBeDefined();
  });

  it('rejects invalid email', async () => {
    const fieldErrors = getFieldErrors(
      await validateDto(CreateUserDto, {
        name: 'Jane Doe',
        email: 'not-an-email',
      }),
    );

    expect(fieldErrors.email).toContain('valid email');
  });

  it('rejects invalid role', async () => {
    const fieldErrors = getFieldErrors(
      await validateDto(CreateUserDto, {
        name: 'Jane Doe',
        email: 'jane@company.com',
        role: 'superuser',
      }),
    );

    expect(fieldErrors.role).toContain('admin, agent, or user');
  });
});

describe('UpdateUserDto', () => {
  it('accepts partial updates', async () => {
    const errors = await validateDto(UpdateUserDto, {
      email: 'updated@company.com',
    });

    expect(errors).toHaveLength(0);
  });

  it('rejects empty name', async () => {
    const fieldErrors = getFieldErrors(
      await validateDto(UpdateUserDto, { name: '' }),
    );

    expect(fieldErrors.name).toContain('cannot be empty');
  });
});
