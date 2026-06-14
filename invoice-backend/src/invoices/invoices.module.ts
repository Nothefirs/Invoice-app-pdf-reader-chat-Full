import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { InvoicesService } from './invoices.service';
import { InvoicesController } from './invoices.controller';
import { Invoice } from './entities/invoice.entity';
import { InvoicesProcessor } from './invoices.processor';
import { InvoicesGateway } from './invoices.gateway';
import { OpenAiService } from './openai.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Invoice]),
    BullModule.registerQueue({
      name: 'invoice-process',
    }),
  ],
  providers: [
    InvoicesService,
    InvoicesProcessor,
    InvoicesGateway,
    OpenAiService,
  ],
  controllers: [InvoicesController],
  exports: [InvoicesService, InvoicesGateway],
})
export class InvoicesModule {}
