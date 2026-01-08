import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Plus, Check, X, DollarSign, TrendingUp, TrendingDown, Users, Search, Calendar, Download, CalendarIcon, Filter, Trash2 } from "lucide-react";
import { FinanceSettingsDialog } from "@/components/admin/FinanceSettingsDialog";
import { BulkTransactionDialog } from "@/components/admin/BulkTransactionDialog";
import { CategoryManagementDialog } from "@/components/admin/CategoryManagementDialog";
import { format } from "date-fns";
import { z } from "zod";
import { cn } from "@/lib/utils";

const transactionSchema = z.object({
  category: z.string().min(1, "Kategori harus dipilih"),
  amount: z.string().min(1, "Jumlah harus diisi").regex(/^\d+(\.\d{1,2})?$/, "Format angka tidak valid"),
  description: z.string().optional(),
  transaction_date: z.string().min(1, "Tanggal harus diisi"),
});

interface AlumniPlusRequest {
  id: string;
  user_id: string;
  amount: number;
  payment_proof_url: string | null;
  payment_method: string | null;
  status: string;
  notes: string | null;
  requested_at: string;
  profiles: {
    full_name: string;
    email: string;
  };
}

interface Transaction {
  id: string;
  transaction_type: string;
  category: string;
  amount: number;
  description: string | null;
  transaction_date: string;
  created_at: string;
}

interface PaymentHistory {
  id: string;
  user_id: string;
  amount: number;
  payment_date: string;
  period_month: number;
  period_year: number;
  status: string;
  profiles: {
    full_name: string;
    email: string;
  };
}

