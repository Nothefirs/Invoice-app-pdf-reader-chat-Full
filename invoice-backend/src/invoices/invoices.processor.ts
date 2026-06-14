import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice, InvoiceStatus } from './entities/invoice.entity';
import { InvoicesGateway } from './invoices.gateway';
import { OpenAiService } from './openai.service';
import * as fs from 'fs/promises';
import * as path from 'path';

@Processor('invoice-process')
export class InvoicesProcessor extends WorkerHost {
  constructor(
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
    private readonly invoicesGateway: InvoicesGateway,
    private readonly openaiService: OpenAiService,
  ) {
    super();
  }

  async process(job: Job<{ invoiceId: string }>): Promise<void> {
    const { invoiceId } = job.data;
    const invoice = await this.invoiceRepository.findOne({
      where: { id: invoiceId },
    });

    if (!invoice) return;

    try {
      // 1. Перехід у PROCESSING
      invoice.setStatus(InvoiceStatus.PROCESSING);
      await this.invoiceRepository.save(invoice);
      this.invoicesGateway.broadcastInvoiceUpdate(invoice);

      // 2. Читання файлу
      const filePath = path.join(process.cwd(), 'uploads', invoice.filename);
      const fileBuffer = await fs.readFile(filePath);
      const ext = path.extname(invoice.filename).toLowerCase();
      const mimetype = ext === '.pdf' ? 'application/pdf' : 'image/jpeg';

      // 3. AI Екстракція
      const data = await this.openaiService.extractData(fileBuffer, mimetype);

      // 4. Збереження результатів
      invoice.setStatus(InvoiceStatus.COMPLETED);
      invoice.vendor = data.vendor;
      invoice.invoiceNumber = data.invoiceNumber;
      invoice.total = data.total;
      invoice.currency = data.currency;
      invoice.lineItems = data.lineItems;
      invoice.errorMessage = undefined;

      await this.invoiceRepository.save(invoice);
      this.invoicesGateway.broadcastInvoiceUpdate(invoice);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown processing error';

      invoice.status = InvoiceStatus.FAILED;
      invoice.errorMessage = errorMessage;

      await this.invoiceRepository.save(invoice);
      this.invoicesGateway.broadcastInvoiceUpdate(invoice);
    }
  }
}
