import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Repository } from 'typeorm';
import { Invoice } from './entities/invoice.entity';
import { InvoicesGateway } from './invoices.gateway';
import { OpenAiService } from './openai.service';
export declare class InvoicesProcessor extends WorkerHost {
    private readonly invoiceRepository;
    private readonly invoicesGateway;
    private readonly openaiService;
    constructor(invoiceRepository: Repository<Invoice>, invoicesGateway: InvoicesGateway, openaiService: OpenAiService);
    process(job: Job<{
        invoiceId: string;
    }>): Promise<void>;
}
