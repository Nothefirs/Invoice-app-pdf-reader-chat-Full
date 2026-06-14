"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoicesProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const invoice_entity_1 = require("./entities/invoice.entity");
const invoices_gateway_1 = require("./invoices.gateway");
const openai_service_1 = require("./openai.service");
const fs = __importStar(require("fs/promises"));
const path = __importStar(require("path"));
let InvoicesProcessor = class InvoicesProcessor extends bullmq_1.WorkerHost {
    invoiceRepository;
    invoicesGateway;
    openaiService;
    constructor(invoiceRepository, invoicesGateway, openaiService) {
        super();
        this.invoiceRepository = invoiceRepository;
        this.invoicesGateway = invoicesGateway;
        this.openaiService = openaiService;
    }
    async process(job) {
        const { invoiceId } = job.data;
        const invoice = await this.invoiceRepository.findOne({
            where: { id: invoiceId },
        });
        if (!invoice)
            return;
        try {
            invoice.setStatus(invoice_entity_1.InvoiceStatus.PROCESSING);
            await this.invoiceRepository.save(invoice);
            this.invoicesGateway.broadcastInvoiceUpdate(invoice);
            const filePath = path.join(process.cwd(), 'uploads', invoice.filename);
            const fileBuffer = await fs.readFile(filePath);
            const ext = path.extname(invoice.filename).toLowerCase();
            const mimetype = ext === '.pdf' ? 'application/pdf' : 'image/jpeg';
            const data = await this.openaiService.extractData(fileBuffer, mimetype);
            invoice.setStatus(invoice_entity_1.InvoiceStatus.COMPLETED);
            invoice.vendor = data.vendor;
            invoice.invoiceNumber = data.invoiceNumber;
            invoice.total = data.total;
            invoice.currency = data.currency;
            invoice.lineItems = data.lineItems;
            invoice.errorMessage = undefined;
            await this.invoiceRepository.save(invoice);
            this.invoicesGateway.broadcastInvoiceUpdate(invoice);
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown processing error';
            invoice.status = invoice_entity_1.InvoiceStatus.FAILED;
            invoice.errorMessage = errorMessage;
            await this.invoiceRepository.save(invoice);
            this.invoicesGateway.broadcastInvoiceUpdate(invoice);
        }
    }
};
exports.InvoicesProcessor = InvoicesProcessor;
exports.InvoicesProcessor = InvoicesProcessor = __decorate([
    (0, bullmq_1.Processor)('invoice-process'),
    __param(0, (0, typeorm_1.InjectRepository)(invoice_entity_1.Invoice)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        invoices_gateway_1.InvoicesGateway,
        openai_service_1.OpenAiService])
], InvoicesProcessor);
//# sourceMappingURL=invoices.processor.js.map