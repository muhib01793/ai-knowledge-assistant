import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { MessageRole } from '@prisma/client';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  async createMessage(
    conversationId: string,
    role: MessageRole,
    content: string,
    sources?: any,
  ) {
    const message = await this.prisma.message.create({
      data: {
        conversationId,
        role,
        content,
        sources: sources || null,
      },
    });

    // Touch conversation updated_at
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return message;
  }

  async getRecentHistory(conversationId: string, limit = 10) {
    return this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        role: true,
        content: true,
      },
    });
  }
}
