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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var OpenAiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAiService = void 0;
const common_1 = require("@nestjs/common");
const openai_1 = __importDefault(require("openai"));
const config_1 = require("@nestjs/config");
const unpdf_1 = require("unpdf");
const zod_1 = require("openai/helpers/zod");
const invoice_schema_1 = require("./schemas/invoice.schema");
let OpenAiService = OpenAiService_1 = class OpenAiService {
    configService;
    openai;
    logger = new common_1.Logger(OpenAiService_1.name);
    constructor(configService) {
        this.configService = configService;
        const apiKey = this.configService.get('OPENAI_API_KEY');
        this.openai = new openai_1.default({ apiKey });
    }
    async extractData(fileBuffer, mimetype) {
        let chatContent;
        if (mimetype === 'application/pdf') {
            try {
                const { text } = await (0, unpdf_1.extractText)(new Uint8Array(fileBuffer));
                chatContent = text.join(' ');
            }
            catch (err) {
                this.logger.error('Failed to parse PDF', err);
                throw new Error('FAILED_TO_READ_PDF_TEXT');
            }
        }
        else {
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
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a professional invoice data extractor.',
                    },
                    { role: 'user', content: chatContent },
                ],
                response_format: (0, zod_1.zodResponseFormat)(invoice_schema_1.InvoiceSchema, 'invoice'),
            });
            const rawContent = response.choices[0].message.content;
            if (!rawContent) {
                throw new Error('AI_RETURNED_EMPTY_DATA');
            }
            const parsed = JSON.parse(rawContent);
            return parsed;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown AI error';
            this.logger.error('OpenAI Extraction Error', errorMessage);
            throw new Error(`AI_EXTRACTION_FAILED: ${errorMessage}`);
        }
    }
};
exports.OpenAiService = OpenAiService;
exports.OpenAiService = OpenAiService = OpenAiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], OpenAiService);
//# sourceMappingURL=openai.service.js.map