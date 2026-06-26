import { IncomingMessage, ServerResponse } from 'http';
import { AppDataSource } from '../config/database';
import { Case, CaseStatus } from '../entities/Case';
import { User, UserRole } from '../entities/User';
import { AuditLog } from '../entities/AuditLog';
import { AuthRequest } from '../middleware/authMiddleware';
import { parseJsonBody, sendJsonResponse } from '../utils/httpUtils';

export class CaseController {
    static async createCase(req: AuthRequest, res: ServerResponse): Promise<void> {
        try {
            const body = await parseJsonBody(req);
            const { title, description, caseNumber, clientId } = body;

            const caseRepo = AppDataSource.getRepository(Case);
            const userRepo = AppDataSource.getRepository(User);

            let client: User | null = null;
            if (clientId) {
                client = await userRepo.findOne({ where: { id: clientId } });
            }

            const newCase = caseRepo.create({
                title,
                description,
                caseNumber,
                status: CaseStatus.PENDING,
                assignedLawyer: req.user?.role === UserRole.LAWYER ? { id: req.user.userId } as User : undefined,
                client: client || undefined
            });

            await caseRepo.save(newCase);

            const auditRepo = AppDataSource.getRepository(AuditLog);
            await auditRepo.save(auditRepo.create({
                action: 'CREATE_CASE',
                details: `Case created: ${caseNumber}`,
                user: { id: req.user?.userId } as User
            }));

            return sendJsonResponse(res, 201, { message: 'Case created successfully', case: newCase });
        } catch (error) {
            console.error(error);
            return sendJsonResponse(res, 500, { message: 'Failed to create case' });
        }
    }

    static async getCases(req: AuthRequest, res: ServerResponse): Promise<void> {
        try {
            const caseRepo = AppDataSource.getRepository(Case);
            let cases: Case[] = [];

            if (req.user?.role === UserRole.ADMIN || req.user?.role === UserRole.PARALEGAL) {
                cases = await caseRepo.find();
            } else if (req.user?.role === UserRole.LAWYER) {
                cases = await caseRepo.find({ where: { assignedLawyer: { id: req.user.userId } } });
            } else {
                cases = await caseRepo.find({ where: { client: { id: req.user?.userId } } });
            }

            return sendJsonResponse(res, 200, { cases });
        } catch (error) {
            console.error(error);
            return sendJsonResponse(res, 500, { message: 'Failed to fetch cases' });
        }
    }
}
