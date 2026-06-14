"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const invoice_entity_1 = require("./invoice.entity");
describe('Invoice Entity (State Machine)', () => {
    let invoice;
    beforeEach(() => {
        invoice = new invoice_entity_1.Invoice();
        invoice.status = invoice_entity_1.InvoiceStatus.UPLOADED;
    });
    it('should be initialized with UPLOADED status', () => {
        expect(invoice.status).toBe(invoice_entity_1.InvoiceStatus.UPLOADED);
    });
    it('should allow transition from UPLOADED to PROCESSING', () => {
        invoice.setStatus(invoice_entity_1.InvoiceStatus.PROCESSING);
        expect(invoice.status).toBe(invoice_entity_1.InvoiceStatus.PROCESSING);
    });
    it('should throw an error when transitioning from UPLOADED to COMPLETED directly', () => {
        expect(() => {
            invoice.setStatus(invoice_entity_1.InvoiceStatus.COMPLETED);
        }).toThrow('Invalid transition: uploaded -> completed');
    });
    it('should allow transition from PROCESSING to COMPLETED', () => {
        invoice.status = invoice_entity_1.InvoiceStatus.PROCESSING;
        invoice.setStatus(invoice_entity_1.InvoiceStatus.COMPLETED);
        expect(invoice.status).toBe(invoice_entity_1.InvoiceStatus.COMPLETED);
    });
    it('should allow transition from PROCESSING to FAILED', () => {
        invoice.status = invoice_entity_1.InvoiceStatus.PROCESSING;
        invoice.setStatus(invoice_entity_1.InvoiceStatus.FAILED);
        expect(invoice.status).toBe(invoice_entity_1.InvoiceStatus.FAILED);
    });
    it('should allow transition from FAILED to UPLOADED (Retry logic)', () => {
        invoice.status = invoice_entity_1.InvoiceStatus.FAILED;
        invoice.setStatus(invoice_entity_1.InvoiceStatus.UPLOADED);
        expect(invoice.status).toBe(invoice_entity_1.InvoiceStatus.UPLOADED);
    });
    it('should NOT allow any transition from COMPLETED', () => {
        invoice.status = invoice_entity_1.InvoiceStatus.COMPLETED;
        expect(() => {
            invoice.setStatus(invoice_entity_1.InvoiceStatus.PROCESSING);
        }).toThrow('Invalid transition');
    });
});
//# sourceMappingURL=invoice.entity.spec.js.map