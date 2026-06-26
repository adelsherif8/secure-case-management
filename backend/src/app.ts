import { IncomingMessage, ServerResponse } from 'http';
import { handleAuthRoutes } from './routes/authRoutes';
import { handleCaseRoutes } from './routes/caseRoutes';
import { handleDocumentRoutes } from './routes/documentRoutes';
import { sendJsonResponse } from './utils/httpUtils';
import { Logger } from './utils/logger';

export const handleCors = (req: IncomingMessage, res: ServerResponse): boolean => {
    res.setHeader('Access-Control-Allow-Origin', '*'); 
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return true; 
    }
    return false;
};

export const requestHandler = async (req: IncomingMessage, res: ServerResponse) => {
    try {
        if (handleCors(req, res)) return;

        const url = req.url?.split('?')[0] || '/';
        const method = req.method || 'UNKNOWN';

        Logger.info(`Incoming Request: ${method} ${url}`);

        if (url.startsWith('/api/auth')) {
            await handleAuthRoutes(req, res, url);
        } else if (url.startsWith('/api/cases')) {
            await handleCaseRoutes(req, res, url);
        } else if (url.startsWith('/api/documents')) {
            await handleDocumentRoutes(req, res, url);
        } else if (url === '/') {
            sendJsonResponse(res, 200, { message: 'Secure Legal Case System API is running (Pure Node.js)' });
        } else {
            Logger.warn(`Route Not Found: ${method} ${url}`);
            sendJsonResponse(res, 404, { message: 'Route Not Found' });
        }
    } catch (error) {
        Logger.error(`Server error during ${req.method} ${req.url}: ${error}`);
        sendJsonResponse(res, 500, { message: 'Internal Server Error' });
    }
};
