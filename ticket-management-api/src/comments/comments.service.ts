import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Comment, CommentDocument } from './schemas/comment.schema';
import { CreateCommentDto, UpdateCommentDto } from './dto/comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
  ) {}

  async create(createCommentDto: CreateCommentDto): Promise<Comment> {
    const comment = await this.commentModel.create(createCommentDto);
    return comment.populate('createdBy', 'name email role');
  }

  async findAll(): Promise<Comment[]> {
    return this.commentModel
      .find()
      .populate('ticketId', 'title status')
      .populate('createdBy', 'name email role')
      .exec();
  }

  async findByTicket(ticketId: string): Promise<Comment[]> {
    return this.commentModel
      .find({ ticketId })
      .sort({ createdAt: 1 })
      .populate('createdBy', 'name email role')
      .exec();
  }

  async findOne(id: string): Promise<Comment> {
    const comment = await this.commentModel
      .findById(id)
      .populate('ticketId', 'title status')
      .populate('createdBy', 'name email role')
      .exec();

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    return comment;
  }

  async update(id: string, updateCommentDto: UpdateCommentDto): Promise<Comment> {
    const updatedComment = await this.commentModel
      .findByIdAndUpdate(id, updateCommentDto, { new: true })
      .populate('ticketId', 'title status')
      .populate('createdBy', 'name email role')
      .exec();

    if (!updatedComment) {
      throw new NotFoundException(`Comment with ID "${id}" not found.`);
    }

    return updatedComment;
  }

  async remove(id: string): Promise<void> {
    const result = await this.commentModel.findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException(`Comment with ID "${id}" not found.`);
    }
  }
}
