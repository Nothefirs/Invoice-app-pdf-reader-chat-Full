import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum InvoiceStatus {
  UPLOADED = 'uploaded',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Entity('invoices')
export class Invoice {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  filename!: string;

  @Column({
    type: 'enum',
    enum: InvoiceStatus,
    default: InvoiceStatus.UPLOADED,
  })
  status!: InvoiceStatus;

  @Column({ nullable: true })
  vendor?: string;

  // ДОДАЄМО ЦЕ ПОЛЕ:
  @Column({ nullable: true })
  invoiceNumber?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  total?: number;

  @Column({ nullable: true })
  currency?: string;

  @Column({ type: 'jsonb', nullable: true })
  lineItems?: any;

  @Column({ nullable: true })
  errorMessage?: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  // Валідація стейт-машини
  setStatus(targetStatus: InvoiceStatus) {
    const transitions: Record<InvoiceStatus, InvoiceStatus[]> = {
      [InvoiceStatus.UPLOADED]: [InvoiceStatus.PROCESSING],
      [InvoiceStatus.PROCESSING]: [
        InvoiceStatus.COMPLETED,
        InvoiceStatus.FAILED,
      ],
      [InvoiceStatus.COMPLETED]: [InvoiceStatus.UPLOADED], // Для Retry
      [InvoiceStatus.FAILED]: [InvoiceStatus.UPLOADED], // Для Retry
    };

    if (!transitions[this.status].includes(targetStatus)) {
      throw new Error(`Invalid transition: ${this.status} -> ${targetStatus}`);
    }
    this.status = targetStatus;
  }
}
