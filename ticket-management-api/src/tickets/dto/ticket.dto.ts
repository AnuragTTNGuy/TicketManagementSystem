import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { TicketPriority, TicketStatus } from '../schemas/ticket.schema';

export class CreateTicketDto {
  @IsString()
  @IsNotEmpty({ message: 'Title is required' })
  @MaxLength(200, { message: 'Title must be at most 200 characters' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Description is required' })
  @MinLength(10, { message: 'Description must be at least 10 characters' })
  description: string;

  @IsOptional()
  @IsEnum(TicketPriority, {
    message: 'Priority must be low, medium, high, or urgent',
  })
  priority?: TicketPriority;

  @IsOptional()
  @ValidateIf((dto: CreateTicketDto) => dto.assignedTo !== '')
  @IsMongoId({ message: 'Assignee must be a valid user id' })
  assignedTo?: string;

  @IsMongoId({ message: 'Created by must be a valid user id' })
  @IsNotEmpty({ message: 'Created by is required' })
  createdBy: string;
}

export class UpdateTicketDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Title cannot be empty' })
  @MaxLength(200, { message: 'Title must be at most 200 characters' })
  title?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Description cannot be empty' })
  @MinLength(10, { message: 'Description must be at least 10 characters' })
  description?: string;

  @IsOptional()
  @IsEnum(TicketPriority, {
    message: 'Priority must be low, medium, high, or urgent',
  })
  priority?: TicketPriority;

  @IsOptional()
  @ValidateIf((dto: UpdateTicketDto) => dto.assignedTo !== '')
  @IsMongoId({ message: 'Assignee must be a valid user id' })
  assignedTo?: string;
}

export class UpdateTicketStatusDto {
  @IsEnum(TicketStatus, {
    message: 'Status must be a valid ticket status',
  })
  @IsNotEmpty({ message: 'Status is required' })
  status: TicketStatus;
}

export class ListTicketsQueryDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(TicketStatus, {
    message: 'Status must be a valid ticket status',
  })
  status?: TicketStatus;
}
