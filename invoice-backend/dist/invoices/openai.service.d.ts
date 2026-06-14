import { ConfigService } from '@nestjs/config';
import { ExtractedInvoiceData } from './schemas/invoice.schema';
export declare class OpenAiService {
    private configService;
    private openai;
    private readonly logger;
    constructor(configService: ConfigService);
    extractData(fileBuffer: Buffer, mimetype: string): Promise<ExtractedInvoiceData>;
}
