import { useEffect } from "react";
import { socket } from "@/lib/socket";
import { useInvoiceStore } from "@/store/useInvoiceStore";
import { InvoiceList } from "@/features/invoices/InvoiceList";
import { ChatWindow } from "@/features/chat/ChatWindow";
import { Invoice } from "@/types"; // Імпортуємо тип
import axios from "axios";
import { UploadZone } from "@/features/invoices/components/UploadZone";

function App() {
  const { setInvoices, updateInvoice } = useInvoiceStore();

  useEffect(() => {
    axios.get("http://localhost:3000/invoices").then((res) => {
      setInvoices(res.data);
    });

    socket.on("invoice-updated", (updatedInvoice: Invoice) => {
      updateInvoice(updatedInvoice);
    });

    return () => {
      socket.off("invoice-updated");
    };
  }, [setInvoices, updateInvoice]);

  return (
    <div className="flex h-screen w-full bg-slate-50/50 overflow-hidden">
      <main className="flex-1 flex flex-col p-8 overflow-hidden">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Invoices
            </h1>
            <p className="text-slate-500">
              Manage and process your documents with AI
            </p>
          </div>

          {/* ДОДАЄМО КНОПКУ ЗАВАНТАЖЕННЯ*/}
          <UploadZone />
        </div>

        <div className="flex-1 overflow-auto bg-white rounded-xl border shadow-sm">
          <InvoiceList />
        </div>
      </main>

      <aside className="w-[400px] border-l bg-white flex flex-col shadow-xl">
        <ChatWindow />
      </aside>
    </div>
  );
}

export default App;
