import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, DollarSign, Calendar, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { PaymentModal } from "./PaymentModal";

interface Payment {
  id: string;
  amount: number;
  payment_date: string;
  period_month: number;
  period_year: number;
  payment_method: string | null;
  status: string;
  notes: string | null;
}

export function PaymentHistoryTab({ userId }: { userId: string }) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPaid, setTotalPaid] = useState(0);
  const [annualDues, setAnnualDues] = useState(60000);

  useEffect(() => {
    fetchPayments();
    fetchAnnualDuesSetting();
  }, [userId]);

  const fetchAnnualDuesSetting = async () => {
    try {
      const { data } = await supabase
        .from("finance_settings")
        .select("setting_value")
        .eq("setting_key", "annual_dues")
        .single();

      if (data?.setting_value) {
        const value = data.setting_value as any;
        if (value?.amount) {
          setAnnualDues(value.amount);
        }
      }
    } catch (error) {
      console.error("Error fetching annual dues setting:", error);
    }
  };

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("iuran_payments")
        .select("*")
        .eq("user_id", userId)
        .order("period_year", { ascending: false })
        .order("period_month", { ascending: false });

      if (error) throw error;

      setPayments(data || []);
      setTotalPaid(data?.reduce((sum, p) => sum + p.amount, 0) || 0);
    } catch (error) {
      console.error("Error fetching payments:", error);
      toast.error("Gagal memuat riwayat pembayaran");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getMonthName = (month: number) => {
    const months = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];
    return months[month - 1];
  };

  const handlePayment = async (selectedYears: number[]) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not found");

      // Insert payments for each selected year
      const payments = selectedYears.map((year) => ({
        user_id: userId,
        period_month: 1, // Default to January for yearly payments
        period_year: year,
        amount: annualDues,
        payment_date: new Date().toISOString(),
        status: "pending",
        payment_method: "Transfer Bank",
        notes: "Menunggu konfirmasi pembayaran"
      }));

      const { error } = await supabase
        .from("iuran_payments")
        .insert(payments);

      if (error) throw error;

      toast.success(`Permintaan pembayaran untuk ${selectedYears.length} tahun berhasil dibuat`);
      fetchPayments();
    } catch (error) {
      console.error("Error processing payment:", error);
      toast.error("Gagal memproses pembayaran");
      throw error;
    }
  };

  if (loading) {
    return (
      <Card className="bg-background/40 backdrop-blur-xl border-border/50">
        <CardContent className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-full">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Dibayar</p>
                <p className="text-2xl font-bold">{formatCurrency(totalPaid)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-500/10 rounded-full">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Jumlah Transaksi</p>
                <p className="text-2xl font-bold">{payments.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-500/10 rounded-full">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Iuran Tahunan</p>
                <p className="text-2xl font-bold">{formatCurrency(annualDues)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-background/40 backdrop-blur-xl border-border/50">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Riwayat Pembayaran</CardTitle>
          <PaymentModal onSubmit={handlePayment} />
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Belum ada riwayat pembayaran
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Periode</TableHead>
                  <TableHead>Tanggal Bayar</TableHead>
                  <TableHead>Jumlah</TableHead>
                  <TableHead>Metode</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Catatan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">
                      Tahun {payment.period_year}
                    </TableCell>
                    <TableCell>
                      {new Date(payment.payment_date).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </TableCell>
                    <TableCell>{formatCurrency(payment.amount)}</TableCell>
                    <TableCell>{payment.payment_method || "-"}</TableCell>
                    <TableCell>
                      <Badge variant={payment.status === "paid" ? "default" : "secondary"}>
                        {payment.status === "paid" ? "Lunas" : payment.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {payment.notes || "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
