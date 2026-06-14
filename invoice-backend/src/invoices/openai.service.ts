import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';
import { ConfigService } from '@nestjs/config';
import { extractText } from 'unpdf';
import { zodResponseFormat } from 'openai/helpers/zod';
import { InvoiceSchema, ExtractedInvoiceData } from './schemas/invoice.schema';

@Injectable()
export class OpenAiService {
  private openai: OpenAI;
  private readonly logger = new Logger(OpenAiService.name);

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    this.openai = new OpenAI({ apiKey });
  }

  async extractData(
    fileBuffer: Buffer,
    mimetype: string,
  ): Promise<ExtractedInvoiceData> {
    // Використовуємо чіткий тип для контенту повідомлення
    let chatContent:
      | string
      | OpenAI.Chat.Completions.ChatCompletionContentPart[];

    if (mimetype === 'application/pdf') {
      try {
        const { text } = await extractText(new Uint8Array(fileBuffer));
        chatContent = text.join(' ');
      } catch (err) {
        this.logger.error('Failed to parse PDF', err);
        throw new Error('FAILED_TO_READ_PDF_TEXT');
      }
    } else {
      const base64Image = fileBuffer.toString('base64');
      chatContent = [
        { type: 'text', text: 'Extract data from this invoice image.' },
        {
          type: 'image_url',
          image_url: { url: `data:${mimetype};base64,${base64Image}` },
        },
      ];
    }

    try {
      // Використовуємо стандартний метод create, але з форматом json_schema
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'You are a professional invoice data extractor. Extract all fields accurately according to the provided JSON schema.',
          },
          { role: 'user', content: chatContent },
        ],
        response_format: zodResponseFormat(InvoiceSchema, 'invoice'),
      });

      const rawContent = response.choices[0].message.content;
      if (!rawContent) {
        throw new Error('AI_RETURNED_EMPTY_DATA');
      }

      // Безпечно парсимо результат
      const parsed = JSON.parse(rawContent) as unknown;
      return parsed as ExtractedInvoiceData;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown AI error';
      this.logger.error('OpenAI Extraction Error', errorMessage);
      throw new Error(`AI_EXTRACTION_FAILED: ${errorMessage}`);
    }
  }
}
