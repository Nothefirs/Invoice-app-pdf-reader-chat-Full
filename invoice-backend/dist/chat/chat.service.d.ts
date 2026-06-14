import { ConfigService } from '@nestjs/config';
import { InvoicesService } from '../invoices/invoices.service';
export declare class ChatService {
    private configService;
    private invoicesService;
    private openai;
    private readonly logger;
    constructor(configService: ConfigService, invoicesService: InvoicesService);
    processMessage(userMessage: string): Promise<{
        role: string;
        content: string | null;
        data: unknown;
    } | {
        role: string;
        content: string | null;
        data?: undefined;
    }>;
}
