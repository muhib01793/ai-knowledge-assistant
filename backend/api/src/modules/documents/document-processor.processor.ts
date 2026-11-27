import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import { DocumentStatus } from '@prisma/client';

export interface DocumentJobPayload {
  documentId: string;
  userId: string;
  filePath: string;
  originalName: string;
  mimeType: string;
}

@Processor('document-processing')
export class DocumentProcessor {
  private readonly logger = new Logger(DocumentProcessor.name);

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  @Process('process-document')
  async handleProcessDocument(job: Job<DocumentJobPayload>) {
    return this.processDocument(job.data);
  }

  async processDocument(data: DocumentJobPayload) {
    const { documentId, userId, filePath, mimeType } = data;
    this.logger.log(`Starting ingestion pipeline for document ${documentId}`);

    try {
      await this.prisma.document.update({
        where: { id: documentId },
        data: { status: DocumentStatus.PROCESSING },
      });

      const aiServiceUrl = this.configService.get<string>('aiService.url', 'http://localhost:8000');
      
      const response = await axios.post(`${aiServiceUrl}/api/v1/documents/process`, {
        documentId,
        userId,
        filePath,
        mimeType,
      }, {
        timeout: 120000, // 2 minutes timeout for large documents
      });

      if (response.data && response.data.success) {
        await this.prisma.document.update({
          where: { id: documentId },
          data: {
            status: DocumentStatus.COMPLETED,
            pageCount: response.data.pageCount || null,
            wordCount: response.data.wordCount || null,
          },
        });
        this.logger.log(`Successfully ingested and embedded document ${documentId}`);
      } else {
        throw new Error(response.data?.error || 'AI parsing pipeline returned failure status');
      }
    } catch (error: any) {
      const errMsg = error.response?.data?.detail || error.message || 'Unknown processing error';
      this.logger.error(`Document processing failed for ${documentId}: ${errMsg}`);
      
      await this.prisma.document.update({
        where: { id: documentId },
        data: {
          status: DocumentStatus.FAILED,
          errorMessage: errMsg.substring(0, 500),
        },
      });
      throw error;
    }
  }
}
