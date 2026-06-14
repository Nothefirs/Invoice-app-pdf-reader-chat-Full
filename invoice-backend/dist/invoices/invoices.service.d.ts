import { Repository } from 'typeorm';
import { Queue } from 'bullmq';
import { Invoice, InvoiceStatus } from './entities/invoice.entity';
export declare class InvoicesService {
    private readonly invoiceRepository;
    private readonly invoiceQueue;
    constructor(invoiceRepository: Repository<Invoice>, invoiceQueue: Queue);
    create(file: Express.Multer.File): Promise<Invoice>;
    findAll(): Promise<Invoice[]>;
    findOne(id: string): Promise<Invoice>;
    search(query: string): Promise<Invoice[]>;
    getSummary(): Promise<{
        total_invoices: number;
        completed: number;
        failed: number;
        processing: number;
        total_value: string;
        currency_summary: string;
    }>;
    retry(id: string): Promise<{
        id: string;
        status: InvoiceStatus.UPLOADED;
        message: string;
    }>;
    retryAllFailed(): Promise<{
        processed_count: number;
        message: string;
    }>;
}
