import { IncomingMessage, ServerResponse } from 'http';
import { CaseController } from '../controllers/CaseController';
import { authenticateJWT, authorizeRoles, AuthRequest } from '../middleware/authMiddleware';
import { UserRole } from '../entities/User';
import { sendJsonResponse } from '../utils/httpUtils';

export const handleCaseRoutes = async (req: IncomingMessage, res: ServerResponse, url: string) => {
    const authReq = req as AuthRequest;
    const isAuthenticated = await authenticateJWT(authReq, res);
    
    if (!isAuthenticated) return;

    if (req.method === 'POST' && url === '/api/cases') {
        // Only Admin, Lawyer, Paralegal can create
        if (authorizeRoles([UserRole.ADMIN, UserRole.LAWYER, UserRole.PARALEGAL])(authReq, res)) {
            await CaseController.createCase(authReq, res);
        }
    } else if (req.method === 'GET' && url === '/api/cases') {
        // Anyone can view cases (Controller filters automatically based on role)
        await CaseController.getCases(authReq, res);
    } else {
        sendJsonResponse(res, 404, { message: 'Case Route Not Found' });
    }
};
