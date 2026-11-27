import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../../database/prisma.service';
import { DocumentProcessor } from './document-processor.processor';

@Injectable()
export class DocumentsService implements OnModuleInit {
  private readonly logger = new Logger(DocumentsService.name);

  constructor(
    private prisma: PrismaService,
    private documentProcessor: DocumentProcessor,
    @InjectQueue('document-processing') private documentQueue: Queue,
  ) {}

  async onModuleInit() {
    // Automatically re-trigger any pending documents when server starts
    setTimeout(() => {
      this.processAllPendingDocuments().catch((err) =>
        this.logger.warn(`Pending documents check error: ${err.message}`),
      );
    }, 3000);
  }

  async processAllPendingDocuments() {
    const pendingDocs = await this.prisma.document.findMany({
      where: { status: 'PENDING' },
    });
    for (const doc of pendingDocs) {
      const uploadPath = path.resolve(process.env.FILE_UPLOAD_PATH || './uploads');
      const filePath = path.join(uploadPath, doc.filename);
      if (fs.existsSync(filePath)) {
        this.logger.log(`Auto-triggering processing for pending document: ${doc.originalName} (${doc.id})`);
        this.documentProcessor
          .processDocument({
            documentId: doc.id,
            userId: doc.userId,
            filePath,
            originalName: doc.originalName,
            mimeType: doc.mimeType,
          })
          .catch((e) => this.logger.error(`Failed auto-processing for ${doc.id}: ${e.message}`));
      }
    }
  }

  async createDocumentRecord(
    userId: string,
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Document file must be provided');
    }

    const allowedMimeTypes = ['application/pdf', 'text/plain'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Only PDF and TXT file formats are supported');
    }

    const document = await this.prisma.document.create({
      data: {
        userId,
        filename: file.filename,
        originalName: Buffer.from(file.originalname, 'latin1').toString('utf8'),
        mimeType: file.mimetype,
        size: file.size,
      },
    });

    const jobData = {
      documentId: document.id,
      userId,
      filePath: path.resolve(file.path),
      originalName: document.originalName,
      mimeType: file.mimetype,
    };

    // 1. Try Bull queue (if Redis is active)
    try {
      await this.documentQueue.add('process-document', jobData, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: true,
      });
    } catch (queueErr) {
      this.logger.warn(`Redis queue not responding, processing document directly: ${queueErr.message}`);
    }

    // 2. Direct background processing fallback ensures document always gets processed
    this.documentProcessor
      .processDocument(jobData)
      .catch((err) => this.logger.error(`Document direct processing error: ${err.message}`));

    return document;
  }

  async listUserDocuments(userId: string) {
    return this.prisma.document.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        userId: true,
        filename: true,
        originalName: true,
        mimeType: true,
        size: true,
        status: true,
        errorMessage: true,
        pageCount: true,
        wordCount: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async getDocument(userId: string, documentId: string) {
    const document = await this.prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    if (document.userId !== userId) {
      throw new ForbiddenException('You do not have access to this document');
    }

    return document;
  }

  async deleteDocument(userId: string, documentId: string) {
    const document = await this.getDocument(userId, documentId);

    // Delete record in DB (cascades chunks)
    await this.prisma.document.delete({
      where: { id: documentId },
    });

    // Delete physical file if present
    const uploadsDir = path.resolve(process.env.FILE_UPLOAD_PATH || './uploads');
    const filePath = path.join(uploadsDir, document.filename);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        this.logger.warn(`Could not remove file ${filePath}: ${err}`);
      }
    }

    return { success: true, message: 'Document and vectorized knowledge deleted' };
  }
}
