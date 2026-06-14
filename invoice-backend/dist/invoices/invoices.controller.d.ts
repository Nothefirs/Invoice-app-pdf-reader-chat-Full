import { InvoicesService } from './invoices.service';
export declare class InvoicesController {
    private readonly invoicesService;
    constructor(invoicesService: InvoicesService);
    uploadFile(file: Express.Multer.File): Promise<import("./entities/invoice.entity").Invoice>;
    getAllInvoices(): Promise<import("./entities/invoice.entity").Invoice[]>;
    retryInvoice(id: string): Promise<{
        id: string;
        status: import("./entities/invoice.entity").InvoiceStatus.UPLOADED;
        message: string;
    }>;
}
