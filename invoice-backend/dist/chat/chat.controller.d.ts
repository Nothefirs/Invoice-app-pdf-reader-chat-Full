import { ChatService } from './chat.service';
export declare class ChatController {
    private readonly chatService;
    constructor(chatService: ChatService);
    sendMessage(message: string): Promise<{
        role: string;
        content: string | null;
        data: unknown;
    } | {
        role: string;
        content: string | null;
        data?: undefined;
    }>;
}
