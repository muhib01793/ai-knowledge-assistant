import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { Response } from 'express';
import { PrismaService } from '../../database/prisma.service';
import { MessagesService } from '../messages/messages.service';
import { ChatRequestDto } from './dto/chat-request.dto';
import { MessageRole } from '@prisma/client';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
    private messagesService: MessagesService,
  ) {}

  async handleChat(userId: string, dto: ChatRequestDto) {
    // 1. Verify conversation ownership
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: dto.conversationId },
    });
    if (!conversation || conversation.userId !== userId) {
      throw new InternalServerErrorException('Conversation access denied');
    }

    // 2. Save user message
    await this.messagesService.createMessage(
      dto.conversationId,
      MessageRole.USER,
      dto.question,
    );

    // 3. Fetch past conversation history for conversational context
    const history = await this.messagesService.getRecentHistory(dto.conversationId, 6);
    const formattedHistory = history.reverse().map((h) => ({
      role: h.role === MessageRole.USER ? 'user' : 'assistant',
      content: h.content,
    }));

    // 4. Call Python AI Service
    const aiServiceUrl = this.configService.get<string>('aiService.url', 'http://localhost:8000');
    try {
      const response = await axios.post(`${aiServiceUrl}/api/v1/chat`, {
        conversationId: dto.conversationId,
        userId,
        question: dto.question,
        documentIds: dto.documentIds || null,
        history: formattedHistory,
      });

      const { answer, sources } = response.data;

      // 5. Save assistant reply with sources
      const assistantMessage = await this.messagesService.createMessage(
        dto.conversationId,
        MessageRole.ASSISTANT,
        answer,
        sources,
      );

      // If this was the first turn, update the conversation title intelligently
      if (conversation.title === 'New Conversation') {
        const shortTitle = dto.question.slice(0, 40);
        await this.prisma.conversation.update({
          where: { id: dto.conversationId },
          data: { title: shortTitle },
        });
      }

      return {
        message: assistantMessage,
        sources,
      };
    } catch (error: any) {
      this.logger.error(`AI RAG request error: ${error.message}`);
      throw new InternalServerErrorException(
        error.response?.data?.detail || 'Failed to generate answer from knowledge base',
      );
    }
  }

  async handleChatStream(userId: string, dto: ChatRequestDto, res: Response) {
    // Set headers for Server-Sent Events (SSE)
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    // 1. Verify conversation ownership
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: dto.conversationId },
    });
    if (!conversation || conversation.userId !== userId) {
      res.write(`data: ${JSON.stringify({ type: 'error', error: 'Access denied' })}\n\n`);
      return res.end();
    }

    // 2. Save user message
    await this.messagesService.createMessage(
      dto.conversationId,
      MessageRole.USER,
      dto.question,
    );

    const history = await this.messagesService.getRecentHistory(dto.conversationId, 6);
    const formattedHistory = history.reverse().map((h) => ({
      role: h.role === MessageRole.USER ? 'user' : 'assistant',
      content: h.content,
    }));

    const aiServiceUrl = this.configService.get<string>('aiService.url', 'http://localhost:8000');
    let fullAnswer = '';
    let sources: any = [];

    try {
      const response = await axios.post(
        `${aiServiceUrl}/api/v1/chat/stream`,
        {
          conversationId: dto.conversationId,
          userId,
          question: dto.question,
          documentIds: dto.documentIds || null,
          history: formattedHistory,
        },
        {
          responseType: 'stream',
          timeout: 60000,
        },
      );

      response.data.on('data', (chunk: Buffer) => {
        const lines = chunk.toString().split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const rawData = line.replace('data: ', '').trim();
            if (rawData) {
              try {
                const parsed = JSON.parse(rawData);
                if (parsed.type === 'token') {
                  fullAnswer += parsed.content;
                } else if (parsed.type === 'sources') {
                  sources = parsed.sources;
                }
              } catch (e) {
                // ignore parsing edge chunks
              }
            }
          }
        }
        res.write(chunk);
      });

      response.data.on('end', async () => {
        // Save assistant reply when stream ends
        if (fullAnswer) {
          await this.messagesService.createMessage(
            dto.conversationId,
            MessageRole.ASSISTANT,
            fullAnswer,
            sources,
          );

          if (conversation.title === 'New Conversation') {
            await this.prisma.conversation.update({
              where: { id: dto.conversationId },
              data: { title: dto.question.slice(0, 40) },
            });
          }
        }
        res.end();
      });

      response.data.on('error', (err: any) => {
        this.logger.error(`Stream pipe error: ${err.message}`);
        res.write(`data: ${JSON.stringify({ type: 'error', error: err.message })}\n\n`);
        res.end();
      });
    } catch (error: any) {
      this.logger.error(`AI RAG streaming error: ${error.message}`);
      res.write(
        `data: ${JSON.stringify({
          type: 'error',
          error: error.response?.data?.detail || 'Streaming connection to AI service failed',
        })}\n\n`,
      );
      res.end();
    }
  }
}
