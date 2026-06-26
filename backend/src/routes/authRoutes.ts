import { IncomingMessage, ServerResponse } from 'http';
import { AuthController } from '../controllers/AuthController';
import { sendJsonResponse } from '../utils/httpUtils';

export const handleAuthRoutes = async (req: IncomingMessage, res: ServerResponse, url: string) => {
    if (req.method === 'POST' && url === '/api/auth/register') {
        await AuthController.register(req, res);
    } else if (req.method === 'POST' && url === '/api/auth/login') {
        await AuthController.login(req, res);
    } else {
        sendJsonResponse(res, 404, { message: 'Auth Route Not Found' });
    }
};
