import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { InvoicesModule } from '../invoices/invoices.module';

@Module({
  imports: [InvoicesModule], // ВАЖЛИВО
  providers: [ChatService],
  controllers: [ChatController],
})
export class ChatModule {}
