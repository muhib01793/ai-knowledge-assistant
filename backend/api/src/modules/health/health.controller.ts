import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from '../../database/prisma.service';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Check health status of API, Database, and AI Service' })
  async checkHealth() {
    let dbStatus = 'down';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      dbStatus = 'up';
    } catch (e) {
      dbStatus = 'unreachable';
    }

    let aiStatus = 'down';
    const aiUrl = this.configService.get<string>('aiService.url', 'http://localhost:8000');
    try {
      const resp = await axios.get(`${aiUrl}/health`, { timeout: 3000 });
      if (resp.status === 200) {
        aiStatus = 'up';
      }
    } catch (e) {
      aiStatus = 'unreachable';
    }

    return {
      status: dbStatus === 'up' && aiStatus === 'up' ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      services: {
        database: dbStatus,
        aiService: aiStatus,
        apiGateway: 'up',
      },
    };
  }
}
