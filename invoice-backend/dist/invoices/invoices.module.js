"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoicesModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const bullmq_1 = require("@nestjs/bullmq");
const invoices_service_1 = require("./invoices.service");
const invoices_controller_1 = require("./invoices.controller");
const invoice_entity_1 = require("./entities/invoice.entity");
const invoices_processor_1 = require("./invoices.processor");
const invoices_gateway_1 = require("./invoices.gateway");
const openai_service_1 = require("./openai.service");
let InvoicesModule = class InvoicesModule {
};
exports.InvoicesModule = InvoicesModule;
exports.InvoicesModule = InvoicesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([invoice_entity_1.Invoice]),
            bullmq_1.BullModule.registerQueue({
                name: 'invoice-process',
            }),
        ],
        providers: [
            invoices_service_1.InvoicesService,
            invoices_processor_1.InvoicesProcessor,
            invoices_gateway_1.InvoicesGateway,
            openai_service_1.OpenAiService,
        ],
        controllers: [invoices_controller_1.InvoicesController],
        exports: [invoices_service_1.InvoicesService, invoices_gateway_1.InvoicesGateway],
    })
], InvoicesModule);
//# sourceMappingURL=invoices.module.js.map