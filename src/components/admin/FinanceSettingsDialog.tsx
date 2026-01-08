import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Settings } from "lucide-react";
import { z } from "zod";

const settingsSchema = z.object({
  annualDuesAmount: z.string().min(1, "Nominal harus diisi").regex(/^\d+$/, "Harus berupa angka"),
  effectiveYear: z.string().min(4, "Tahun harus diisi").regex(/^\d{4}$/, "Format tahun tidak valid"),
  alumniPlusMonthlyFee: z.string().min(1, "Nominal harus diisi").regex(/^\d+$/, "Harus berupa angka"),
  alumniPlusYearlyDiscount: z.string().min(1, "Diskon harus diisi").regex(/^\d+$/, "Harus berupa angka"),
});

interface FinanceSettings {
  annualDuesAmount: string;
  effectiveYear: string;
  alumniPlusMonthlyFee: string;
  alumniPlusYearlyDiscount: string;
}

export function FinanceSettingsDialog({ onSettingsUpdated }: { onSettingsUpdated?: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<FinanceSettings>({
    annualDuesAmount: "60000",
    effectiveYear: "2024",
    alumniPlusMonthlyFee: "50000",
    alumniPlusYearlyDiscount: "10",
  });

  useEffect(() => {
    if (open) {
      fetchSettings();
    }
  }, [open]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      
      const { data: annualDuesData } = await supabase
        .from("finance_settings")
        .select("setting_value")
        .eq("setting_key", "annual_dues")
        .single();

      const { data: alumniPlusFeeData } = await supabase
        .from("finance_settings")
        .select("setting_value")
        .eq("setting_key", "alumni_plus_fee")
        .single();

      if (annualDuesData) {
        const value = annualDuesData.setting_value as any;
        setSettings(prev => ({
          ...prev,
          annualDuesAmount: value?.amount?.toString() || "60000",
          effectiveYear: value?.effective_year?.toString() || "2024",
        }));
      }

      if (alumniPlusFeeData) {
        const value = alumniPlusFeeData.setting_value as any;
        setSettings(prev => ({
          ...prev,
          alumniPlusMonthlyFee: value?.monthly_amount?.toString() || "50000",
          alumniPlusYearlyDiscount: value?.yearly_discount_percentage?.toString() || "10",
        }));
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
      toast.error("Gagal memuat pengaturan");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      // Validate input
      const validated = settingsSchema.parse(settings);

      setSaving(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      // Update annual dues settings
      const { error: annualDuesError } = await supabase
        .from("finance_settings")
        .upsert({
          setting_key: "annual_dues",
          setting_value: {
            amount: parseInt(validated.annualDuesAmount),
            effective_year: parseInt(validated.effectiveYear),
          },
          updated_by: user.id,
          updated_at: new Date().toISOString(),
        });

      if (annualDuesError) throw annualDuesError;

      // Update Alumni+ fee settings
      const { error: alumniPlusFeeError } = await supabase
        .from("finance_settings")
        .upsert({
          setting_key: "alumni_plus_fee",
          setting_value: {
            monthly_amount: parseInt(validated.alumniPlusMonthlyFee),
            yearly_discount_percentage: parseInt(validated.alumniPlusYearlyDiscount),
          },
          updated_by: user.id,
          updated_at: new Date().toISOString(),
        });

      if (alumniPlusFeeError) throw alumniPlusFeeError;

      toast.success("Pengaturan berhasil disimpan");
      setOpen(false);
      onSettingsUpdated?.();
    } catch (error: any) {
      console.error("Error saving settings:", error);
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        toast.error("Gagal menyimpan pengaturan");
      }
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (value: string) => {
    const num = parseInt(value || "0");
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Settings className="h-4 w-4 mr-2" />
          Pengaturan
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Pengaturan Keuangan
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-6 py-4">
            {/* Annual Dues Settings */}
            <div className="space-y-4 p-4 bg-primary/5 rounded-lg border border-primary/10">
              <h3 className="font-semibold text-sm text-primary">Iuran Tahunan</h3>
              
              <div className="space-y-2">
                <Label>Nominal Iuran (Rp)</Label>
                <Input
                  type="text"
                  value={settings.annualDuesAmount}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "");
                    setSettings({ ...settings, annualDuesAmount: value });
                  }}
                  placeholder="60000"
                />
                <p className="text-xs text-muted-foreground">
                  Preview: {formatCurrency(settings.annualDuesAmount)}
                </p>
              </div>

              <div className="space-y-2">
                <Label>Tahun Mulai Berlaku</Label>
                <Input
                  type="text"
                  value={settings.effectiveYear}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "").slice(0, 4);
                    setSettings({ ...settings, effectiveYear: value });
                  }}
                  placeholder="2024"
                  maxLength={4}
                />
                <p className="text-xs text-muted-foreground">
                  Format: YYYY (contoh: 2024)
                </p>
              </div>
            </div>

            {/* Alumni+ Fee Settings */}
            <div className="space-y-4 p-4 bg-purple-500/5 rounded-lg border border-purple-500/10">
              <h3 className="font-semibold text-sm text-purple-600">Upgrade Alumni+</h3>
              
              <div className="space-y-2">
                <Label>Biaya Bulanan (Rp)</Label>
                <Input
                  type="text"
                  value={settings.alumniPlusMonthlyFee}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "");
                    setSettings({ ...settings, alumniPlusMonthlyFee: value });
                  }}
                  placeholder="50000"
                />
                <p className="text-xs text-muted-foreground">
                  Preview: {formatCurrency(settings.alumniPlusMonthlyFee)}/bulan
                </p>
              </div>

              <div className="space-y-2">
                <Label>Diskon Pembayaran Tahunan (%)</Label>
                <Input
                  type="text"
                  value={settings.alumniPlusYearlyDiscount}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "").slice(0, 2);
                    setSettings({ ...settings, alumniPlusYearlyDiscount: value });
                  }}
                  placeholder="10"
                  maxLength={2}
                />
                <p className="text-xs text-muted-foreground">
                  Biaya tahunan: {formatCurrency(
                    (parseInt(settings.alumniPlusMonthlyFee || "0") * 12 * 
                    (1 - parseInt(settings.alumniPlusYearlyDiscount || "0") / 100)).toString()
                  )} (hemat {settings.alumniPlusYearlyDiscount}%)
                </p>
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button 
                variant="outline" 
                onClick={() => setOpen(false)}
                disabled={saving}
              >
                Batal
              </Button>
              <Button 
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  "Simpan Pengaturan"
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
