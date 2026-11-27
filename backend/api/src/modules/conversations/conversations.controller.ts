import { Controller, Get, Post, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ConversationsService } from './conversations.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../../decorators/current-user.decorator';

@ApiTags('Conversations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new conversation session' })
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateConversationDto,
  ) {
    return this.conversationsService.create(user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all conversations for authenticated user' })
  async list(@CurrentUser() user: AuthenticatedUser) {
    return this.conversationsService.list(user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get conversation with message history' })
  async getOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') conversationId: string,
  ) {
    return this.conversationsService.getOne(user.userId, conversationId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete conversation and its message history' })
  async delete(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') conversationId: string,
  ) {
    return this.conversationsService.delete(user.userId, conversationId);
  }
}
