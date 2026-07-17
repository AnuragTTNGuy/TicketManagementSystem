import { NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Model } from 'mongoose';
import { CommentsService } from './comments.service';
import { Comment, CommentDocument } from './schemas/comment.schema';
import { createExecChain } from '../test/mongoose.mock';

describe('CommentsService', () => {
  let service: CommentsService;
  let commentModel: jest.Mocked<Model<CommentDocument>>;

  const mockComment = {
    _id: 'comment-id',
    ticketId: 'ticket-id',
    message: 'Looks good',
    createdBy: 'user-id',
    populate: jest.fn().mockResolvedValue({
      _id: 'comment-id',
      message: 'Looks good',
    }),
  };

  beforeEach(async () => {
    commentModel = {
      create: jest.fn(),
      find: jest.fn(),
      findById: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      findByIdAndDelete: jest.fn(),
    } as unknown as jest.Mocked<Model<CommentDocument>>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        {
          provide: getModelToken(Comment.name),
          useValue: commentModel,
        },
      ],
    }).compile();

    service = module.get(CommentsService);
  });

  it('creates a comment and populates createdBy', async () => {
    commentModel.create.mockResolvedValue(mockComment as never);

    await expect(
      service.create({
        ticketId: 'ticket-id',
        message: 'Looks good',
        createdBy: 'user-id',
      }),
    ).resolves.toEqual({
      _id: 'comment-id',
      message: 'Looks good',
    });
    expect(mockComment.populate).toHaveBeenCalledWith(
      'createdBy',
      'name email role',
    );
  });

  it('returns all comments with population', async () => {
    commentModel.find.mockReturnValue(createExecChain([mockComment]) as never);

    await expect(service.findAll()).resolves.toEqual([mockComment]);
    expect(commentModel.find).toHaveBeenCalled();
  });

  it('returns comments for a ticket sorted oldest first', async () => {
    commentModel.find.mockReturnValue(createExecChain([mockComment]) as never);

    await expect(service.findByTicket('ticket-id')).resolves.toEqual([
      mockComment,
    ]);
    expect(commentModel.find).toHaveBeenCalledWith({ ticketId: 'ticket-id' });
  });

  it('returns a comment by id', async () => {
    commentModel.findById.mockReturnValue(
      createExecChain(mockComment) as never,
    );

    await expect(service.findOne('comment-id')).resolves.toEqual(mockComment);
  });

  it('throws when comment is not found', async () => {
    commentModel.findById.mockReturnValue(createExecChain(null) as never);

    await expect(service.findOne('missing-id')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('updates a comment', async () => {
    commentModel.findByIdAndUpdate.mockReturnValue(
      createExecChain(mockComment) as never,
    );

    await expect(
      service.update('comment-id', { message: 'Updated message' }),
    ).resolves.toEqual(mockComment);
  });

  it('throws when updating a missing comment', async () => {
    commentModel.findByIdAndUpdate.mockReturnValue(
      createExecChain(null) as never,
    );

    await expect(
      service.update('missing-id', { message: 'Updated message' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('removes a comment', async () => {
    commentModel.findByIdAndDelete.mockResolvedValue(mockComment as never);

    await expect(service.remove('comment-id')).resolves.toBeUndefined();
  });

  it('throws when removing a missing comment', async () => {
    commentModel.findByIdAndDelete.mockResolvedValue(null);

    await expect(service.remove('missing-id')).rejects.toThrow(
      NotFoundException,
    );
  });
});
