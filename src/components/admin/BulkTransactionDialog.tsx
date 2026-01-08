import React, { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Upload, Download, FileText } from "lucide-react";
import { z } from "zod";
import * as XLSX from "xlsx";

const transactionRowSchema = z.object({
  transaction_type: z.enum(["income", "expense"], { errorMap: () => ({ message: "Tipe harus 'income' atau 'expense'" }) }),
  category: z.string().min(1, "Kategori harus diisi"),
  amount: z.number().positive("Jumlah harus lebih dari 0"),
  description: z.string().optional(),
  transaction_date: z.string().min(1, "Tanggal harus diisi"),
});

export function BulkTransactionDialog({ onSuccess }: { onSuccess?: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadTemplate = () => {
    const template = [
      ["transaction_type", "category", "amount", "transaction_date", "description"],
      ["income", "Donasi", 100000, "2024-01-15", "Contoh pemasukan"],
      ["expense", "Operasional", 50000, "2024-01-16", "Contoh pengeluaran"],
    ];

    const ws = XLSX.utils.aoa_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Transaksi");
    XLSX.writeFile(wb, "template_transaksi.xlsx");
    toast.success("Template Excel berhasil diunduh");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      toast.error("File harus berformat Excel (.xlsx atau .xls)");
      return;
    }

    setCsvFile(file);

    // Preview Excel
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);
      
      const preview = jsonData.slice(0, 5);
      setPreviewData(preview);
    } catch (error) {
      toast.error("Gagal membaca file Excel");
      console.error(error);
    }
  };

  const handleImport = async () => {
    if (!csvFile) {
      toast.error("Pilih file Excel terlebih dahulu");
      return;
    }

    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const data = await csvFile.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);

      const transactions = [];
      const errors = [];

      for (let i = 0; i < jsonData.length; i++) {
        const row = jsonData[i];
        
        try {
          // Handle date conversion from Excel serial number
          let transactionDate = row.transaction_date;
          if (typeof transactionDate === 'number') {
            const excelDate = new Date((transactionDate - 25569) * 86400 * 1000);
            transactionDate = excelDate.toISOString().split('T')[0];
          }

          const validated = transactionRowSchema.parse({
            transaction_type: row.transaction_type,
            category: row.category,
            amount: parseFloat(row.amount?.toString() || "0"),
            transaction_date: transactionDate,
            description: row.description || "",
          });

          transactions.push({
            transaction_type: validated.transaction_type,
            category: validated.category,
            amount: validated.amount,
            description: validated.description || null,
            transaction_date: validated.transaction_date,
            created_by: user.id,
          });
        } catch (error: any) {
          errors.push(`Baris ${i + 2}: ${error.errors?.[0]?.message || error.message}`);
        }
      }

      if (errors.length > 0) {
        toast.error(`${errors.length} baris gagal validasi. Cek format data.`);
        console.error("Validation errors:", errors);
        return;
      }

      if (transactions.length === 0) {
        toast.error("Tidak ada data valid untuk diimport");
        return;
      }

      const { error } = await supabase.from("transactions").insert(transactions);

      if (error) throw error;

      toast.success(`${transactions.length} transaksi berhasil diimport`);
      setOpen(false);
      setCsvFile(null);
      setPreviewData([]);
      if (fileInputRef.current) fileInputRef.current.value = "";
      onSuccess?.();
    } catch (error: any) {
      console.error("Error importing Excel:", error);
      toast.error("Gagal mengimport Excel: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default">
          <Upload className="h-4 w-4 mr-2" />
          Import Excel
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Import Transaksi dari Excel
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Download Template */}
          <div className="p-4 bg-muted/30 border border-border rounded-lg">
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-primary mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-sm mb-1">Download Template Excel</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Download template untuk melihat format yang benar. Format kolom: transaction_type, category, amount, transaction_date, description
                </p>
                <Button variant="outline" size="sm" onClick={downloadTemplate}>
                  <Download className="h-4 w-4 mr-2" />
                  Download Template
                </Button>
              </div>
            </div>
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label>Pilih File Excel</Label>
            <Input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
              disabled={loading}
            />
            <p className="text-xs text-muted-foreground">
              Format: transaction_type (income/expense), category, amount, transaction_date (YYYY-MM-DD), description
            </p>
          </div>

          {/* Preview */}
          {previewData.length > 0 && (
            <div className="space-y-2">
              <Label>Preview (5 baris pertama)</Label>
              <div className="border rounded-lg overflow-auto max-h-60">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Tipe</th>
                      <th className="px-3 py-2 text-left font-medium">Kategori</th>
                      <th className="px-3 py-2 text-left font-medium">Jumlah</th>
                      <th className="px-3 py-2 text-left font-medium">Tanggal</th>
                      <th className="px-3 py-2 text-left font-medium">Deskripsi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, idx) => (
                      <tr key={idx} className="border-t">
                        <td className="px-3 py-2">{row.transaction_type}</td>
                        <td className="px-3 py-2">{row.category}</td>
                        <td className="px-3 py-2">{row.amount}</td>
                        <td className="px-3 py-2">{row.transaction_date}</td>
                        <td className="px-3 py-2 truncate max-w-xs">{row.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 justify-end pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => {
                setOpen(false);
                setCsvFile(null);
                setPreviewData([]);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              disabled={loading}
            >
              Batal
            </Button>
            <Button onClick={handleImport} disabled={loading || !csvFile}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Mengimport...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Import Transaksi
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
