import { z } from 'zod';

export const InvoiceSchema = z.object({
  vendor: z.string().describe('Назва компанії, що виставила рахунок'),
  invoiceNumber: z.string().describe('Унікальний номер рахунку'),
  date: z
    .string()
    .describe('Дата рахунку у форматі YYYY-MM-DD або як вказано в документі'),
  total: z.number().describe('Загальна сума до сплати (число)'),
  currency: z.string().describe('Валюта (напр. USD, EUR, UAH)'),
  lineItems: z
    .array(
      z.object({
        description: z.string().describe('Опис товару або послуги'),
        amount: z.number().describe('Сума за цю позицію'),
      }),
    )
    .describe('Список окремих позицій у рахунку'),
});

export type ExtractedInvoiceData = z.infer<typeof InvoiceSchema>;
