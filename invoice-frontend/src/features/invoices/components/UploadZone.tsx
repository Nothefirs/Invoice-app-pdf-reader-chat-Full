import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, Loader2 } from "lucide-react";
import { useInvoiceStore } from "@/store/useInvoiceStore";
import axios from "axios";

export const UploadZone = () => {
  const [isUploading, setIsUploading] = useState(false);
  const { addInvoice } = useInvoiceStore();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Перевірка типу файлу
    if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type)) {
      alert("Please upload a PDF or an Image (JPG/PNG)");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setIsUploading(true);
    try {
      const res = await axios.post(
        "http://localhost:3000/invoices/upload",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );

      // Додаємо новий рахунок у початок списку в Zustand
      addInvoice(res.data);

      // Очищаємо інпут
      e.target.value = "";
    } catch (error) {
      console.error("Upload failed", error);
      alert("Failed to upload file");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        <Input
          type="file"
          id="file-upload"
          className="hidden"
          onChange={handleFileChange}
          disabled={isUploading}
          accept=".pdf,.jpg,.jpeg,.png"
        />
        <label htmlFor="file-upload">
          <Button
            asChild
            variant="default"
            className="cursor-pointer bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200"
            disabled={isUploading}
          >
            <span>
              {isUploading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Upload className="mr-2 h-4 w-4" />
              )}
              {isUploading ? "Uploading..." : "Upload Invoice"}
            </span>
          </Button>
        </label>
      </div>
      <p className="text-xs text-slate-400 hidden md:block">
        PDF, PNG or JPG (max. 5MB)
      </p>
    </div>
  );
};
