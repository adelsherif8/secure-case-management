import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { User } from '../entities/User';
import { Case } from '../entities/Case';
import { Document } from '../entities/Document';
import { AuditLog } from '../entities/AuditLog';

dotenv.config();

export const AppDataSource = new DataSource({
    type: 'sqlite',
    database: 'secure_legal_db.sqlite',
    synchronize: true, // Use carefully in production!
    logging: false,
    entities: [User, Case, Document, AuditLog],
    migrations: [],
    subscribers: [],
});
