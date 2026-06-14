import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';
import { ConfigService } from '@nestjs/config';
import { InvoicesService } from '../invoices/invoices.service';

// Інтерфейси для аргументів функцій AI
interface IdArgs {
  id: string;
}

interface QueryArgs {
  query: string;
}

@Injectable()
export class ChatService {
  private openai: OpenAI;
  private readonly logger = new Logger(ChatService.name);

  constructor(
    private configService: ConfigService,
    private invoicesService: InvoicesService,
  ) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    this.openai = new OpenAI({ apiKey });
  }

  async processMessage(userMessage: string) {
    const tools: OpenAI.Chat.Completions.ChatCompletionTool[] = [
      {
        type: 'function',
        function: {
          name: 'list_invoices',
          description: 'Get all invoices with their current statuses',
          parameters: { type: 'object', properties: {} },
        },
      },
      {
        type: 'function',
        function: {
          name: 'get_invoice_details',
          description:
            'Get full information about a specific invoice by its UUID',
          parameters: {
            type: 'object',
            properties: { id: { type: 'string' } },
            required: ['id'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'search_invoices',
          description: 'Search for invoices by vendor name or keyword',
          parameters: {
            type: 'object',
            properties: { query: { type: 'string' } },
            required: ['query'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'get_system_summary',
          description: 'Get financial summary and system statistics',
          parameters: { type: 'object', properties: {} },
        },
      },
      {
        type: 'function',
        function: {
          name: 'retry_invoice',
          description: 'Restart processing for a specific failed invoice',
          parameters: {
            type: 'object',
            properties: { id: { type: 'string' } },
            required: ['id'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'retry_all_failed_invoices',
          description:
            'Restart processing for ALL invoices that have FAILED status',
          parameters: { type: 'object', properties: {} },
        },
      },
    ];

    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content:
          'You are a helpful Invoice Assistant. After calling a tool, use the returned data to answer the user question accurately.',
      },
      { role: 'user', content: userMessage },
    ];

    try {
      // КРОК 1: Вибір інструменту
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: messages,
        tools: tools,
        tool_choice: 'auto',
      });

      const assistantMessage = response.choices[0].message;

      if (
        assistantMessage.tool_calls &&
        assistantMessage.tool_calls.length > 0
      ) {
        const toolCall = assistantMessage.tool_calls[0];

        // Перевірка типу для TypeScript
        if (toolCall.type === 'function') {
          const functionName = toolCall.function.name;
          const rawArgs = toolCall.function.arguments;

          this.logger.log(`AI requested tool: ${functionName}`);

          let toolResultData: unknown;

          // Використовуємо блоки {} для кожного case
          switch (functionName) {
            case 'list_invoices': {
              toolResultData = await this.invoicesService.findAll();
              break;
            }
            case 'get_invoice_details': {
              const args = JSON.parse(rawArgs) as IdArgs;
              toolResultData = await this.invoicesService.findOne(args.id);
              break;
            }
            case 'search_invoices': {
              const args = JSON.parse(rawArgs) as QueryArgs;
              toolResultData = await this.invoicesService.search(args.query);
              break;
            }
            case 'get_system_summary': {
              toolResultData = await this.invoicesService.getSummary();
              break;
            }
            case 'retry_invoice': {
              const args = JSON.parse(rawArgs) as IdArgs;
              toolResultData = await this.invoicesService.retry(args.id);
              break;
            }
            case 'retry_all_failed_invoices': {
              toolResultData = await this.invoicesService.retryAllFailed();
              break;
            }
            default:
              toolResultData = { error: 'Function not found' };
          }

          // КРОК 2: Передача даних назад в AI
          messages.push(assistantMessage);
          messages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify(toolResultData),
          });

          const secondResponse = await this.openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: messages,
          });

          return {
            role: 'assistant',
            content: secondResponse.choices[0].message.content,
            data: toolResultData,
          };
        }
      }

      return { role: 'assistant', content: assistantMessage.content };
    } catch (error) {
      this.logger.error('AI Agent Error:', error);
      return {
        role: 'assistant',
        content: 'Sorry, I had trouble processing that request.',
      };
    }
  }
}
