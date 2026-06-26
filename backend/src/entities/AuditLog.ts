import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { User } from './User';

@Entity('audit_logs')
export class AuditLog {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    action!: string; // e.g., "UPLOAD_DOCUMENT", "LOGIN", "UPDATE_CASE"

    @Column('text', { nullable: true })
    details!: string;

    @ManyToOne(() => User, { nullable: true })
    user!: User;

    @CreateDateColumn()
    timestamp!: Date;
}
