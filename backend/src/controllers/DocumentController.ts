import { IncomingMessage, ServerResponse } from 'http';
import { IncomingForm, File } from 'formidable';
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { AppDataSource } from '../config/database';
import { Document } from '../entities/Document';
import { Case } from '../entities/Case';
import { User } from '../entities/User';
import { AuditLog } from '../entities/AuditLog';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendJsonResponse } from '../utils/httpUtils';

const UPLOAD_DIR = path.join(__dirname, '../../uploads');

const calculateFileHash = (filePath: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        const hash = crypto.createHash('sha256');
        const stream = fs.createReadStream(filePath);
        stream.on('error', err => reject(err));
        stream.on('data', chunk => hash.update(chunk));
        stream.on('end', () => resolve(hash.digest('hex')));
    });
};

export class DocumentController {
    static async uploadDocument(req: AuthRequest, res: ServerResponse): Promise<void> {
        const form = new IncomingForm({
            uploadDir: UPLOAD_DIR,
            keepExtensions: true,
            maxFileSize: 50 * 1024 * 1024 // 50MB
        });

        form.parse(req, async (err, fields, files) => {
            if (err) {
                console.error(err);
                return sendJsonResponse(res, 400, { message: 'Failed to process file upload' });
            }

            try {
                const caseId = Array.isArray(fields.caseId) ? fields.caseId[0] : (fields.caseId as string | undefined);
                const title = Array.isArray(fields.title) ? fields.title[0] : (fields.title as string | undefined) || 'Untitled Document';
                const fileArray = files.document;
                const uploadedFile: File | undefined = Array.isArray(fileArray) ? fileArray[0] : fileArray;

                if (!caseId || !uploadedFile) {
                    return sendJsonResponse(res, 400, { message: 'caseId and document file are required' });
                }

                // Calculate SHA-256 Hash for Phase 3 Requirements
                const fileHash = await calculateFileHash(uploadedFile.filepath);

                const caseRepo = AppDataSource.getRepository(Case);
                const docRepo = AppDataSource.getRepository(Document);

                const legalCase = await caseRepo.findOne({ where: { id: caseId } });
                if (!legalCase) {
                    return sendJsonResponse(res, 404, { message: 'Case not found' });
                }

                const newDoc = docRepo.create({
                    title,
                    originalFilename: uploadedFile.originalFilename || 'unknown',
                    storagePath: uploadedFile.filepath,
                    fileHash,
                    case: legalCase,
                    uploadedBy: { id: req.user?.userId } as User
                });

                await docRepo.save(newDoc);

                // Phase 3 Audit Logging
                const auditRepo = AppDataSource.getRepository(AuditLog);
                await auditRepo.save(auditRepo.create({
                    action: 'UPLOAD_DOCUMENT',
                    details: `Document ${newDoc.id} uploaded to case ${legalCase.caseNumber} with SHA-256: ${fileHash}`,
                    user: { id: req.user?.userId } as User
                }));

                return sendJsonResponse(res, 201, { message: 'Document secured and uploaded successfully', document: newDoc });
            } catch (processError) {
                console.error(processError);
                return sendJsonResponse(res, 500, { message: 'Internal Server Error during document processing' });
            }
        });
    }

    static async getDocuments(req: AuthRequest, res: ServerResponse): Promise<void> {
        // Simple extraction of caseId from query params
        const urlObj = new URL(req.url || '', `http://${req.headers.host}`);
        const caseId = urlObj.searchParams.get('caseId');

        try {
            const docRepo = AppDataSource.getRepository(Document);
            const whereClause = caseId ? { case: { id: caseId } } : {};
            const documents = await docRepo.find({ where: whereClause, relations: ['uploadedBy'] });
            
            return sendJsonResponse(res, 200, { documents });
        } catch (error) {
            console.error(error);
            return sendJsonResponse(res, 500, { message: 'Failed to fetch documents' });
        }
    }

    static async downloadDocument(req: AuthRequest, res: ServerResponse): Promise<void> {
        const urlObj = new URL(req.url || '', `http://${req.headers.host}`);
        const docId = urlObj.pathname.split('/').pop();

        if (!docId) {
            return sendJsonResponse(res, 400, { message: 'Document ID is required' });
        }

        try {
            const docRepo = AppDataSource.getRepository(Document);
            const document = await docRepo.findOne({ where: { id: docId } });

            if (!document) {
                return sendJsonResponse(res, 404, { message: 'Document not found' });
            }

            if (!fs.existsSync(document.storagePath)) {
                return sendJsonResponse(res, 404, { message: 'File is missing from server storage' });
            }

            // Security Requirement: Verify file integrity (SHA-256) before serving
            const currentHash = await calculateFileHash(document.storagePath);
            if (currentHash !== document.fileHash) {
                // Warning! Tampering detected!
                const auditRepo = AppDataSource.getRepository(AuditLog);
                await auditRepo.save(auditRepo.create({
                    action: 'SECURITY_ALERT',
                    details: `TAMPERING DETECTED for document ${document.id}. Expected hash: ${document.fileHash}, got: ${currentHash}`,
                    user: { id: req.user?.userId } as User
                }));

                return sendJsonResponse(res, 403, { message: 'SECURITY ALERT: File integrity verification failed. The file has been modified or corrupted on the server.' });
            }

            // Log successful secure download
            const auditRepo = AppDataSource.getRepository(AuditLog);
            await auditRepo.save(auditRepo.create({
                action: 'DOWNLOAD_DOCUMENT',
                details: `Securely downloaded document ${document.id} (Hash Verified)`,
                user: { id: req.user?.userId } as User
            }));

            // Serve the file buffer
            const stat = fs.statSync(document.storagePath);
            res.writeHead(200, {
                'Content-Length': stat.size,
                'Content-Type': 'application/octet-stream',
                'Content-Disposition': `attachment; filename="${document.originalFilename}"`
            });

            const readStream = fs.createReadStream(document.storagePath);
            readStream.pipe(res);
        } catch (error) {
            console.error(error);
            return sendJsonResponse(res, 500, { message: 'Internal Server Error while downloading document' });
        }
    }
}
