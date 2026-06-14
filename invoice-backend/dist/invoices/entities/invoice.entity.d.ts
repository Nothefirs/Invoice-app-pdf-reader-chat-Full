export declare enum InvoiceStatus {
    UPLOADED = "uploaded",
    PROCESSING = "processing",
    COMPLETED = "completed",
    FAILED = "failed"
}
export declare class Invoice {
    id: string;
    filename: string;
    status: InvoiceStatus;
    vendor?: string;
    invoiceNumber?: string;
    total?: number;
    currency?: string;
    lineItems?: any;
    errorMessage?: string;
    createdAt: Date;
    updatedAt: Date;
    setStatus(targetStatus: InvoiceStatus): void;
}
