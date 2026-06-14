import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Invoice, InvoiceStatus } from './entities/invoice.entity';

@Injectable()
export class InvoicesService {
  constructor(
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,

    @InjectQueue('invoice-process')
    private readonly invoiceQueue: Queue,
  ) {}

  // Створення запису та запуск обробки
  async create(file: Express.Multer.File) {
    const invoice = this.invoiceRepository.create({
      filename: file.filename,
      status: InvoiceStatus.UPLOADED,
    });

    const saved = await this.invoiceRepository.save(invoice);
    await this.invoiceQueue.add('process-invoice', { invoiceId: saved.id });
    return saved;
  }

  async findAll() {
    return this.invoiceRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string) {
    const invoice = await this.invoiceRepository.findOne({ where: { id } });
    if (!invoice)
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    return invoice;
  }

  // Пошук за вендором або назвою файлу
  async search(query: string) {
    return this.invoiceRepository.find({
      where: [
        { vendor: ILike(`%${query}%`) },
        { filename: ILike(`%${query}%`) },
      ],
      order: { createdAt: 'DESC' },
    });
  }

  // Статистика для AI
  async getSummary() {
    const invoices = await this.invoiceRepository.find();

    const totalAmount = invoices
      .filter((i) => i.status === InvoiceStatus.COMPLETED)
      .reduce((sum, i) => sum + Number(i.total || 0), 0);

    return {
      total_invoices: invoices.length,
      completed: invoices.filter((i) => i.status === InvoiceStatus.COMPLETED)
        .length,
      failed: invoices.filter((i) => i.status === InvoiceStatus.FAILED).length,
      processing: invoices.filter((i) => i.status === InvoiceStatus.PROCESSING)
        .length,
      total_value: `${totalAmount.toFixed(2)}`,
      currency_summary: 'USD (predominant)',
    };
  }

  // Перезапуск одного рахунку
  async retry(id: string) {
    const invoice = await this.findOne(id);

    // Валідація стейт-машини: retry можна робити тільки для FAILED
    if (invoice.status !== InvoiceStatus.FAILED) {
      throw new BadRequestException(
        `Cannot retry invoice in status ${invoice.status}`,
      );
    }

    invoice.status = InvoiceStatus.UPLOADED;
    invoice.errorMessage = undefined;
    await this.invoiceRepository.save(invoice);

    await this.invoiceQueue.add('process-invoice', { invoiceId: id });

    return {
      id: invoice.id,
      status: invoice.status,
      message: 'Retry queued successfully',
    };
  }

  // Перезапуск усіх failed (Дія для AI)
  async retryAllFailed() {
    const failedInvoices = await this.invoiceRepository.find({
      where: { status: InvoiceStatus.FAILED },
    });

    for (const inv of failedInvoices) {
      await this.retry(inv.id);
    }

    return {
      processed_count: failedInvoices.length,
      message: `Queued ${failedInvoices.length} invoices for re-processing`,
    };
  }
}
