import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Ticket, TicketDocument } from './schemas/ticket.schema';
import {
  CreateTicketDto,
  ListTicketsQueryDto,
  UpdateTicketDto,
  UpdateTicketStatusDto,
} from './dto/ticket.dto';
import { buildTicketFilter } from './ticket-query';
import { createInvalidStatusTransitionException } from './invalid-status-transition.exception';
import { canTransition } from './ticket-state-machine';

@Injectable()
export class TicketsService {
  constructor(
    @InjectModel(Ticket.name) private ticketModel: Model<TicketDocument>,
  ) {}

  async create(createTicketDto: CreateTicketDto): Promise<Ticket> {
    const ticket = await this.ticketModel.create(createTicketDto);

    return this.ticketModel
      .findById(ticket._id)
      .populate('assignedTo', '_id name email role')
      .populate('createdBy', '_id name email role')
      .exec() as Promise<Ticket>;
  }

  async findAll(query: ListTicketsQueryDto = {}): Promise<Ticket[]> {
    return this.ticketModel
      .find(buildTicketFilter(query))
      .sort({ updatedAt: -1 })
      .populate('assignedTo', '_id name email role')
      .populate('createdBy', '_id name email role')
      .exec();
  }

  async findOne(id: string): Promise<Ticket> {
    const ticket = await this.ticketModel
      .findById(id)
      .populate('assignedTo', '_id name email role')
      .populate('createdBy', '_id name email role')
      .exec();

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    return ticket;
  }

  async update(id: string, updateTicketDto: UpdateTicketDto): Promise<Ticket> {
    const { assignedTo, ...rest } = updateTicketDto;
    const update: Record<string, unknown> = { ...rest };

    if (assignedTo === '') {
      update.assignedTo = null;
    } else if (assignedTo !== undefined) {
      update.assignedTo = assignedTo;
    }

    const updatedTicket = await this.ticketModel
      .findByIdAndUpdate(id, update, { new: true })
      .populate('assignedTo', '_id name email role')
      .populate('createdBy', '_id name email role')
      .exec();

    if (!updatedTicket) {
      throw new NotFoundException(`Ticket with ID "${id}" not found.`);
    }

    return updatedTicket;
  }

  async updateStatus(
    id: string,
    updateTicketStatusDto: UpdateTicketStatusDto,
  ): Promise<Ticket> {
    const ticket = await this.ticketModel.findById(id);

    if (!ticket) {
      throw new NotFoundException(`Ticket with ID "${id}" not found.`);
    }

    const nextStatus = updateTicketStatusDto.status;

    if (!canTransition(ticket.status, nextStatus)) {
      throw createInvalidStatusTransitionException(
        ticket.status,
        nextStatus,
      );
    }

    ticket.status = nextStatus;
    await ticket.save();

    return this.ticketModel
      .findById(id)
      .populate('assignedTo', '_id name email role')
      .populate('createdBy', '_id name email role')
      .exec() as Promise<Ticket>;
  }

  async remove(id: string): Promise<void> {
    const result = await this.ticketModel.findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException(`Ticket with ID "${id}" not found.`);
    }
  }
}