export default function FinanceManagement() {
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<AlumniPlusRequest[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [payments, setPayments] = useState<PaymentHistory[]>([]);
  const [categories, setCategories] = useState<{ name: string; type: string }[]>([]);
  const [stats, setStats] = useState({ totalIncome: 0, totalExpense: 0, balance: 0, pendingRequests: 0 });
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterYear, setFilterYear] = useState("");
  const [filterPaymentStatus, setFilterPaymentStatus] = useState("all");
  
  // Transaction filters
  const [filterTransactionType, setFilterTransactionType] = useState("all");
  const [filterTransactionCategory, setFilterTransactionCategory] = useState("all");
  const [filterDateFrom, setFilterDateFrom] = useState<Date | undefined>();
  const [filterDateTo, setFilterDateTo] = useState<Date | undefined>();
  
  // Delete transaction state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(null);
  const [deleteReason, setDeleteReason] = useState("");
  
  // Pagination state
  const [requestsPage, setRequestsPage] = useState(1);
  const [transactionsPage, setTransactionsPage] = useState(1);
  const [paymentsPage, setPaymentsPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchAllData();
  }, []);

  // Calculate stats whenever transactions change and save to finance_settings
  useEffect(() => {
    if (transactions.length === 0) return;
    
    const totalIncome = transactions
      .filter(t => t.transaction_type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    
    const totalExpense = transactions
      .filter(t => t.transaction_type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    
    const balance = totalIncome - totalExpense;

    setStats(prev => ({
      ...prev,
      totalIncome,
      totalExpense,
      balance,
    }));

    // Save financial summary to finance_settings for public access
    saveFinancialSummary(totalIncome, totalExpense, balance);
  }, [transactions]);

  const saveFinancialSummary = async (totalIncome: number, totalExpense: number, balance: number) => {
    try {
      const { data: existing } = await supabase
        .from("finance_settings")
        .select("id")
        .eq("setting_key", "financial_summary")
        .single();

      const summaryValue = { totalIncome, totalExpense, balance, updated_at: new Date().toISOString() };

      if (existing) {
        await supabase
          .from("finance_settings")
          .update({ setting_value: summaryValue })
          .eq("setting_key", "financial_summary");
      } else {
        await supabase
          .from("finance_settings")
          .insert({ setting_key: "financial_summary", setting_value: summaryValue });
      }
    } catch (error) {
      console.error("Error saving financial summary:", error);
    }
  };

  // Reset pagination when filters change
  useEffect(() => {
    setRequestsPage(1);
  }, [searchTerm, filterStatus]);

  useEffect(() => {
    setTransactionsPage(1);
  }, [filterTransactionType, filterTransactionCategory, filterDateFrom, filterDateTo]);

  useEffect(() => {
    setPaymentsPage(1);
  }, [searchTerm, filterYear, filterPaymentStatus]);

  // Filtered transactions
  const filteredTransactions = React.useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesType = filterTransactionType === "all" || transaction.transaction_type === filterTransactionType;
      const matchesCategory = filterTransactionCategory === "all" || transaction.category === filterTransactionCategory;
      
      const transactionDate = new Date(transaction.transaction_date);
      const matchesDateFrom = !filterDateFrom || transactionDate >= filterDateFrom;
      const matchesDateTo = !filterDateTo || transactionDate <= filterDateTo;
      
      return matchesType && matchesCategory && matchesDateFrom && matchesDateTo;
    });
  }, [transactions, filterTransactionType, filterTransactionCategory, filterDateFrom, filterDateTo]);

  // Calculate filtered stats
  const filteredStats = React.useMemo(() => {
    const totalIncome = filteredTransactions
      .filter(t => t.transaction_type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    
    const totalExpense = filteredTransactions
      .filter(t => t.transaction_type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    
    const balance = totalIncome - totalExpense;
    
    return { totalIncome, totalExpense, balance };
  }, [filteredTransactions]);

  // Check if any filters are active
  const hasActiveFilters = filterTransactionType !== "all" || 
                          filterTransactionCategory !== "all" || 
                          filterDateFrom !== undefined || 
                          filterDateTo !== undefined;

  // Use filtered stats if filters are active, otherwise use original stats
  const displayStats = hasActiveFilters ? filteredStats : stats;

  // Filtered data for requests and payments
  const filteredRequests = React.useMemo(() => {
    return requests.filter((req) => {
      const matchesSearch = req.profiles.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           req.profiles.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === "all" || req.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [requests, searchTerm, filterStatus]);

  const filteredPayments = React.useMemo(() => {
    return payments.filter((pay) => {
      const matchesSearch = pay.profiles.full_name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesYear = !filterYear || pay.period_year === parseInt(filterYear);
      const matchesStatus = filterPaymentStatus === "all" || pay.status === filterPaymentStatus;
      return matchesSearch && matchesYear && matchesStatus;
    });
  }, [payments, searchTerm, filterYear, filterPaymentStatus]);

  // Paginated data
  const paginatedRequests = React.useMemo(() => {
    const startIndex = (requestsPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredRequests.slice(startIndex, endIndex);
  }, [filteredRequests, requestsPage]);

  const paginatedTransactions = React.useMemo(() => {
    const startIndex = (transactionsPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredTransactions.slice(startIndex, endIndex);
  }, [filteredTransactions, transactionsPage]);

  const paginatedPayments = React.useMemo(() => {
    const startIndex = (paymentsPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredPayments.slice(startIndex, endIndex);
  }, [filteredPayments, paymentsPage]);

  // Total pages
  const totalRequestsPages = Math.ceil(filteredRequests.length / itemsPerPage);
  const totalTransactionsPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const totalPaymentsPages = Math.ceil(filteredPayments.length / itemsPerPage);

  const fetchAllData = async () => {
    setLoading(true);
    await Promise.all([
      fetchRequests(),
      fetchTransactions(),
      fetchPayments(),
      fetchCategories(),
      fetchPendingRequestsCount(),
    ]);
    setLoading(false);
  };

  const fetchPendingRequestsCount = async () => {
    const { data: pendingData } = await supabase
      .from("alumni_plus_requests")
      .select("id", { count: "exact" })
      .eq("status", "pending");

    setStats(prev => ({
      ...prev,
      pendingRequests: pendingData?.length || 0,
    }));
  };

  const fetchRequests = async () => {
    const { data, error } = await supabase
      .from("alumni_plus_requests")
      .select("*, profiles!inner(full_name, email)")
      .order("requested_at", { ascending: false });

    if (error) {
      toast.error("Gagal memuat permintaan upgrade");
      return;
    }
    setRequests(data as any || []);
  };

  const fetchTransactions = async () => {
    let allData: any[] = [];
    let from = 0;
    const batchSize = 1000;
    let hasMore = true;

    while (hasMore) {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .order("transaction_date", { ascending: false })
        .range(from, from + batchSize - 1);

      if (error) {
        toast.error("Gagal memuat transaksi");
        return;
      }

      if (data && data.length > 0) {
        allData = [...allData, ...data];
        from += batchSize;
        hasMore = data.length === batchSize;
      } else {
        hasMore = false;
      }
    }

    setTransactions(allData);
  };

  const fetchPayments = async () => {
    let allData: any[] = [];
    let from = 0;
    const batchSize = 1000;
    let hasMore = true;

    while (hasMore) {
      const { data: paymentsData, error: paymentsError } = await supabase
        .from("iuran_payments")
        .select("*")
        .order("payment_date", { ascending: false })
        .range(from, from + batchSize - 1);

      if (paymentsError) {
        toast.error("Gagal memuat riwayat iuran");
        return;
      }

      if (paymentsData && paymentsData.length > 0) {
        allData = [...allData, ...paymentsData];
        from += batchSize;
        hasMore = paymentsData.length === batchSize;
      } else {
        hasMore = false;
      }
    }

    if (allData.length === 0) {
      setPayments([]);
      return;
    }

    // Fetch profile data for each payment
    const userIds = [...new Set(allData.map(p => p.user_id))];
    const { data: profilesData, error: profilesError } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .in("id", userIds);

    if (profilesError) {
      toast.error("Gagal memuat data profil");
      return;
    }

    // Combine payment data with profile data
    const paymentsWithProfiles = allData.map(payment => ({
      ...payment,
      profiles: profilesData?.find(p => p.id === payment.user_id) || {
        full_name: "Unknown",
        email: "Unknown"
      }
    }));

    setPayments(paymentsWithProfiles as any);
  };

  const fetchCategories = async () => {
    const { data, error } = await supabase
      .from("transaction_categories")
      .select("*")
      .order("name");

    if (error) {
      toast.error("Gagal memuat kategori");
      return;
    }
    setCategories(data || []);
  };

  const handleApproveRequest = async (requestId: string, userId: string, amount: number) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const request = requests.find(r => r.id === requestId);
      if (!request) throw new Error("Request not found");

      // Check if already approved to prevent duplicate transactions
      if (request.status === "approved") {
        toast.error("Permintaan sudah disetujui sebelumnya");
        return;
      }

      // Update request status
      const { error: updateError } = await supabase
        .from("alumni_plus_requests")
        .update({
          status: "approved",
          processed_at: new Date().toISOString(),
          processed_by: user.id,
        })
        .eq("id", requestId)
        .eq("status", "pending"); // Only update if still pending

      if (updateError) throw updateError;

      // Assign alumni_plus role
      const { error: roleError } = await supabase
        .from("user_roles")
        .insert({ user_id: userId, role: "alumni_plus" });

      if (roleError && roleError.code !== "23505") throw roleError; // Ignore duplicate error

      // Create income transaction
      const { error: transactionError } = await supabase
        .from("transactions")
        .insert({
          transaction_type: "income",
          category: "Upgrade Alumni+",
          amount: amount,
          description: `Upgrade Alumni+ - ${request.profiles.full_name}`,
          transaction_date: new Date().toISOString(),
          created_by: user.id,
        });

      if (transactionError) throw transactionError;

      toast.success("Permintaan disetujui, role Alumni+ diberikan, dan transaksi pemasukan tercatat");
      fetchAllData();
    } catch (error: any) {
      console.error("Error approving request:", error);
      toast.error("Gagal menyetujui permintaan: " + error.message);
    }
  };

  const handleRejectRequest = async (requestId: string, notes: string) => {
    try {
      const { error } = await supabase
        .from("alumni_plus_requests")
        .update({
          status: "rejected",
          processed_at: new Date().toISOString(),
          processed_by: (await supabase.auth.getUser()).data.user?.id,
          notes,
        })
        .eq("id", requestId);

      if (error) throw error;

      toast.success("Permintaan ditolak");
      fetchRequests();
    } catch (error: any) {
      toast.error("Gagal menolak permintaan: " + error.message);
    }
  };

  const handleDeleteRequest = async (requestId: string) => {
    try {
      const request = requests.find(r => r.id === requestId);
      if (!request) throw new Error("Request not found");

      // If request was approved, remove the alumni_plus role first
      if (request.status === "approved") {
        const { error: roleError } = await supabase
          .from("user_roles")
          .delete()
          .eq("user_id", request.user_id)
          .eq("role", "alumni_plus");

        if (roleError) throw roleError;
      }

      // Delete the request
      const { error } = await supabase
        .from("alumni_plus_requests")
        .delete()
        .eq("id", requestId);

      if (error) throw error;

      toast.success("Permintaan berhasil dihapus" + (request.status === "approved" ? " dan status Alumni+ dicabut" : ""));
      fetchRequests();
    } catch (error: any) {
      toast.error("Gagal menghapus permintaan: " + error.message);
    }
  };

  const handleConfirmPayment = async (paymentId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const payment = payments.find(p => p.id === paymentId);
      if (!payment) throw new Error("Payment not found");

      // Update payment status to paid
      const { error: updateError } = await supabase
        .from("iuran_payments")
        .update({
          status: "paid",
          notes: "Pembayaran dikonfirmasi oleh admin",
          updated_at: new Date().toISOString(),
        })
        .eq("id", paymentId);

      if (updateError) throw updateError;

      // Create income transaction
      const { error: transactionError } = await supabase
        .from("transactions")
        .insert({
          transaction_type: "income",
          category: "Iuran Alumni",
          amount: payment.amount,
          description: `Iuran tahun ${payment.period_year} - ${payment.profiles.full_name}`,
          transaction_date: new Date().toISOString(),
          created_by: user.id,
        });

      if (transactionError) throw transactionError;

      toast.success("Pembayaran dikonfirmasi dan transaksi pemasukan tercatat");
      fetchAllData();
    } catch (error: any) {
      console.error("Error confirming payment:", error);
      toast.error("Gagal mengkonfirmasi pembayaran: " + error.message);
    }
  };

  const handleAddTransaction = async (formData: any) => {
    try {
      const validated = transactionSchema.parse(formData);
      
      const { error } = await supabase.from("transactions").insert({
        transaction_type: formData.transaction_type,
        category: validated.category,
        amount: parseFloat(validated.amount),
        description: validated.description,
        transaction_date: validated.transaction_date,
        created_by: (await supabase.auth.getUser()).data.user?.id,
      });

      if (error) throw error;

      toast.success("Transaksi berhasil ditambahkan");
      fetchTransactions();
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        toast.error("Gagal menambahkan transaksi");
      }
    }
  };

  const exportTransactionsToExcel = async () => {
    const dataToExport = filteredTransactions;
    
    if (dataToExport.length === 0) {
      toast.error("Tidak ada transaksi untuk diekspor");
      return;
    }

    // Dynamically import xlsx
    const XLSX = await import("xlsx");

    const data = dataToExport.map(t => ({
      transaction_type: t.transaction_type,
      category: t.category,
      amount: t.amount,
      transaction_date: format(new Date(t.transaction_date), "yyyy-MM-dd"),
      description: t.description || ""
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Transaksi");
    XLSX.writeFile(wb, `transaksi_${format(new Date(), "yyyy-MM-dd")}.xlsx`);
    toast.success("Data transaksi berhasil diekspor");
  };

  const handleDeleteTransaction = async () => {
    if (!transactionToDelete || !deleteReason.trim()) {
      toast.error("Alasan penghapusan harus diisi");
      return;
    }

    try {
      // First verify the transaction exists
      const { data: existingTransaction, error: checkError } = await supabase
        .from("transactions")
        .select("id")
        .eq("id", transactionToDelete)
        .single();

      if (checkError || !existingTransaction) {
        toast.error("Transaksi tidak ditemukan");
        setDeleteDialogOpen(false);
        setTransactionToDelete(null);
        setDeleteReason("");
        return;
      }

      // Perform the deletion with count verification
      const { error, count } = await supabase
        .from("transactions")
        .delete({ count: 'exact' })
        .eq("id", transactionToDelete);

      if (error) {
        console.error("Delete error:", error);
        throw error;
      }

      if (count === 0) {
        toast.error("Transaksi tidak dapat dihapus. Periksa izin Anda.");
        return;
      }

      toast.success(`Transaksi berhasil dihapus. Alasan: ${deleteReason}`);
      
      // Close dialog and reset state
      setDeleteDialogOpen(false);
      setTransactionToDelete(null);
      setDeleteReason("");
      
      // Force refetch all data
      await fetchAllData();
      
    } catch (error: any) {
      console.error("Error deleting transaction:", error);
      toast.error("Gagal menghapus transaksi: " + (error.message || "Unknown error"));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Finance Management</h1>
          <p className="text-muted-foreground">Kelola keuangan organisasi IKASMAK</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BulkTransactionDialog onSuccess={fetchAllData} />
          <CategoryManagementDialog onSuccess={fetchAllData} />
          <FinanceSettingsDialog onSettingsUpdated={fetchAllData} />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Saldo</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${displayStats.balance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
              Rp {displayStats.balance.toLocaleString("id-ID")}
            </div>
            {hasActiveFilters && <p className="text-xs text-muted-foreground mt-1">Terfilter</p>}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Pemasukan</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              Rp {displayStats.totalIncome.toLocaleString("id-ID")}
            </div>
            {hasActiveFilters && <p className="text-xs text-muted-foreground mt-1">Terfilter</p>}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-500/10 to-red-600/5 border-red-500/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Pengeluaran</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              Rp {displayStats.totalExpense.toLocaleString("id-ID")}
            </div>
            {hasActiveFilters && <p className="text-xs text-muted-foreground mt-1">Terfilter</p>}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Permintaan Pending</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {stats.pendingRequests}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="requests" className="w-full space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="requests">Alumni+ Requests</TabsTrigger>
          <TabsTrigger value="transactions">Transaksi</TabsTrigger>
          <TabsTrigger value="dues">Iuran Tahunan</TabsTrigger>
        </TabsList>

        {/* Alumni+ Requests Tab */}
        <TabsContent value="requests">
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <CardTitle>Permintaan Upgrade Alumni+</CardTitle>
                  <CardDescription>Kelola permintaan upgrade ke Alumni+</CardDescription>
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1 md:w-64">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Cari nama atau email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Alumni</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Jumlah</TableHead>
                      <TableHead>Metode</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRequests.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground">
                          Tidak ada permintaan
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedRequests.map((request) => (
                        <TableRow key={request.id}>
                          <TableCell className="font-medium">{request.profiles.full_name}</TableCell>
                          <TableCell>{request.profiles.email}</TableCell>
                          <TableCell>Rp {request.amount.toLocaleString("id-ID")}</TableCell>
                          <TableCell>{request.payment_method || "-"}</TableCell>
                          <TableCell>{format(new Date(request.requested_at), "dd MMM yyyy")}</TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                request.status === "approved"
                                  ? "default"
                                  : request.status === "rejected"
                                  ? "destructive"
                                  : "secondary"
                              }
                            >
                              {request.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              {request.status === "pending" && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="default"
                                    onClick={() => handleApproveRequest(request.id, request.user_id, request.amount)}
                                  >
                                    <Check className="h-4 w-4 mr-1" />
                                    Setujui
                                  </Button>
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button size="sm" variant="destructive">
                                        <X className="h-4 w-4 mr-1" />
                                        Tolak
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                      <DialogHeader>
                                        <DialogTitle>Tolak Permintaan</DialogTitle>
                                      </DialogHeader>
                                      <div className="space-y-4">
                                        <div>
                                          <Label>Alasan Penolakan</Label>
                                          <Textarea id={`notes-${request.id}`} placeholder="Masukkan alasan..." />
                                        </div>
                                        <Button
                                          onClick={() => {
                                            const notes = (document.getElementById(`notes-${request.id}`) as HTMLTextAreaElement)?.value;
                                            handleRejectRequest(request.id, notes);
                                          }}
                                          variant="destructive"
                                          className="w-full"
                                        >
                                          Konfirmasi Tolak
                                        </Button>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                </>
                              )}
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button size="sm" variant="outline" className="text-destructive hover:text-destructive">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Hapus Permintaan</DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <p className="text-sm text-muted-foreground">
                                      Apakah Anda yakin ingin menghapus permintaan Alumni+ dari <strong>{request.profiles.full_name}</strong>?
                                    </p>
                                    <div className="flex gap-2 justify-end">
                                      <Button
                                        onClick={() => handleDeleteRequest(request.id)}
                                        variant="destructive"
                                      >
                                        Hapus
                                      </Button>
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              
              {/* Pagination for Requests */}
              {totalRequestsPages > 1 && (
                <div className="flex items-center justify-between px-2 py-4">
                  <div className="text-sm text-muted-foreground">
                    Menampilkan {((requestsPage - 1) * itemsPerPage) + 1} - {Math.min(requestsPage * itemsPerPage, filteredRequests.length)} dari {filteredRequests.length} data
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRequestsPage(requestsPage - 1)}
                      disabled={requestsPage === 1}
                    >
                      Sebelumnya
                    </Button>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, totalRequestsPages) }, (_, i) => {
                        let pageNumber;
                        if (totalRequestsPages <= 5) {
                          pageNumber = i + 1;
                        } else if (requestsPage <= 3) {
                          pageNumber = i + 1;
                        } else if (requestsPage >= totalRequestsPages - 2) {
                          pageNumber = totalRequestsPages - 4 + i;
                        } else {
                          pageNumber = requestsPage - 2 + i;
                        }
                        return (
                          <Button
                            key={pageNumber}
                            variant={requestsPage === pageNumber ? "default" : "outline"}
                            size="sm"
                            onClick={() => setRequestsPage(pageNumber)}
                            className="w-9"
                          >
                            {pageNumber}
                          </Button>
                        );
                      })}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRequestsPage(requestsPage + 1)}
                      disabled={requestsPage === totalRequestsPages}
                    >
                      Berikutnya
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Transactions Tab */}
        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <CardTitle>Transaksi Keuangan</CardTitle>
                  <CardDescription>Kelola pemasukan dan pengeluaran organisasi</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={exportTransactionsToExcel}>
                    <Download className="h-4 w-4 mr-2" />
                    Export Excel
                  </Button>
                  <TransactionDialog categories={categories} onAdd={handleAddTransaction} />
                </div>
              </div>
              
              {/* Filters */}
              <div className="flex flex-col md:flex-row gap-2 mt-4 pt-4 border-t">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Filter className="h-4 w-4" />
                  <span className="font-medium">Filter:</span>
                </div>
                
                <Select value={filterTransactionType} onValueChange={setFilterTransactionType}>
                  <SelectTrigger className="w-full md:w-[140px]">
                    <SelectValue placeholder="Semua Tipe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Tipe</SelectItem>
                    <SelectItem value="income">Pemasukan</SelectItem>
                    <SelectItem value="expense">Pengeluaran</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterTransactionCategory} onValueChange={setFilterTransactionCategory}>
                  <SelectTrigger className="w-full md:w-[160px]">
                    <SelectValue placeholder="Semua Kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Kategori</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.name} value={cat.name}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full md:w-[200px] justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filterDateFrom ? format(filterDateFrom, "dd MMM yyyy") : "Dari Tanggal"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={filterDateFrom}
                      onSelect={setFilterDateFrom}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full md:w-[200px] justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filterDateTo ? format(filterDateTo, "dd MMM yyyy") : "Sampai Tanggal"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={filterDateTo}
                      onSelect={setFilterDateTo}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>

                {hasActiveFilters && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => {
                      setFilterTransactionType("all");
                      setFilterTransactionCategory("all");
                      setFilterDateFrom(undefined);
                      setFilterDateTo(undefined);
                    }}
                    className="w-full md:w-auto"
                  >
                    Reset Filter
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="w-full">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[110px]">Tanggal</TableHead>
                      <TableHead className="w-[120px]">Tipe</TableHead>
                      <TableHead className="w-[140px]">Kategori</TableHead>
                      <TableHead>Deskripsi</TableHead>
                      <TableHead className="text-right w-[140px]">Jumlah</TableHead>
                      <TableHead className="text-right w-[140px]">Saldo</TableHead>
                      <TableHead className="w-[80px]">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground">
                          {hasActiveFilters ? "Tidak ada transaksi yang sesuai filter" : "Belum ada transaksi"}
                        </TableCell>
                      </TableRow>
                    ) : (
                      (() => {
                        // Calculate balances in chronological order (oldest first)
                        const transactionsWithBalance = [...paginatedTransactions].reverse().map((transaction, index, array) => {
                          let balance = 0;
                          // Calculate cumulative balance up to this transaction
                          for (let i = 0; i <= index; i++) {
                            if (array[i].transaction_type === "income") {
                              balance += Number(array[i].amount);
                            } else {
                              balance -= Number(array[i].amount);
                            }
                          }
                          return { ...transaction, balance };
                        }).reverse(); // Reverse back to newest first for display

                        return transactionsWithBalance.map((transaction) => (
                          <TableRow key={transaction.id}>
                            <TableCell className="whitespace-nowrap">{format(new Date(transaction.transaction_date), "dd MMM yyyy")}</TableCell>
                            <TableCell>
                              <Badge variant={transaction.transaction_type === "income" ? "default" : "destructive"}>
                                {transaction.transaction_type === "income" ? "Pemasukan" : "Pengeluaran"}
                              </Badge>
                            </TableCell>
                            <TableCell>{transaction.category}</TableCell>
                            <TableCell className="max-w-[200px] truncate">{transaction.description || "-"}</TableCell>
                            <TableCell className={`text-right font-semibold whitespace-nowrap ${transaction.transaction_type === "income" ? "text-green-600" : "text-red-600"}`}>
                              {transaction.transaction_type === "income" ? "+" : "-"}Rp {Number(transaction.amount).toLocaleString("id-ID")}
                            </TableCell>
                            <TableCell className={`text-right font-bold whitespace-nowrap ${transaction.balance >= 0 ? "text-blue-600" : "text-red-600"}`}>
                              Rp {transaction.balance.toLocaleString("id-ID")}
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setTransactionToDelete(transaction.id);
                                  setDeleteDialogOpen(true);
                                }}
                                className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ));
                      })()
                    )}
                  </TableBody>
                </Table>
              </div>
              
              {/* Pagination for Transactions */}
              {totalTransactionsPages > 1 && (
                <div className="flex items-center justify-between px-2 py-4">
                  <div className="text-sm text-muted-foreground">
                    Menampilkan {((transactionsPage - 1) * itemsPerPage) + 1} - {Math.min(transactionsPage * itemsPerPage, filteredTransactions.length)} dari {filteredTransactions.length} data
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setTransactionsPage(transactionsPage - 1)}
                      disabled={transactionsPage === 1}
                    >
                      Sebelumnya
                    </Button>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, totalTransactionsPages) }, (_, i) => {
                        let pageNumber;
                        if (totalTransactionsPages <= 5) {
                          pageNumber = i + 1;
                        } else if (transactionsPage <= 3) {
                          pageNumber = i + 1;
                        } else if (transactionsPage >= totalTransactionsPages - 2) {
                          pageNumber = totalTransactionsPages - 4 + i;
                        } else {
                          pageNumber = transactionsPage - 2 + i;
                        }
                        return (
                          <Button
                            key={pageNumber}
                            variant={transactionsPage === pageNumber ? "default" : "outline"}
                            size="sm"
                            onClick={() => setTransactionsPage(pageNumber)}
                            className="w-9"
                          >
                            {pageNumber}
                          </Button>
                        );
                      })}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setTransactionsPage(transactionsPage + 1)}
                      disabled={transactionsPage === totalTransactionsPages}
                    >
                      Berikutnya
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Delete Transaction Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Konfirmasi Hapus Transaksi</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Alasan Penghapusan *</Label>
                <Textarea
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  placeholder="Masukkan alasan mengapa transaksi ini dihapus..."
                  className="mt-2"
                  rows={4}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setDeleteDialogOpen(false);
                    setTransactionToDelete(null);
                    setDeleteReason("");
                  }}
                >
                  Batal
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDeleteTransaction}
                  disabled={!deleteReason.trim()}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Hapus Transaksi
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Dues Tab */}
        <TabsContent value="dues">
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <CardTitle>Iuran Tahunan Alumni</CardTitle>
                  <CardDescription>Riwayat pembayaran iuran tahunan</CardDescription>
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1 md:w-48">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Cari nama..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                  <Input
                    type="number"
                    placeholder="Tahun"
                    value={filterYear}
                    onChange={(e) => setFilterYear(e.target.value)}
                    className="w-24"
                  />
                  <Select value={filterPaymentStatus} onValueChange={setFilterPaymentStatus}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="paid">Lunas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Alumni</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Periode</TableHead>
                      <TableHead>Tanggal Bayar</TableHead>
                      <TableHead>Jumlah</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPayments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground">
                          Tidak ada data pembayaran
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedPayments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell className="font-medium">{payment.profiles.full_name}</TableCell>
                          <TableCell>{payment.profiles.email}</TableCell>
                          <TableCell>
                            Tahun {payment.period_year}
                          </TableCell>
                          <TableCell>{format(new Date(payment.payment_date), "dd MMM yyyy")}</TableCell>
                          <TableCell className="font-semibold">Rp {payment.amount.toLocaleString("id-ID")}</TableCell>
                          <TableCell>
                            <Badge variant={payment.status === "paid" ? "default" : "secondary"}>
                              {payment.status === "paid" ? "Lunas" : "Pending"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {payment.status === "pending" && (
                              <Button
                                size="sm"
                                onClick={() => handleConfirmPayment(payment.id)}
                              >
                                <Check className="h-4 w-4 mr-1" />
                                Konfirmasi
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              
              {/* Pagination for Payments */}
              {totalPaymentsPages > 1 && (
                <div className="flex items-center justify-between px-2 py-4">
                  <div className="text-sm text-muted-foreground">
                    Menampilkan {((paymentsPage - 1) * itemsPerPage) + 1} - {Math.min(paymentsPage * itemsPerPage, filteredPayments.length)} dari {filteredPayments.length} data
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPaymentsPage(paymentsPage - 1)}
                      disabled={paymentsPage === 1}
                    >
                      Sebelumnya
                    </Button>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, totalPaymentsPages) }, (_, i) => {
                        let pageNumber;
                        if (totalPaymentsPages <= 5) {
                          pageNumber = i + 1;
                        } else if (paymentsPage <= 3) {
                          pageNumber = i + 1;
                        } else if (paymentsPage >= totalPaymentsPages - 2) {
                          pageNumber = totalPaymentsPages - 4 + i;
                        } else {
                          pageNumber = paymentsPage - 2 + i;
                        }
                        return (
                          <Button
                            key={pageNumber}
                            variant={paymentsPage === pageNumber ? "default" : "outline"}
                            size="sm"
                            onClick={() => setPaymentsPage(pageNumber)}
                            className="w-9"
                          >
                            {pageNumber}
                          </Button>
                        );
                      })}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPaymentsPage(paymentsPage + 1)}
                      disabled={paymentsPage === totalPaymentsPages}
                    >
                      Berikutnya
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Transaction Dialog Component
function TransactionDialog({ categories, onAdd }: { categories: any[]; onAdd: (data: any) => void }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    transaction_type: "income",
    category: "",
    amount: "",
    description: "",
    transaction_date: format(new Date(), "yyyy-MM-dd"),
  });

  const handleSubmit = () => {
    onAdd(formData);
    setOpen(false);
    setFormData({
      transaction_type: "income",
      category: "",
      amount: "",
      description: "",
      transaction_date: format(new Date(), "yyyy-MM-dd"),
    });
  };

  const filteredCategories = categories.filter((cat) => cat.type === formData.transaction_type);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Tambah Transaksi
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Transaksi Baru</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Tipe Transaksi</Label>
            <Select value={formData.transaction_type} onValueChange={(value) => setFormData({ ...formData, transaction_type: value, category: "" })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Pemasukan</SelectItem>
                <SelectItem value="expense">Pengeluaran</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Kategori</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                {filteredCategories.map((cat) => (
                  <SelectItem key={cat.name} value={cat.name}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Jumlah (Rp)</Label>
            <Input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="0"
            />
          </div>

          <div>
            <Label>Tanggal</Label>
            <Input
              type="date"
              value={formData.transaction_date}
              onChange={(e) => setFormData({ ...formData, transaction_date: e.target.value })}
            />
          </div>

          <div>
            <Label>Deskripsi (Opsional)</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Keterangan transaksi..."
              rows={3}
            />
          </div>

          <Button onClick={handleSubmit} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Simpan Transaksi
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
