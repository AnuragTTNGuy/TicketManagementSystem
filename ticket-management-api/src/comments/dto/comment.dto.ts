import {
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateCommentDto {
  @IsMongoId({ message: 'Ticket id must be a valid ticket id' })
  @IsNotEmpty({ message: 'Ticket id is required' })
  ticketId: string;

  @IsString()
  @IsNotEmpty({ message: 'Message is required' })
  @MinLength(1, { message: 'Message cannot be empty' })
  @MaxLength(2000, { message: 'Message must be at most 2000 characters' })
  message: string;

  @IsMongoId({ message: 'Created by must be a valid user id' })
  @IsNotEmpty({ message: 'Created by is required' })
  createdBy: string;
}

export class UpdateCommentDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Message cannot be empty' })
  @MinLength(1, { message: 'Message cannot be empty' })
  @MaxLength(2000, { message: 'Message must be at most 2000 characters' })
  message?: string;
}
