import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Sparkles, Copy, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface AlumniPlusRequestModalProps {
  userId: string;
  onSuccess?: () => void;
}

export function AlumniPlusRequestModal({ userId, onSuccess }: AlumniPlusRequestModalProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"form" | "bank">("form");
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string>("bank_transfer");
  const [copied, setCopied] = useState<string | null>(null);
  const [paymentPeriod, setPaymentPeriod] = useState<"monthly" | "yearly">("yearly");
  const [monthlyAmount, setMonthlyAmount] = useState(50000);
  const [yearlyDiscount, setYearlyDiscount] = useState(10);

  useEffect(() => {
    if (open) {
      fetchAlumniPlusFee();
    }
  }, [open]);

  const fetchAlumniPlusFee = async () => {
    try {
      const { data } = await supabase
        .from("finance_settings")
        .select("setting_value")
        .eq("setting_key", "alumni_plus_fee")
        .maybeSingle();

      if (data?.setting_value) {
        const value = data.setting_value as any;
        if (value?.monthly_amount) {
          setMonthlyAmount(value.monthly_amount);
        }
        if (value?.yearly_discount_percentage) {
          setYearlyDiscount(value.yearly_discount_percentage);
        }
      }
    } catch (error) {
      console.error("Error fetching alumni plus fee:", error);
    }
  };

  const calculateAmount = () => {
    if (paymentPeriod === "monthly") {
      return monthlyAmount;
    }
    return Math.round(monthlyAmount * 12 * (1 - yearlyDiscount / 100));
  };

  const amount = calculateAmount();

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopied(field);
    toast.success("Berhasil disalin");
    setTimeout(() => setCopied(null), 2000);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleContinue = () => {
    if (!paymentMethod) {
      toast.error("Pilih metode pembayaran");
      return;
    }
    setStep("bank");
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);

      // Create alumni plus request
      const { error } = await supabase.from("alumni_plus_requests").insert({
        user_id: userId,
        amount: amount,
        payment_method: paymentMethod,
        status: "pending",
        requested_at: new Date().toISOString(),
      });

      if (error) throw error;

      toast.success("Permintaan upgrade Alumni+ berhasil dikirim!");
      setOpen(false);
      setStep("form");
      onSuccess?.();
    } catch (error: any) {
      console.error("Error submitting request:", error);
      if (error.code === "23505") {
        toast.error("Anda sudah memiliki permintaan upgrade yang aktif");
      } else {
        toast.error("Gagal mengirim permintaan");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="font-semibold">
          <Sparkles className="h-5 w-5 mr-2" />
          Upgrade ke Alumni+ Sekarang
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-purple-600" />
            {step === "form" ? "Upgrade ke Alumni+" : "Informasi Pembayaran"}
          </DialogTitle>
        </DialogHeader>

        {step === "form" ? (
          <div className="space-y-6 py-4">
            {/* Payment Period Selection */}
            <div className="space-y-4">
              <Label className="text-base font-semibold">Pilih Periode Pembayaran</Label>
              <RadioGroup value={paymentPeriod} onValueChange={(value) => setPaymentPeriod(value as "monthly" | "yearly")}>
                <div className="flex items-start space-x-3 p-4 rounded-lg border border-border hover:bg-accent/50 cursor-pointer transition-colors">
                  <RadioGroupItem value="monthly" id="monthly" className="mt-1" />
                  <Label htmlFor="monthly" className="flex-1 cursor-pointer space-y-1">
                    <div className="font-semibold">Bulanan</div>
                    <div className="text-2xl font-bold text-primary">{formatCurrency(monthlyAmount)}</div>
                    <div className="text-sm text-muted-foreground">Per bulan</div>
                  </Label>
                </div>
                <div className="flex items-start space-x-3 p-4 rounded-lg border-2 border-purple-500/40 bg-purple-500/5 hover:bg-purple-500/10 cursor-pointer transition-colors">
                  <RadioGroupItem value="yearly" id="yearly" className="mt-1" />
                  <Label htmlFor="yearly" className="flex-1 cursor-pointer space-y-1">
                    <div className="font-semibold flex items-center gap-2">
                      Tahunan 
                      <Badge className="bg-purple-600 hover:bg-purple-700 text-white">
                        Hemat {yearlyDiscount}%
                      </Badge>
                    </div>
                    <div className="text-2xl font-bold text-purple-600">
                      {formatCurrency(Math.round(monthlyAmount * 12 * (1 - yearlyDiscount / 100)))}
                    </div>
                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                      Per tahun
                      <span className="line-through opacity-60">
                        {formatCurrency(monthlyAmount * 12)}
                      </span>
                    </div>
                    {paymentPeriod === "yearly" && (
                      <div className="text-sm text-purple-600 font-medium mt-1">
                        💰 Hemat {formatCurrency(monthlyAmount * 12 - Math.round(monthlyAmount * 12 * (1 - yearlyDiscount / 100)))}!
                      </div>
                    )}
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Total Amount */}
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Pembayaran</span>
                <span className="text-2xl font-bold text-primary">{formatCurrency(amount)}</span>
              </div>
            </div>

            {/* Benefits */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">💎 Benefit Alumni+ yang Anda Dapatkan:</h3>
              <div className="space-y-2 bg-background/40 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="text-green-600 mt-1">✓</div>
                  <div>
                    <p className="font-medium">My Store</p>
                    <p className="text-sm text-muted-foreground">Buat 1 toko online untuk produk/jasa Anda</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="text-green-600 mt-1">✓</div>
                  <div>
                    <p className="font-medium">Tampil di Produk Alumni</p>
                    <p className="text-sm text-muted-foreground">Produk Anda dipromosikan di website</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="text-green-600 mt-1">✓</div>
                  <div>
                    <p className="font-medium">Badge Alumni+ Eksklusif</p>
                    <p className="text-sm text-muted-foreground">Badge ungu yang membedakan Anda</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="text-green-600 mt-1">✓</div>
                  <div>
                    <p className="font-medium">Akses Fitur Promosi</p>
                    <p className="text-sm text-muted-foreground">Berbagai fitur marketing eksklusif</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="space-y-2">
              <Label>Metode Pembayaran</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih metode pembayaran" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_transfer">Transfer Bank</SelectItem>
                  <SelectItem value="e_wallet">E-Wallet</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={handleContinue} className="w-full" size="lg">
              Lanjutkan ke Pembayaran
            </Button>
          </div>
        ) : (
          <div className="space-y-6 py-4">
            {/* Bank Information */}
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-4">Detail Rekening IKASMAK</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-3 border-b">
                  <div>
                    <p className="text-sm text-muted-foreground">Bank</p>
                    <p className="font-medium">Bank Rakyat Indonesia (BRI)</p>
                  </div>
                </div>

                <div className="flex justify-between items-center pb-3 border-b">
                  <div>
                    <p className="text-sm text-muted-foreground">Nomor Rekening</p>
                    <p className="font-medium text-lg">064201003193563</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy("064201003193563", "account")}
                  >
                    {copied === "account" ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                <div className="flex justify-between items-center pb-3 border-b">
                  <div>
                    <p className="text-sm text-muted-foreground">Kode Bank (Transfer Antar Bank)</p>
                    <p className="font-medium text-lg">002</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy("002", "code")}
                  >
                    {copied === "code" ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                <div className="flex justify-between items-center pb-3 border-b">
                  <div>
                    <p className="text-sm text-muted-foreground">Atas Nama</p>
                    <p className="font-medium">IKASAKMA SMAK MAKASSAR</p>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-muted-foreground">Jumlah Transfer</p>
                    <p className="font-medium text-xl text-purple-600">{formatCurrency(amount)}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy(amount.toString(), "amount")}
                  >
                    {copied === "amount" ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <span>⚠️</span> Petunjuk Pembayaran
              </h4>
              <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                <li>Transfer sesuai nominal yang tertera di atas</li>
                <li>Simpan bukti transfer Anda</li>
                <li>Klik tombol "Konfirmasi Pembayaran" di bawah</li>
                <li>Admin akan memverifikasi dalam 1x24 jam</li>
                <li>Status Alumni+ akan aktif setelah verifikasi</li>
              </ol>
            </div>

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => setStep("form")} 
                className="flex-1"
                disabled={loading}
              >
                Kembali
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={loading}
                className="flex-1"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Mengirim...
                  </>
                ) : (
                  "Konfirmasi Pembayaran"
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
