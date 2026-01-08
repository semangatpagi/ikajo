import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle, XCircle, Eye, Loader2, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

type VerificationStatus = 'pending' | 'verified' | 'rejected';

interface AlumniProfile {
  id: string;
  full_name: string;
  email: string;
  graduation_year: number | null;
  angkatan: number | null;
  tahun_masuk: number | null;
  tahun_keluar: number | null;
  phone: string | null;
  alamat: string | null;
  domisili: string | null;
  provinsi: string | null;
  kota: string | null;
  negara: string | null;
  is_verified: boolean;
  verification_status: VerificationStatus | null;
  created_at: string;
}

export default function UserManagement() {
  const [pendingAlumni, setPendingAlumni] = useState<AlumniProfile[]>([]);
  const [rejectedAlumni, setRejectedAlumni] = useState<AlumniProfile[]>([]);
  const [allAlumni, setAllAlumni] = useState<AlumniProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState<string | null>(null);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [adminAngkatanList, setAdminAngkatanList] = useState<number[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuthAndFetch();
  }, []);

  const checkAuthAndFetch = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/login");
      return;
    }

    // Fetch user roles
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);
    
    const roleList = roles?.map(r => r.role) || [];
    setUserRoles(roleList);

    // If user is admin_angkatan, fetch their assigned angkatan
    if (roleList.includes("admin_angkatan")) {
      const { data: assignments } = await supabase
        .from("admin_angkatan_assignments")
        .select("angkatan")
        .eq("user_id", user.id);
      
      setAdminAngkatanList(assignments?.map(a => a.angkatan) || []);
    }

    await fetchAlumni(roleList, roles?.some(r => r.role === "admin_angkatan") ? 
      (await supabase.from("admin_angkatan_assignments").select("angkatan").eq("user_id", user.id)).data?.map(a => a.angkatan) || [] 
      : []);
  };

  const fetchAlumni = async (roles: string[], angkatanList: number[]) => {
    try {
      setLoading(true);
      
      const canViewAll = roles.includes("superadmin") || roles.includes("admin_membership");
      const isAdminAngkatan = roles.includes("admin_angkatan");

      // Fetch pending verifications
      let pendingQuery = supabase
        .from("profiles")
        .select("*")
        .eq("verification_status", "pending")
        .order("created_at", { ascending: false });

      if (!canViewAll && isAdminAngkatan && angkatanList.length > 0) {
        pendingQuery = pendingQuery.in("angkatan", angkatanList);
      }

      const { data: pending, error: pendingError } = await pendingQuery;
      if (pendingError) throw pendingError;
      setPendingAlumni(pending || []);

      // Fetch rejected users
      let rejectedQuery = supabase
        .from("profiles")
        .select("*")
        .eq("verification_status", "rejected")
        .order("created_at", { ascending: false });

      if (!canViewAll && isAdminAngkatan && angkatanList.length > 0) {
        rejectedQuery = rejectedQuery.in("angkatan", angkatanList);
      }

      const { data: rejected, error: rejectedError } = await rejectedQuery;
      if (rejectedError) throw rejectedError;
      setRejectedAlumni(rejected || []);

      // Fetch all alumni - only verified
      let allQuery = supabase
        .from("profiles")
        .select("*")
        .eq("verification_status", "verified")
        .order("created_at", { ascending: false });

      if (!canViewAll && isAdminAngkatan && angkatanList.length > 0) {
        allQuery = allQuery.in("angkatan", angkatanList);
      }

      const { data: all, error: allError } = await allQuery;
      if (allError) throw allError;
      setAllAlumni(all || []);
    } catch (error) {
      console.error("Error fetching alumni:", error);
      toast.error("Gagal memuat data alumni");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (userId: string, status: VerificationStatus) => {
    try {
      setVerifying(userId);
      
      const isVerified = status === 'verified';
      
      const { error } = await supabase
        .from("profiles")
        .update({ 
          is_verified: isVerified,
          verification_status: status 
        })
        .eq("id", userId);

      if (error) throw error;

      const messages: Record<VerificationStatus, string> = {
        verified: "Alumni berhasil diverifikasi",
        rejected: "Alumni ditolak verifikasinya",
        pending: "Status dikembalikan ke pending"
      };

      toast.success(messages[status]);
      await checkAuthAndFetch();
    } catch (error) {
      console.error("Error updating verification:", error);
      toast.error("Gagal memperbarui status verifikasi");
    } finally {
      setVerifying(null);
    }
  };

  const handleDeleteUser = async (userId: string, fullName: string) => {
    try {
      // Delete from profiles (this will cascade to other related tables)
      const { error } = await supabase
        .from("profiles")
        .delete()
        .eq("id", userId);

      if (error) throw error;

      toast.success(`User ${fullName} berhasil dihapus`);
      await checkAuthAndFetch();
    } catch (error: any) {
      console.error("Error deleting user:", error);
      toast.error(error.message || "Gagal menghapus user");
    }
  };

  const getStatusBadge = (status: VerificationStatus | null) => {
    switch (status) {
      case 'verified':
        return <Badge variant="default">Verified</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Ditolak</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const isAdminAngkatan = userRoles.includes("admin_angkatan") && !userRoles.includes("superadmin") && !userRoles.includes("admin_membership");

  const renderAlumniCard = (alumni: AlumniProfile, showActions: 'pending' | 'rejected' | 'all') => (
    <div key={alumni.id} className="border rounded-lg p-3 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="font-medium text-sm truncate">{alumni.full_name}</div>
          <div className="text-xs text-muted-foreground truncate">{alumni.email}</div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {showActions === 'all' && getStatusBadge(alumni.verification_status)}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => navigate(`/admin/alumni/${alumni.id}`)}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Hapus User</AlertDialogTitle>
                <AlertDialogDescription>
                  Apakah Anda yakin ingin menghapus user <strong>{alumni.full_name}</strong>? Tindakan ini tidak dapat dibatalkan.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction onClick={() => handleDeleteUser(alumni.id, alumni.full_name)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Hapus
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      <Separator />
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-muted-foreground">Angkatan:</span>
          <div className="font-medium">{alumni.angkatan || "-"}</div>
        </div>
        <div>
          <span className="text-muted-foreground">Tahun Lulus:</span>
          <div className="font-medium">{alumni.tahun_keluar || "-"}</div>
        </div>
        <div className="col-span-2">
          <span className="text-muted-foreground">Lokasi:</span>
          <div className="font-medium truncate">
            {alumni.domisili === "Indonesia" 
              ? `${alumni.kota || "-"}, ${alumni.provinsi || "-"}` 
              : alumni.negara || "-"}
          </div>
        </div>
      </div>
      {showActions === 'pending' && (
        <div className="flex gap-2 justify-end pt-1">
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3"
            onClick={() => handleVerify(alumni.id, 'verified')}
            disabled={verifying === alumni.id}
          >
            {verifying === alumni.id ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle className="h-4 w-4 text-green-500" />
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3"
            onClick={() => handleVerify(alumni.id, 'rejected')}
            disabled={verifying === alumni.id}
          >
            <XCircle className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      )}
      {showActions === 'rejected' && (
        <div className="flex gap-2 justify-end pt-1">
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3"
            onClick={() => handleVerify(alumni.id, 'pending')}
            disabled={verifying === alumni.id}
            title="Kembalikan ke Pending"
          >
            {verifying === alumni.id ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RotateCcw className="h-4 w-4 text-blue-500" />
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3"
            onClick={() => handleVerify(alumni.id, 'verified')}
            disabled={verifying === alumni.id}
            title="Verifikasi"
          >
            <CheckCircle className="h-4 w-4 text-green-500" />
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-4 md:space-y-6 w-full max-w-full overflow-x-hidden">
      <div>
        <h1 className="text-xl sm:text-2xl md:text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          User Management
        </h1>
        <p className="text-muted-foreground mt-1 md:mt-2 text-xs sm:text-sm md:text-base">
          {isAdminAngkatan 
            ? `Kelola dan verifikasi alumni angkatan: ${adminAngkatanList.join(", ")}`
            : "Kelola profil dan verifikasi alumni"
          }
        </p>
      </div>

      <div className="grid gap-4 md:gap-6">
        {/* Pending Verification Section */}
        <Card className="bg-background/40 backdrop-blur-xl border-border/50">
          <CardHeader className="p-3 sm:p-4 md:p-6">
            <CardTitle className="flex items-center justify-between text-base sm:text-lg">
              <span>Pending Verifikasi</span>
              <Badge variant="secondary">{pendingAlumni.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
            {pendingAlumni.length === 0 ? (
              <p className="text-muted-foreground text-center py-6 text-sm">
                Tidak ada verifikasi pending
              </p>
            ) : (
              <>
                {/* Mobile & Tablet Card View */}
                <div className="lg:hidden space-y-3">
                  {pendingAlumni.map((alumni) => renderAlumniCard(alumni, 'pending'))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden lg:block overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nama</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Angkatan</TableHead>
                        <TableHead>Tahun Lulus</TableHead>
                        <TableHead>Lokasi</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingAlumni.map((alumni) => (
                        <TableRow key={alumni.id}>
                          <TableCell className="font-medium">{alumni.full_name}</TableCell>
                          <TableCell>{alumni.email}</TableCell>
                          <TableCell>
                            {alumni.angkatan ? `Angkatan ${alumni.angkatan}` : "-"}
                          </TableCell>
                          <TableCell>{alumni.tahun_keluar || "-"}</TableCell>
                          <TableCell>
                            {alumni.domisili === "Indonesia" 
                              ? `${alumni.kota}, ${alumni.provinsi}` 
                              : alumni.negara || "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-2 justify-end">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => navigate(`/admin/alumni/${alumni.id}`)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleVerify(alumni.id, 'verified')}
                                disabled={verifying === alumni.id}
                                title="Verifikasi"
                              >
                                {verifying === alumni.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <CheckCircle className="h-4 w-4 text-green-500" />
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleVerify(alumni.id, 'rejected')}
                                disabled={verifying === alumni.id}
                                title="Tolak"
                              >
                                <XCircle className="h-4 w-4 text-red-500" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" title="Hapus">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Hapus User</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Apakah Anda yakin ingin menghapus user <strong>{alumni.full_name}</strong>? Tindakan ini tidak dapat dibatalkan.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Batal</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteUser(alumni.id, alumni.full_name)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                      Hapus
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Rejected Section */}
        <Card className="bg-background/40 backdrop-blur-xl border-border/50">
          <CardHeader className="p-3 sm:p-4 md:p-6">
            <CardTitle className="flex items-center justify-between text-base sm:text-lg">
              <span>Ditolak</span>
              <Badge variant="destructive">{rejectedAlumni.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
            {rejectedAlumni.length === 0 ? (
              <p className="text-muted-foreground text-center py-6 text-sm">
                Tidak ada user yang ditolak
              </p>
            ) : (
              <>
                {/* Mobile & Tablet Card View */}
                <div className="lg:hidden space-y-3">
                  {rejectedAlumni.map((alumni) => renderAlumniCard(alumni, 'rejected'))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden lg:block overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nama</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Angkatan</TableHead>
                        <TableHead>Tahun Lulus</TableHead>
                        <TableHead>Lokasi</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rejectedAlumni.map((alumni) => (
                        <TableRow key={alumni.id}>
                          <TableCell className="font-medium">{alumni.full_name}</TableCell>
                          <TableCell>{alumni.email}</TableCell>
                          <TableCell>
                            {alumni.angkatan ? `Angkatan ${alumni.angkatan}` : "-"}
                          </TableCell>
                          <TableCell>{alumni.tahun_keluar || "-"}</TableCell>
                          <TableCell>
                            {alumni.domisili === "Indonesia" 
                              ? `${alumni.kota}, ${alumni.provinsi}` 
                              : alumni.negara || "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-2 justify-end">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => navigate(`/admin/alumni/${alumni.id}`)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleVerify(alumni.id, 'pending')}
                                disabled={verifying === alumni.id}
                                title="Kembalikan ke Pending"
                              >
                                {verifying === alumni.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <RotateCcw className="h-4 w-4 text-blue-500" />
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleVerify(alumni.id, 'verified')}
                                disabled={verifying === alumni.id}
                                title="Verifikasi"
                              >
                                <CheckCircle className="h-4 w-4 text-green-500" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* All Alumni Section */}
        <Card className="bg-background/40 backdrop-blur-xl border-border/50">
          <CardHeader className="p-3 sm:p-4 md:p-6">
            <CardTitle className="flex items-center justify-between text-base sm:text-lg">
              <span>Semua Alumni</span>
              <Badge variant="secondary">{allAlumni.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
            {allAlumni.length === 0 ? (
              <p className="text-muted-foreground text-center py-6 text-sm">
                Belum ada alumni terdaftar
              </p>
            ) : (
              <>
                {/* Mobile & Tablet Card View */}
                <div className="lg:hidden space-y-3">
                  {allAlumni.map((alumni) => renderAlumniCard(alumni, 'all'))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden lg:block overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nama</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Angkatan</TableHead>
                        <TableHead>Tahun Lulus</TableHead>
                        <TableHead>Lokasi</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {allAlumni.map((alumni) => (
                        <TableRow key={alumni.id}>
                          <TableCell className="font-medium">{alumni.full_name}</TableCell>
                          <TableCell>{alumni.email}</TableCell>
                          <TableCell>
                            {alumni.angkatan ? `Angkatan ${alumni.angkatan}` : "-"}
                          </TableCell>
                          <TableCell>{alumni.tahun_keluar || "-"}</TableCell>
                          <TableCell>
                            {alumni.domisili === "Indonesia" 
                              ? `${alumni.kota}, ${alumni.provinsi}` 
                              : alumni.negara || "-"}
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(alumni.verification_status)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/admin/alumni/${alumni.id}`)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
