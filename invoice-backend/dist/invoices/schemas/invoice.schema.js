"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoiceSchema = void 0;
const zod_1 = require("zod");
exports.InvoiceSchema = zod_1.z.object({
    vendor: zod_1.z.string().describe('Назва компанії, що виставила рахунок'),
    invoiceNumber: zod_1.z.string().describe('Унікальний номер рахунку'),
    date: zod_1.z
        .string()
        .describe('Дата рахунку у форматі YYYY-MM-DD або як вказано в документі'),
    total: zod_1.z.number().describe('Загальна сума до сплати (число)'),
    currency: zod_1.z.string().describe('Валюта (напр. USD, EUR, UAH)'),
    lineItems: zod_1.z
        .array(zod_1.z.object({
        description: zod_1.z.string().describe('Опис товару або послуги'),
        amount: zod_1.z.number().describe('Сума за цю позицію'),
    }))
        .describe('Список окремих позицій у рахунку'),
});
//# sourceMappingURL=invoice.schema.js.map