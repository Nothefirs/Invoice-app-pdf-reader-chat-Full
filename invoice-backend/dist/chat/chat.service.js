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
var ChatService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const openai_1 = __importDefault(require("openai"));
const config_1 = require("@nestjs/config");
const invoices_service_1 = require("../invoices/invoices.service");
let ChatService = ChatService_1 = class ChatService {
    configService;
    invoicesService;
    openai;
    logger = new common_1.Logger(ChatService_1.name);
    constructor(configService, invoicesService) {
        this.configService = configService;
        this.invoicesService = invoicesService;
        const apiKey = this.configService.get('OPENAI_API_KEY');
        this.openai = new openai_1.default({ apiKey });
    }
    async processMessage(userMessage) {
        const tools = [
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
                    description: 'Get full information about a specific invoice by its UUID',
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
                    description: 'Restart processing for ALL invoices that have FAILED status',
                    parameters: { type: 'object', properties: {} },
                },
            },
        ];
        const messages = [
            {
                role: 'system',
                content: 'You are a helpful Invoice Assistant. After calling a tool, use the returned data to answer the user question accurately.',
            },
            { role: 'user', content: userMessage },
        ];
        try {
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: messages,
                tools: tools,
                tool_choice: 'auto',
            });
            const assistantMessage = response.choices[0].message;
            if (assistantMessage.tool_calls &&
                assistantMessage.tool_calls.length > 0) {
                const toolCall = assistantMessage.tool_calls[0];
                if (toolCall.type === 'function') {
                    const functionName = toolCall.function.name;
                    const rawArgs = toolCall.function.arguments;
                    this.logger.log(`🤖 AI requested tool: ${functionName}`);
                    let toolResultData;
                    switch (functionName) {
                        case 'list_invoices': {
                            toolResultData = await this.invoicesService.findAll();
                            break;
                        }
                        case 'get_invoice_details': {
                            const args = JSON.parse(rawArgs);
                            toolResultData = await this.invoicesService.findOne(args.id);
                            break;
                        }
                        case 'search_invoices': {
                            const args = JSON.parse(rawArgs);
                            toolResultData = await this.invoicesService.search(args.query);
                            break;
                        }
                        case 'get_system_summary': {
                            toolResultData = await this.invoicesService.getSummary();
                            break;
                        }
                        case 'retry_invoice': {
                            const args = JSON.parse(rawArgs);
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
        }
        catch (error) {
            this.logger.error('AI Agent Error:', error);
            return {
                role: 'assistant',
                content: 'Sorry, I had trouble processing that request.',
            };
        }
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = ChatService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        invoices_service_1.InvoicesService])
], ChatService);
//# sourceMappingURL=chat.service.js.map