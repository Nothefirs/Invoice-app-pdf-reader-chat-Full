import { create } from "zustand";
import { Invoice, ChatMessage } from "../types";

interface InvoiceState {
  invoices: Invoice[];
  messages: ChatMessage[];
  setInvoices: (invoices: Invoice[]) => void;
  addInvoice: (invoice: Invoice) => void;
  updateInvoice: (invoice: Invoice) => void;
  addMessage: (message: ChatMessage) => void;
}

export const useInvoiceStore = create<InvoiceState>((set) => ({
  invoices: [],
  messages: [
    {
      role: "assistant",
      content:
        "Hello! I am your AI Invoice Assistant. How can I help you today?",
    },
  ],

  setInvoices: (invoices) => set({ invoices }),

  addInvoice: (invoice) =>
    set((state) => ({
      invoices: [invoice, ...state.invoices],
    })),

  updateInvoice: (updated) =>
    set((state) => ({
      invoices: state.invoices.map((inv) =>
        inv.id === updated.id ? updated : inv,
      ),
    })),

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),
}));
