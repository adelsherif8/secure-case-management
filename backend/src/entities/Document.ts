import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { User } from './User';
import { Case } from './Case';

@Entity('documents')
export class Document {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    title!: string;

    @Column()
    originalFilename!: string;

    @Column()
    storagePath!: string; // Path on local disk or cloud bucket

    @Column()
    fileHash!: string; // SHA-256 for integrity check

    @Column({ default: 1 })
    version!: number;

    @ManyToOne(() => Case, legalCase => legalCase.documents)
    case!: Case;

    @ManyToOne(() => User)
    uploadedBy!: User;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
