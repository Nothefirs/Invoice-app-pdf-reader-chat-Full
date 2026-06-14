"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoicesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
const invoice_entity_1 = require("./entities/invoice.entity");
let InvoicesService = class InvoicesService {
    invoiceRepository;
    invoiceQueue;
    constructor(invoiceRepository, invoiceQueue) {
        this.invoiceRepository = invoiceRepository;
        this.invoiceQueue = invoiceQueue;
    }
    async create(file) {
        const invoice = this.invoiceRepository.create({
            filename: file.filename,
            status: invoice_entity_1.InvoiceStatus.UPLOADED,
        });
        const saved = await this.invoiceRepository.save(invoice);
        await this.invoiceQueue.add('process-invoice', { invoiceId: saved.id });
        return saved;
    }
    async findAll() {
        return this.invoiceRepository.find({ order: { createdAt: 'DESC' } });
    }
    async findOne(id) {
        const invoice = await this.invoiceRepository.findOne({ where: { id } });
        if (!invoice)
            throw new common_1.NotFoundException(`Invoice with ID ${id} not found`);
        return invoice;
    }
    async search(query) {
        return this.invoiceRepository.find({
            where: [
                { vendor: (0, typeorm_2.ILike)(`%${query}%`) },
                { filename: (0, typeorm_2.ILike)(`%${query}%`) },
            ],
            order: { createdAt: 'DESC' },
        });
    }
    async getSummary() {
        const invoices = await this.invoiceRepository.find();
        const totalAmount = invoices
            .filter((i) => i.status === invoice_entity_1.InvoiceStatus.COMPLETED)
            .reduce((sum, i) => sum + Number(i.total || 0), 0);
        return {
            total_invoices: invoices.length,
            completed: invoices.filter((i) => i.status === invoice_entity_1.InvoiceStatus.COMPLETED)
                .length,
            failed: invoices.filter((i) => i.status === invoice_entity_1.InvoiceStatus.FAILED).length,
            processing: invoices.filter((i) => i.status === invoice_entity_1.InvoiceStatus.PROCESSING)
                .length,
            total_value: `${totalAmount.toFixed(2)}`,
            currency_summary: 'USD (predominant)',
        };
    }
    async retry(id) {
        const invoice = await this.findOne(id);
        if (invoice.status !== invoice_entity_1.InvoiceStatus.FAILED) {
            throw new common_1.BadRequestException(`Cannot retry invoice in status ${invoice.status}`);
        }
        invoice.status = invoice_entity_1.InvoiceStatus.UPLOADED;
        invoice.errorMessage = undefined;
        await this.invoiceRepository.save(invoice);
        await this.invoiceQueue.add('process-invoice', { invoiceId: id });
        return {
            id: invoice.id,
            status: invoice.status,
            message: 'Retry queued successfully',
        };
    }
    async retryAllFailed() {
        const failedInvoices = await this.invoiceRepository.find({
            where: { status: invoice_entity_1.InvoiceStatus.FAILED },
        });
        for (const inv of failedInvoices) {
            await this.retry(inv.id);
        }
        return {
            processed_count: failedInvoices.length,
            message: `Queued ${failedInvoices.length} invoices for re-processing`,
        };
    }
};
exports.InvoicesService = InvoicesService;
exports.InvoicesService = InvoicesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(invoice_entity_1.Invoice)),
    __param(1, (0, bullmq_1.InjectQueue)('invoice-process')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        bullmq_2.Queue])
], InvoicesService);
//# sourceMappingURL=invoices.service.js.map