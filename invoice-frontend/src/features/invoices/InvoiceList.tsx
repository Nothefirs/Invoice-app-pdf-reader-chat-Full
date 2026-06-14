import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useInvoiceStore } from "@/store/useInvoiceStore";
import { Invoice, InvoiceStatus } from "@/types";
import {
  FileText,
  AlertCircle,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import axios from "axios";

interface LineItem {
  description: string;
  amount: number;
}

export const InvoiceList = () => {
  const { invoices } = useInvoiceStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const getStatusDetails = (status: InvoiceStatus) => {
    switch (status) {
      case InvoiceStatus.COMPLETED:
        return {
          label: "Completed",
          color: "bg-green-100 text-green-700 border-green-200",
          icon: <CheckCircle2 size={14} />,
        };
      case InvoiceStatus.FAILED:
        return {
          label: "Failed",
          color: "bg-red-100 text-red-700 border-red-200",
          icon: <AlertCircle size={14} />,
        };
      case InvoiceStatus.PROCESSING:
        return {
          label: "Processing",
          color: "bg-blue-100 text-blue-700 border-blue-200 animate-pulse",
          icon: <Clock size={14} />,
        };
      default:
        return {
          label: "Uploaded",
          color: "bg-slate-100 text-slate-700 border-slate-200",
          icon: <FileText size={14} />,
        };
    }
  };

  return (
    <div className="rounded-md border border-slate-200 bg-white">
      <Table>
        <TableHeader className="bg-slate-50/50">
          <TableRow>
            <TableHead className="w-12"></TableHead>
            <TableHead>Vendor & Document</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((inv: Invoice) => {
            const status = getStatusDetails(inv.status);
            const isExpanded = expandedId === inv.id;

            return (
              <React.Fragment key={inv.id}>
                <TableRow
                  className={cn(
                    "cursor-pointer transition-colors hover:bg-slate-50",
                    isExpanded && "bg-slate-50/80",
                  )}
                  onClick={() => setExpandedId(isExpanded ? null : inv.id)}
                >
                  <TableCell>
                    {isExpanded ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900">
                        {inv.vendor || "Processing..."}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <FileText size={12} /> {inv.filename}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "flex items-center gap-1.5 w-fit font-medium",
                          status.color,
                        )}
                      >
                        {status.icon}
                        {status.label}
                      </Badge>

                      {/* КНОПКА RETRY */}
                      {inv.status === InvoiceStatus.FAILED && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            axios
                              .post(
                                `http://localhost:3000/invoices/${inv.id}/retry`,
                              )
                              .catch((err: unknown) =>
                                console.error("Retry failed", err),
                              );
                          }}
                        >
                          <RotateCcw size={14} />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-slate-700">
                    {inv.total
                      ? `${Number(inv.total).toLocaleString()} ${inv.currency}`
                      : "—"}
                  </TableCell>
                </TableRow>

                {/* ДЕТАЛІ */}
                {isExpanded && inv.status === InvoiceStatus.COMPLETED && (
                  <TableRow className="bg-slate-50/30">
                    <TableCell colSpan={4} className="p-6">
                      <div className="bg-white rounded-lg border p-4 shadow-sm">
                        <h4 className="text-sm font-bold mb-3 text-slate-800 uppercase tracking-wider">
                          Line Items
                        </h4>
                        <div className="space-y-2">
                          {inv.lineItems?.map((item: LineItem, idx: number) => (
                            <div
                              key={idx}
                              className="flex justify-between text-sm border-b border-slate-50 pb-2 last:border-0"
                            >
                              <span className="text-slate-600">
                                {item.description}
                              </span>
                              <span className="font-bold text-slate-800">
                                ${item.amount}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};
