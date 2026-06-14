import React, { useState, useRef, useEffect } from "react";
import { useInvoiceStore } from "@/store/useInvoiceStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Bot, User } from "lucide-react";
import { ChatMessage } from "@/types";
import axios from "axios";

export const ChatWindow = () => {
  const { messages, addMessage } = useInvoiceStore();
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: "user", content: input };
    addMessage(userMsg);
    setInput("");
    setIsLoading(true);

    try {
      const res = await axios.post("http://localhost:3000/chat", {
        message: input,
      });
      addMessage({
        role: "assistant",
        content: res.data.content,
        data: res.data.data,
      });
    } catch (err) {
      console.error(err);
      addMessage({
        role: "assistant",
        content: "Error: Could not reach the server.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white border-l shadow-xl">
      {/* Шапка чату */}
      <div className="p-4 border-b bg-slate-50 flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white">
          <Bot size={18} />
        </div>
        <div>
          <h2 className="font-semibold text-sm">AI Assistant</h2>
          <p className="text-[10px] text-green-500 font-medium uppercase tracking-wider">
            Online
          </p>
        </div>
      </div>

      {/* Область повідомлень з фіксованою висотою */}
      <ScrollArea className="flex-1 p-4 h-[calc(100vh-130px)]">
        <div className="flex flex-col gap-4">
          {messages.map((msg: ChatMessage, i: number) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`flex gap-2 max-w-[85%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center ${
                    msg.role === "user"
                      ? "bg-slate-200"
                      : "bg-blue-100 text-blue-600"
                  }`}
                >
                  {msg.role === "user" ? <User size={14} /> : <Bot size={14} />}
                </div>
                <div
                  className={`p-3 rounded-2xl text-sm shadow-sm ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white rounded-tr-none"
                      : "bg-slate-100 text-slate-900 rounded-tl-none"
                  }`}
                >
                  {msg.content}

                  {/* Якщо AI повернув дані*/}
                  {msg.data && (
                    <div className="mt-2 pt-2 border-t border-black/10 text-[10px] opacity-70 italic">
                      Data retrieved from system
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {/* Якір для скролу */}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Поле вводу */}
      <div className="p-4 border-t bg-white">
        <div className="flex gap-2 bg-slate-50 p-1 rounded-xl border focus-within:border-blue-400 transition-all">
          <Input
            placeholder="Ask me anything..."
            className="border-none bg-transparent focus-visible:ring-0 shadow-none"
            value={input}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setInput(e.target.value)
            }
            onKeyDown={(e: React.KeyboardEvent) =>
              e.key === "Enter" && handleSend()
            }
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={isLoading}
            className="rounded-lg bg-blue-600 hover:bg-blue-700 shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
