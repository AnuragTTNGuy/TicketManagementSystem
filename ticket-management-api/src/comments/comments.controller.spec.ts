import { Test, TestingModule } from '@nestjs/testing';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';

describe('CommentsController', () => {
  let controller: CommentsController;
  const commentsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findByTicket: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommentsController],
      providers: [{ provide: CommentsService, useValue: commentsService }],
    }).compile();

    controller = module.get(CommentsController);
    jest.clearAllMocks();
  });

  it('delegates create to the service', async () => {
    const dto = {
      ticketId: 'ticket-id',
      message: 'Looks good',
      createdBy: 'user-id',
    };
    commentsService.create.mockResolvedValue({ _id: 'comment-id', ...dto });

    await expect(controller.create(dto)).resolves.toEqual({
      _id: 'comment-id',
      ...dto,
    });
    expect(commentsService.create).toHaveBeenCalledWith(dto);
  });

  it('delegates findAll without ticketId to the service', async () => {
    commentsService.findAll.mockResolvedValue([]);

    await expect(controller.findAll()).resolves.toEqual([]);
    expect(commentsService.findAll).toHaveBeenCalled();
    expect(commentsService.findByTicket).not.toHaveBeenCalled();
  });

  it('delegates findAll with ticketId to findByTicket', async () => {
    commentsService.findByTicket.mockResolvedValue([]);

    await expect(controller.findAll('ticket-id')).resolves.toEqual([]);
    expect(commentsService.findByTicket).toHaveBeenCalledWith('ticket-id');
    expect(commentsService.findAll).not.toHaveBeenCalled();
  });

  it('delegates findOne to the service', async () => {
    commentsService.findOne.mockResolvedValue({ _id: 'comment-id' });

    await expect(controller.findOne('comment-id')).resolves.toEqual({
      _id: 'comment-id',
    });
    expect(commentsService.findOne).toHaveBeenCalledWith('comment-id');
  });

  it('delegates update to the service', async () => {
    const dto = { message: 'Updated message' };
    commentsService.update.mockResolvedValue({ _id: 'comment-id', ...dto });

    await expect(controller.update('comment-id', dto)).resolves.toEqual({
      _id: 'comment-id',
      ...dto,
    });
    expect(commentsService.update).toHaveBeenCalledWith('comment-id', dto);
  });

  it('delegates remove to the service', async () => {
    commentsService.remove.mockResolvedValue(undefined);

    await expect(controller.remove('comment-id')).resolves.toBeUndefined();
    expect(commentsService.remove).toHaveBeenCalledWith('comment-id');
  });
});
