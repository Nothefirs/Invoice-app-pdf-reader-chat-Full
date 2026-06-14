import { Invoice, InvoiceStatus } from './invoice.entity';

describe('Invoice Entity (State Machine)', () => {
  let invoice: Invoice;

  beforeEach(() => {
    // Створюємо свіжий екземпляр перед кожним тестом
    invoice = new Invoice();
    invoice.status = InvoiceStatus.UPLOADED;
  });

  it('should be initialized with UPLOADED status', () => {
    expect(invoice.status).toBe(InvoiceStatus.UPLOADED);
  });

  it('should allow transition from UPLOADED to PROCESSING', () => {
    invoice.setStatus(InvoiceStatus.PROCESSING);
    expect(invoice.status).toBe(InvoiceStatus.PROCESSING);
  });

  it('should throw an error when transitioning from UPLOADED to COMPLETED directly', () => {
    // Спроба перескочити через етап processing
    expect(() => {
      invoice.setStatus(InvoiceStatus.COMPLETED);
    }).toThrow('Invalid transition: uploaded -> completed');
  });

  it('should allow transition from PROCESSING to COMPLETED', () => {
    invoice.status = InvoiceStatus.PROCESSING;
    invoice.setStatus(InvoiceStatus.COMPLETED);
    expect(invoice.status).toBe(InvoiceStatus.COMPLETED);
  });

  it('should allow transition from PROCESSING to FAILED', () => {
    invoice.status = InvoiceStatus.PROCESSING;
    invoice.setStatus(InvoiceStatus.FAILED);
    expect(invoice.status).toBe(InvoiceStatus.FAILED);
  });

  it('should allow transition from FAILED to UPLOADED (Retry logic)', () => {
    invoice.status = InvoiceStatus.FAILED;
    invoice.setStatus(InvoiceStatus.UPLOADED);
    expect(invoice.status).toBe(InvoiceStatus.UPLOADED);
  });

  it('should NOT allow any transition from COMPLETED', () => {
    invoice.status = InvoiceStatus.COMPLETED;
    expect(() => {
      invoice.setStatus(InvoiceStatus.PROCESSING);
    }).toThrow('Invalid transition');
  });
});
