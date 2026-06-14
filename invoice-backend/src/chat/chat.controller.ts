import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  async sendMessage(@Body('message') message: string) {
    // Валідація: перевіряємо, чи не порожнє повідомлення
    if (!message || message.trim().length === 0) {
      throw new BadRequestException('Message cannot be empty');
    }

    try {
      // Викликаємо сервіс, який спілкується з OpenAI
      return await this.chatService.processMessage(message);
    } catch (error) {
      // Якщо OpenAI видасть помилку (наприклад, невірний ключ)
      console.error('Chat Error:', error);
      return {
        role: 'assistant',
        content: 'Sorry, I encountered an error while processing your request.',
      };
    }
  }
}
