import { IncomingMessage, ServerResponse } from 'http';
import { DocumentController } from '../controllers/DocumentController';
import { authenticateJWT, authorizeRoles, AuthRequest } from '../middleware/authMiddleware';
import { UserRole } from '../entities/User';
import { sendJsonResponse } from '../utils/httpUtils';

export const handleDocumentRoutes = async (req: IncomingMessage, res: ServerResponse, url: string) => {
    const authReq = req as AuthRequest;
    const isAuthenticated = await authenticateJWT(authReq, res);
    
    if (!isAuthenticated) return;

    // Parsing base url without query params
    const baseUrl = url.split('?')[0];

    if (req.method === 'POST' && (baseUrl === '/api/documents' || baseUrl === '/api/documents/upload')) {
        // Admin, Lawyer, Client, Paralegal - all authenticated users can upload a document to a case
        await DocumentController.uploadDocument(authReq, res);
    } else if (req.method === 'GET' && baseUrl === '/api/documents') {
        await DocumentController.getDocuments(authReq, res);
    } else if (req.method === 'GET' && baseUrl.startsWith('/api/documents/')) {
        await DocumentController.downloadDocument(authReq, res);
    } else {
        sendJsonResponse(res, 404, { message: 'Document Route Not Found' });
    }
};
