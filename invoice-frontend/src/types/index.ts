export enum InvoiceStatus {
  UPLOADED = "uploaded",
  PROCESSING = "processing",
  COMPLETED = "completed",
  FAILED = "failed",
}

export interface Invoice {
  id: string;
  filename: string;
  status: InvoiceStatus;
  vendor?: string;
  total?: number;
  currency?: string;
  lineItems?: any[];
  errorMessage?: string;
  createdAt: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  data?: any;
}
