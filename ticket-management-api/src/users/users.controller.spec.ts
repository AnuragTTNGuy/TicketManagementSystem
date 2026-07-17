import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController', () => {
  let controller: UsersController;
  const usersService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: usersService }],
    }).compile();

    controller = module.get(UsersController);
    jest.clearAllMocks();
  });

  it('delegates create to the service', async () => {
    const dto = { name: 'Jane Doe', email: 'jane@company.com' };
    usersService.create.mockResolvedValue({ _id: 'user-id', ...dto });

    await expect(controller.create(dto)).resolves.toEqual({
      _id: 'user-id',
      ...dto,
    });
    expect(usersService.create).toHaveBeenCalledWith(dto);
  });

  it('delegates findAll to the service', async () => {
    usersService.findAll.mockResolvedValue([]);

    await expect(controller.findAll()).resolves.toEqual([]);
    expect(usersService.findAll).toHaveBeenCalled();
  });

  it('delegates findOne to the service', async () => {
    usersService.findOne.mockResolvedValue({ _id: 'user-id' });

    await expect(controller.findOne('user-id')).resolves.toEqual({
      _id: 'user-id',
    });
    expect(usersService.findOne).toHaveBeenCalledWith('user-id');
  });

  it('delegates update to the service', async () => {
    const dto = { name: 'Updated Name' };
    usersService.update.mockResolvedValue({ _id: 'user-id', ...dto });

    await expect(controller.update('user-id', dto)).resolves.toEqual({
      _id: 'user-id',
      ...dto,
    });
    expect(usersService.update).toHaveBeenCalledWith('user-id', dto);
  });

  it('delegates remove to the service', async () => {
    usersService.remove.mockResolvedValue(undefined);

    await expect(controller.remove('user-id')).resolves.toBeUndefined();
    expect(usersService.remove).toHaveBeenCalledWith('user-id');
  });
});
