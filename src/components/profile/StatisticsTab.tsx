import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, TrendingDown, Wallet, Users, UserCheck, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface StatisticsTabProps {
  userId: string;
}

interface FinancialStats {
  balance: number;
  totalIncome: number;
  totalExpense: number;
}

interface MemberStats {
  totalMembers: number;
  verifiedMembers: number;
  unverifiedMembers: number;
  membersByAngkatan: { angkatan: number; count: number }[];
}

export function StatisticsTab({
  userId
}: StatisticsTabProps) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<FinancialStats>({
    balance: 0,
    totalIncome: 0,
    totalExpense: 0
  });
  const [memberStats, setMemberStats] = useState<MemberStats>({
    totalMembers: 0,
    verifiedMembers: 0,
    unverifiedMembers: 0,
    membersByAngkatan: []
  });

  useEffect(() => {
    fetchStatistics();
    fetchMemberStatistics();
  }, [userId]);

  const fetchStatistics = async () => {
    try {
      setLoading(true);

      const { data: settingsData, error: settingsError } = await supabase
        .from("finance_settings")
        .select("setting_key, setting_value")
        .in("setting_key", ["financial_summary"]);

      if (settingsError) {
        console.error("Settings error:", settingsError);
      }

      const summarySettings = settingsData?.find(s => s.setting_key === "financial_summary");
      if (summarySettings && summarySettings.setting_value) {
        const summary = summarySettings.setting_value as { totalIncome: number; totalExpense: number; balance: number };
        setStats({
          totalIncome: summary.totalIncome || 0,
          totalExpense: summary.totalExpense || 0,
          balance: summary.balance || 0
        });
      } else {
        const { data: transactions, error } = await supabase
          .from("transactions")
          .select("amount, transaction_type");
        
        if (error) {
          console.error("Transactions error:", error);
          setStats({ balance: 0, totalIncome: 0, totalExpense: 0 });
        } else if (transactions && transactions.length > 0) {
          const totalIncome = transactions
            .filter(t => t.transaction_type === "income")
            .reduce((sum, t) => sum + Number(t.amount), 0);
          const totalExpense = transactions
            .filter(t => t.transaction_type === "expense")
            .reduce((sum, t) => sum + Number(t.amount), 0);
          const balance = totalIncome - totalExpense;
          
          setStats({ balance, totalIncome, totalExpense });
        }
      }
    } catch (error) {
      console.error("Error fetching statistics:", error);
      toast.error("Gagal memuat statistik keuangan");
    } finally {
      setLoading(false);
    }
  };

  const fetchMemberStatistics = async () => {
    try {
      // Fetch all profiles with pagination
      let allProfiles: { angkatan: number | null; is_verified: boolean | null }[] = [];
      let from = 0;
      const batchSize = 1000;
      let hasMore = true;

      while (hasMore) {
        const { data, error } = await supabase
          .from("profiles")
          .select("angkatan, is_verified")
          .range(from, from + batchSize - 1);

        if (error) {
          console.error("Error fetching profiles:", error);
          break;
        }

        if (data && data.length > 0) {
          allProfiles = [...allProfiles, ...data];
          from += batchSize;
          hasMore = data.length === batchSize;
        } else {
          hasMore = false;
        }
      }

      const totalMembers = allProfiles.length;
      const verifiedMembers = allProfiles.filter(p => p.is_verified === true).length;
      const unverifiedMembers = totalMembers - verifiedMembers;

      // Group by angkatan
      const angkatanMap = new Map<number, number>();
      allProfiles.forEach(profile => {
        if (profile.angkatan) {
          angkatanMap.set(profile.angkatan, (angkatanMap.get(profile.angkatan) || 0) + 1);
        }
      });

      const membersByAngkatan = Array.from(angkatanMap.entries())
        .map(([angkatan, count]) => ({ angkatan, count }))
        .sort((a, b) => a.angkatan - b.angkatan);

      setMemberStats({
        totalMembers,
        verifiedMembers,
        unverifiedMembers,
        membersByAngkatan
      });
    } catch (error) {
      console.error("Error fetching member statistics:", error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(amount);
  };

  const CHART_COLORS = [
    "hsl(202, 91%, 41%)",
    "hsl(170, 70%, 45%)",
    "hsl(280, 60%, 55%)",
    "hsl(45, 85%, 50%)",
    "hsl(340, 75%, 55%)",
    "hsl(120, 50%, 45%)",
    "hsl(25, 80%, 55%)",
    "hsl(220, 70%, 55%)",
    "hsl(0, 70%, 55%)",
    "hsl(60, 70%, 45%)",
    "hsl(190, 80%, 45%)",
    "hsl(300, 50%, 50%)",
  ];

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Member Statistics Section */}
      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-primary mb-2">Statistik Member IKASMAK</h2>
          <p className="text-sm text-muted-foreground">Data registrasi alumni terdaftar</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Member</p>
                  <p className="text-2xl font-bold text-primary">
                    {memberStats.totalMembers.toLocaleString("id-ID")}
                  </p>
                </div>
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Users className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500/5 to-green-500/10 border-green-500/20">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Terverifikasi</p>
                  <p className="text-2xl font-bold text-green-600">
                    {memberStats.verifiedMembers.toLocaleString("id-ID")}
                  </p>
                </div>
                <div className="p-3 bg-green-500/10 rounded-lg">
                  <UserCheck className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-500/5 to-amber-500/10 border-amber-500/20">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Belum Terverifikasi</p>
                  <p className="text-2xl font-bold text-amber-600">
                    {memberStats.unverifiedMembers.toLocaleString("id-ID")}
                  </p>
                </div>
                <div className="p-3 bg-amber-500/10 rounded-lg">
                  <UserPlus className="h-6 w-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chart: Members by Angkatan */}
        {memberStats.membersByAngkatan.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Distribusi Member per Angkatan</CardTitle>
            </CardHeader>
            <CardContent className="p-2 sm:p-6">
              <div className="h-[350px] overflow-y-auto overflow-x-hidden">
                <div style={{ height: Math.max(350, memberStats.membersByAngkatan.length * 35), minWidth: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[...memberStats.membersByAngkatan].sort((a, b) => b.count - a.count)}
                      layout="vertical"
                      margin={{ top: 10, right: 40, left: 10, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={true} vertical={false} />
                      <XAxis 
                        type="number"
                        tick={{ fontSize: 11 }}
                        className="fill-muted-foreground"
                      />
                      <YAxis 
                        type="category"
                        dataKey="angkatan"
                        tick={{ fontSize: 11 }}
                        className="fill-muted-foreground"
                        width={45}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--background))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                        formatter={(value: number) => [`${value} member`, 'Jumlah']}
                        labelFormatter={(label) => `Angkatan ${label}`}
                      />
                      <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                        {[...memberStats.membersByAngkatan].sort((a, b) => b.count - a.count).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Financial Statistics Section */}
      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-primary mb-2">Summary Keuangan IKASMAK</h2>
          <p className="text-sm text-muted-foreground">Real Time Data Keuangan IKASAKMASMAK MAKASSAR</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Saldo</p>
                  <p className="text-2xl font-bold text-primary">
                    {formatCurrency(stats.balance)}
                  </p>
                </div>
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Wallet className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500/5 to-green-500/10 border-green-500/20">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Pemasukan</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(stats.totalIncome)}
                  </p>
                </div>
                <div className="p-3 bg-green-500/10 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-500/5 to-red-500/10 border-red-500/20">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Pengeluaran</p>
                  <p className="text-2xl font-bold text-red-600">
                    {formatCurrency(stats.totalExpense)}
                  </p>
                </div>
                <div className="p-3 bg-red-500/10 rounded-lg">
                  <TrendingDown className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}