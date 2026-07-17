import { BadRequestException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Model } from 'mongoose';
import { TicketsService } from './tickets.service';
import { Ticket, TicketDocument, TicketStatus } from './schemas/ticket.schema';
import {
  createExecChain,
  createFindByIdChain,
} from '../test/mongoose.mock';
import { INVALID_STATUS_TRANSITION_CODE } from './invalid-status-transition.exception';

describe('TicketsService', () => {
  let service: TicketsService;
  let ticketModel: jest.Mocked<Model<TicketDocument>>;

  const mockTicket = {
    _id: 'ticket-id',
    title: 'Login issue',
    description: 'Users cannot sign in',
    status: TicketStatus.OPEN,
    save: jest.fn(),
  };

  beforeEach(async () => {
    ticketModel = {
      create: jest.fn(),
      find: jest.fn(),
      findById: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      findByIdAndDelete: jest.fn(),
    } as unknown as jest.Mocked<Model<TicketDocument>>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TicketsService,
        {
          provide: getModelToken(Ticket.name),
          useValue: ticketModel,
        },
      ],
    }).compile();

    service = module.get(TicketsService);
    jest.clearAllMocks();
  });

  it('creates a ticket and returns populated result', async () => {
    ticketModel.create.mockResolvedValue({ _id: 'ticket-id' } as never);
    ticketModel.findById.mockReturnValue(
      createFindByIdChain(mockTicket) as never,
    );

    await expect(
      service.create({
        title: 'Login issue',
        description: 'Users cannot sign in',
        createdBy: 'user-id',
      }),
    ).resolves.toEqual(mockTicket);
  });

  it('finds all tickets with filters and population', async () => {
    ticketModel.find.mockReturnValue(createExecChain([mockTicket]) as never);

    await expect(service.findAll({ status: TicketStatus.OPEN })).resolves.toEqual(
      [mockTicket],
    );
    expect(ticketModel.find).toHaveBeenCalledWith({ status: TicketStatus.OPEN });
  });

  it('returns a ticket by id', async () => {
    ticketModel.findById.mockReturnValue(
      createFindByIdChain(mockTicket) as never,
    );

    await expect(service.findOne('ticket-id')).resolves.toEqual(mockTicket);
  });

  it('throws when ticket is not found', async () => {
    ticketModel.findById.mockReturnValue(createFindByIdChain(null) as never);

    await expect(service.findOne('missing-id')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('updates ticket fields', async () => {
    ticketModel.findByIdAndUpdate.mockReturnValue(
      createFindByIdChain({ ...mockTicket, title: 'Updated title' }) as never,
    );

    await expect(
      service.update('ticket-id', { title: 'Updated title' }),
    ).resolves.toEqual({
      ...mockTicket,
      title: 'Updated title',
    });
  });

  it('clears assignee when assignedTo is an empty string', async () => {
    ticketModel.findByIdAndUpdate.mockReturnValue(
      createFindByIdChain(mockTicket) as never,
    );

    await service.update('ticket-id', { assignedTo: '' });

    expect(ticketModel.findByIdAndUpdate).toHaveBeenCalledWith(
      'ticket-id',
      { assignedTo: null },
      { new: true },
    );
  });

  it('throws when updating a missing ticket', async () => {
    ticketModel.findByIdAndUpdate.mockReturnValue(
      createFindByIdChain(null) as never,
    );

    await expect(
      service.update('missing-id', { title: 'Updated title' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('updates status for a valid transition', async () => {
    const ticket = {
      ...mockTicket,
      save: jest.fn().mockResolvedValue(undefined),
    };
    ticketModel.findById.mockResolvedValueOnce(ticket as never);
    ticketModel.findById.mockReturnValueOnce(
      createFindByIdChain({
        ...ticket,
        status: TicketStatus.IN_PROGRESS,
      }) as never,
    );

    await expect(
      service.updateStatus('ticket-id', { status: TicketStatus.IN_PROGRESS }),
    ).resolves.toEqual({
      ...ticket,
      status: TicketStatus.IN_PROGRESS,
    });
    expect(ticket.save).toHaveBeenCalled();
  });

  it('rejects invalid status transitions', async () => {
    ticketModel.findById.mockResolvedValue(mockTicket as never);

    await expect(
      service.updateStatus('ticket-id', { status: TicketStatus.CLOSED }),
    ).rejects.toMatchObject({
      response: {
        errorCode: INVALID_STATUS_TRANSITION_CODE,
        currentStatus: TicketStatus.OPEN,
        requestedStatus: TicketStatus.CLOSED,
      },
    });
  });

  it('throws BadRequestException for invalid transitions', async () => {
    ticketModel.findById.mockResolvedValue(mockTicket as never);

    await expect(
      service.updateStatus('ticket-id', { status: TicketStatus.CLOSED }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('throws when updating status for a missing ticket', async () => {
    ticketModel.findById.mockResolvedValue(null);

    await expect(
      service.updateStatus('missing-id', { status: TicketStatus.IN_PROGRESS }),
    ).rejects.toThrow(NotFoundException);
  });

  it('removes a ticket', async () => {
    ticketModel.findByIdAndDelete.mockResolvedValue(mockTicket as never);

    await expect(service.remove('ticket-id')).resolves.toBeUndefined();
  });

  it('throws when removing a missing ticket', async () => {
    ticketModel.findByIdAndDelete.mockResolvedValue(null);

    await expect(service.remove('missing-id')).rejects.toThrow(
      NotFoundException,
    );
  });
});
