import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';
import { Ticket } from '../../tickets/schemas/ticket.schema';

export type CommentDocument = Comment & Document;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Comment {
  @Prop({ type: Types.ObjectId, ref: Ticket.name, required: true })
  ticketId: Types.ObjectId;

  @Prop({ required: true })
  message: string;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  createdBy: Types.ObjectId;
}

export const CommentSchema = SchemaFactory.createForClass(Comment);
