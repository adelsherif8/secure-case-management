import { IncomingMessage, ServerResponse } from 'http';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/database';
import { User, UserRole } from '../entities/User';
import { AuditLog } from '../entities/AuditLog';
import { parseJsonBody, sendJsonResponse } from '../utils/httpUtils';

export class AuthController {
    static async register(req: IncomingMessage, res: ServerResponse): Promise<void> {
        try {
            const body = await parseJsonBody(req);
            const { firstName, lastName, email, password, role } = body;
            
            const userRepository = AppDataSource.getRepository(User);
            
            const existingUser = await userRepository.findOne({ where: { email } });
            if (existingUser) {
                return sendJsonResponse(res, 400, { message: 'User already exists' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const user = userRepository.create({
                firstName,
                lastName,
                email,
                password: hashedPassword,
                role: role || UserRole.CLIENT
            });

            await userRepository.save(user);

            // Audit
            const auditRepo = AppDataSource.getRepository(AuditLog);
            await auditRepo.save(auditRepo.create({
                action: 'REGISTER',
                details: `User registered: ${email}`,
                user: user
            }));

            return sendJsonResponse(res, 201, { message: 'User registered successfully' });
        } catch (error) {
            console.error(error);
            return sendJsonResponse(res, 500, { message: 'Server error' });
        }
    }

    static async login(req: IncomingMessage, res: ServerResponse): Promise<void> {
        try {
            const body = await parseJsonBody(req);
            const { email, password } = body;
            
            const userRepository = AppDataSource.getRepository(User);
            
            const user = await userRepository.findOne({ where: { email } });
            if (!user) {
                return sendJsonResponse(res, 400, { message: 'Invalid credentials' });
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return sendJsonResponse(res, 400, { message: 'Invalid credentials' });
            }

            const payload = { userId: user.id, role: user.role };
            const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '8h' });

            // Audit
            const auditRepo = AppDataSource.getRepository(AuditLog);
            await auditRepo.save(auditRepo.create({
                action: 'LOGIN',
                details: `User logged in: ${email}`,
                user: user
            }));

            return sendJsonResponse(res, 200, { token, role: user.role });
        } catch (error) {
            console.error(error);
            return sendJsonResponse(res, 500, { message: 'Server error' });
        }
    }
}
