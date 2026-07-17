import { NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Model } from 'mongoose';
import { UsersService } from './users.service';
import { User, UserDocument } from './schemas/user.schema';

describe('UsersService', () => {
  let service: UsersService;
  let userModel: jest.Mocked<Model<UserDocument>>;

  const mockUser = {
    _id: 'user-id',
    name: 'Jane Doe',
    email: 'jane@company.com',
    role: 'user',
  } as User;

  beforeEach(async () => {
    userModel = {
      create: jest.fn(),
      find: jest.fn(),
      findById: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      findByIdAndDelete: jest.fn(),
    } as unknown as jest.Mocked<Model<UserDocument>>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getModelToken(User.name),
          useValue: userModel,
        },
      ],
    }).compile();

    service = module.get(UsersService);
  });

  it('creates a user', async () => {
    userModel.create.mockResolvedValue(mockUser as never);

    await expect(
      service.create({
        name: 'Jane Doe',
        email: 'jane@company.com',
      }),
    ).resolves.toEqual(mockUser);
  });

  it('returns all users', async () => {
    userModel.find.mockReturnValue({
      exec: jest.fn().mockResolvedValue([mockUser]),
    } as never);

    await expect(service.findAll()).resolves.toEqual([mockUser]);
  });

  it('returns a user by id', async () => {
    userModel.findById.mockResolvedValue(mockUser as never);

    await expect(service.findOne('user-id')).resolves.toEqual(mockUser);
  });

  it('throws when user is not found', async () => {
    userModel.findById.mockResolvedValue(null);

    await expect(service.findOne('missing-id')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('updates a user', async () => {
    userModel.findByIdAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue(mockUser),
    } as never);

    await expect(
      service.update('user-id', { name: 'Updated Name' }),
    ).resolves.toEqual(mockUser);
  });

  it('throws when updating a missing user', async () => {
    userModel.findByIdAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    } as never);

    await expect(
      service.update('missing-id', { name: 'Updated Name' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('removes a user', async () => {
    userModel.findByIdAndDelete.mockResolvedValue(mockUser as never);

    await expect(service.remove('user-id')).resolves.toBeUndefined();
  });

  it('throws when removing a missing user', async () => {
    userModel.findByIdAndDelete.mockResolvedValue(null);

    await expect(service.remove('missing-id')).rejects.toThrow(
      NotFoundException,
    );
  });
});
