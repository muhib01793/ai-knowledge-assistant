import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiConsumes, ApiOperation } from '@nestjs/swagger';
import { diskStorage } from 'multer';
import * as path from 'path';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../../decorators/current-user.decorator';

const uploadStorage = diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.resolve(process.env.FILE_UPLOAD_PATH || './uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

@ApiTags('Documents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload a PDF or TXT document for asynchronous RAG ingestion' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { storage: uploadStorage }))
  async upload(
    @CurrentUser() user: AuthenticatedUser,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB limit
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.documentsService.createDocumentRecord(user.userId, file);
  }

  @Get()
  @ApiOperation({ summary: 'List all documents uploaded by current user' })
  async list(@CurrentUser() user: AuthenticatedUser) {
    return this.documentsService.listUserDocuments(user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details and indexing status of a document' })
  async get(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') documentId: string,
  ) {
    return this.documentsService.getDocument(user.userId, documentId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete document and all indexed vector chunks' })
  async delete(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') documentId: string,
  ) {
    return this.documentsService.deleteDocument(user.userId, documentId);
  }
}
