import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateConversationDto {
  @ApiPropertyOptional({ example: 'Financial Report Q4 Discussion' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  title?: string;
}
