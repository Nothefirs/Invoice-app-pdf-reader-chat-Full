import { z } from 'zod';
export declare const InvoiceSchema: z.ZodObject<{
    vendor: z.ZodString;
    invoiceNumber: z.ZodString;
    date: z.ZodString;
    total: z.ZodNumber;
    currency: z.ZodString;
    lineItems: z.ZodArray<z.ZodObject<{
        description: z.ZodString;
        amount: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type ExtractedInvoiceData = z.infer<typeof InvoiceSchema>;
