import { Controller, Post, Body, UseGuards, Res } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Response } from 'express';
import { AiService } from './ai.service';
import { ChatRequestDto } from './dto/chat-request.dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../../decorators/current-user.decorator';

@ApiTags('AI / Chat')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('chat')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post()
  @ApiOperation({ summary: 'Submit a question to the RAG pipeline (non-streaming)' })
  async chat(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ChatRequestDto,
  ) {
    return this.aiService.handleChat(user.userId, dto);
  }

  @Post('stream')
  @ApiOperation({ summary: 'Submit a question with real-time SSE token streaming' })
  async chatStream(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ChatRequestDto,
    @Res() res: Response,
  ) {
    return this.aiService.handleChatStream(user.userId, dto, res);
  }
}
