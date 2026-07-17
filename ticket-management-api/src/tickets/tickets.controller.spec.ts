import { Test, TestingModule } from '@nestjs/testing';
import { TicketsController } from './tickets.controller';
import { TicketsService } from './tickets.service';
import { TicketStatus } from './schemas/ticket.schema';

describe('TicketsController', () => {
  let controller: TicketsController;
  const ticketsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    updateStatus: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TicketsController],
      providers: [{ provide: TicketsService, useValue: ticketsService }],
    }).compile();

    controller = module.get(TicketsController);
    jest.clearAllMocks();
  });

  it('delegates create to the service', async () => {
    const dto = {
      title: 'Login issue',
      description: 'Users cannot sign in',
      createdBy: 'user-id',
    };
    ticketsService.create.mockResolvedValue({ _id: 'ticket-id', ...dto });

    await expect(controller.create(dto)).resolves.toEqual({
      _id: 'ticket-id',
      ...dto,
    });
    expect(ticketsService.create).toHaveBeenCalledWith(dto);
  });

  it('delegates findAll with query to the service', async () => {
    const query = { search: 'login', status: TicketStatus.OPEN };
    ticketsService.findAll.mockResolvedValue([]);

    await expect(controller.findAll(query)).resolves.toEqual([]);
    expect(ticketsService.findAll).toHaveBeenCalledWith(query);
  });

  it('delegates findOne to the service', async () => {
    ticketsService.findOne.mockResolvedValue({ _id: 'ticket-id' });

    await expect(controller.findOne('ticket-id')).resolves.toEqual({
      _id: 'ticket-id',
    });
    expect(ticketsService.findOne).toHaveBeenCalledWith('ticket-id');
  });

  it('delegates updateStatus to the service', async () => {
    const dto = { status: TicketStatus.IN_PROGRESS };
    ticketsService.updateStatus.mockResolvedValue({
      _id: 'ticket-id',
      status: TicketStatus.IN_PROGRESS,
    });

    await expect(controller.updateStatus('ticket-id', dto)).resolves.toEqual({
      _id: 'ticket-id',
      status: TicketStatus.IN_PROGRESS,
    });
    expect(ticketsService.updateStatus).toHaveBeenCalledWith('ticket-id', dto);
  });

  it('delegates update to the service', async () => {
    const dto = { title: 'Updated title' };
    ticketsService.update.mockResolvedValue({ _id: 'ticket-id', ...dto });

    await expect(controller.update('ticket-id', dto)).resolves.toEqual({
      _id: 'ticket-id',
      ...dto,
    });
    expect(ticketsService.update).toHaveBeenCalledWith('ticket-id', dto);
  });

  it('delegates remove to the service', async () => {
    ticketsService.remove.mockResolvedValue(undefined);

    await expect(controller.remove('ticket-id')).resolves.toBeUndefined();
    expect(ticketsService.remove).toHaveBeenCalledWith('ticket-id');
  });
});
