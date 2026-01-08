import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { DollarSign, Calendar, Building2, Copy, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface PaymentModalProps {
  onSubmit: (selectedYears: number[]) => Promise<void>;
  trigger?: React.ReactNode;
}

export function PaymentModal({ onSubmit, trigger }: PaymentModalProps) {
  const [open, setOpen] = useState(false);
  const [selectedYears, setSelectedYears] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showBankInfo, setShowBankInfo] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  const handleYearToggle = (year: number) => {
    const exists = selectedYears.includes(year);
    if (exists) {
      setSelectedYears(selectedYears.filter((y) => y !== year));
    } else {
      setSelectedYears([...selectedYears, year]);
    }
  };

  const handleContinue = () => {
    if (selectedYears.length === 0) return;
    setShowBankInfo(true);
  };

  const handleBack = () => {
    setShowBankInfo(false);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} berhasil disalin`);
  };

  const handleSubmit = async () => {
    if (selectedYears.length === 0) return;

    setIsSubmitting(true);
    try {
      await onSubmit(selectedYears);
      setOpen(false);
      setSelectedYears([]);
      setShowBankInfo(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalAmount = selectedYears.length * 60000;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <DollarSign className="h-4 w-4 mr-2" />
            Bayar Iuran
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        {!showBankInfo ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Bayar Iuran Tahunan
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6">
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">
                  Iuran per tahun: <span className="font-semibold text-foreground">{formatCurrency(60000)}</span>
                </p>
                <p className="text-sm text-muted-foreground">
                  Pilih tahun yang ingin Anda bayar (bisa lebih dari satu)
                </p>
              </div>

              <div className="space-y-4">
                <Label className="text-base font-semibold">Pilih Tahun</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {years.map((year) => {
                    const isSelected = selectedYears.includes(year);
                    const isPastYear = year < currentYear;

                    return (
                      <div
                        key={year}
                        className={`flex items-center space-x-2 p-3 rounded-lg border transition-colors ${
                          isSelected
                            ? "bg-primary/10 border-primary"
                            : "border-border hover:border-primary/50"
                        } ${isPastYear ? "opacity-60" : ""}`}
                      >
                        <Checkbox
                          id={`year-${year}`}
                          checked={isSelected}
                          onCheckedChange={() => handleYearToggle(year)}
                        />
                        <label
                          htmlFor={`year-${year}`}
                          className="flex-1 text-sm font-medium leading-none cursor-pointer"
                        >
                          Tahun {year}
                          {isPastYear && (
                            <span className="block text-xs text-muted-foreground">
                              (Tunggakan)
                            </span>
                          )}
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>

              {selectedYears.length > 0 && (
                <div className="bg-primary/10 border border-primary/20 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold">Tahun dipilih:</span>
                    <span className="text-primary font-bold">{selectedYears.length} tahun</span>
                  </div>
                  <div className="flex justify-between items-center text-lg">
                    <span className="font-semibold">Total Pembayaran:</span>
                    <span className="text-primary font-bold text-xl">
                      {formatCurrency(totalAmount)}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setOpen(false)}
                >
                  Batal
                </Button>
                <Button
                  onClick={handleContinue}
                  disabled={selectedYears.length === 0}
                >
                  Lanjutkan
                </Button>
              </div>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Informasi Transfer Bank
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6">
              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 p-4 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-200 mb-2">
                  Silakan transfer ke rekening berikut:
                </p>
              </div>

              <div className="space-y-4">
                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-3">
                    <Label className="text-sm font-medium">Nama Bank</Label>
                  </div>
                  <div className="text-lg font-bold">Bank Rakyat Indonesia (BRI)</div>
                  <p className="text-xs text-muted-foreground mt-1">Kode Bank: 002 (untuk transfer antarbank)</p>
                </div>

                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-3">
                    <Label className="text-sm font-medium">Nomor Rekening</Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard("064201003193563", "Nomor rekening")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="text-lg font-bold">064201003193563</div>
                </div>

                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-3">
                    <Label className="text-sm font-medium">Atas Nama</Label>
                  </div>
                  <div className="text-lg font-bold">IKASAKMA SMAK MAKASSAR</div>
                </div>

                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-3">
                    <Label className="text-sm font-medium">Jumlah Transfer</Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(totalAmount.toString(), "Jumlah transfer")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="text-xl font-bold text-primary">
                    {formatCurrency(totalAmount)}
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 p-4 rounded-lg">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  <strong>Penting:</strong> Setelah melakukan transfer, klik tombol "Konfirmasi Pembayaran" di bawah. 
                  Admin akan memverifikasi pembayaran Anda dalam 1-2 hari kerja.
                </p>
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={isSubmitting}
                >
                  Kembali
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="gap-2"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isSubmitting ? "Memproses..." : "Konfirmasi Pembayaran"}
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
