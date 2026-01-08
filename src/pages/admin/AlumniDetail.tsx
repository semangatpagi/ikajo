import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, CheckCircle, XCircle, Loader2, Mail, Phone, MapPin, Calendar, GraduationCap, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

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
  bio: string | null;
  avatar_url: string | null;
  is_verified: boolean;
  verification_status: 'pending' | 'verified' | 'rejected' | null;
  created_at: string;
  updated_at: string | null;
}

export default function AlumniDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [alumni, setAlumni] = useState<AlumniProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchAlumniDetail();
    }
  }, [id]);

  const fetchAlumniDetail = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setAlumni(data);
    } catch (error) {
      console.error("Error fetching alumni detail:", error);
      toast.error("Gagal memuat data alumni");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!id) return;
    
    try {
      setVerifying(true);
      const { error } = await supabase
        .from("profiles")
        .update({ 
          is_verified: true,
          verification_status: 'verified'
        })
        .eq("id", id);

      if (error) throw error;

      toast.success("Alumni berhasil diverifikasi");
      fetchAlumniDetail();
    } catch (error) {
      console.error("Error verifying alumni:", error);
      toast.error("Gagal memperbarui status verifikasi");
    } finally {
      setVerifying(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    
    try {
      setDeleting(true);
      const { error } = await supabase
        .from("profiles")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast.success("Alumni berhasil dihapus");
      navigate("/admin/users");
    } catch (error) {
      console.error("Error deleting alumni:", error);
      toast.error("Gagal menghapus alumni");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!alumni) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Alumni tidak ditemukan</p>
        <Button onClick={() => navigate("/admin/users")} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/admin/users")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Kembali
          </Button>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Detail Alumni
            </h1>
            <p className="text-muted-foreground mt-1">
              Informasi lengkap profil alumni
            </p>
          </div>
        </div>
        
        <div className="flex gap-2">
          {alumni.verification_status !== 'verified' && (
            <Button
              onClick={handleVerify}
              disabled={verifying}
            >
              {verifying ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <CheckCircle className="h-4 w-4 mr-2" />
              )}
              Verifikasi Alumni
            </Button>
          )}
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={deleting}>
                {deleting ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Trash2 className="h-4 w-4 mr-2" />
                )}
                Hapus Alumni
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Hapus Alumni?</AlertDialogTitle>
                <AlertDialogDescription>
                  Anda yakin ingin menghapus <strong>{alumni.full_name}</strong>? 
                  Tindakan ini tidak dapat dibatalkan.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Hapus
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Personal Information */}
        <Card className="bg-background/40 backdrop-blur-xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Informasi Pribadi</span>
              <Badge variant={
                alumni.verification_status === 'verified' ? "default" : 
                alumni.verification_status === 'rejected' ? "destructive" : "secondary"
              }>
                {alumni.verification_status === 'verified' ? "Terverifikasi" : 
                 alumni.verification_status === 'rejected' ? "Ditolak" : "Pending"}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Nama Lengkap</p>
              <p className="font-medium">{alumni.full_name}</p>
            </div>
            
            <Separator />
            
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{alumni.email}</p>
              </div>
            </div>
            
            {alumni.phone && (
              <>
                <Separator />
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Telepon</p>
                    <p className="font-medium">{alumni.phone}</p>
                  </div>
                </div>
              </>
            )}

            {alumni.bio && (
              <>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground">Bio</p>
                  <p className="font-medium">{alumni.bio}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Academic Information */}
        <Card className="bg-background/40 backdrop-blur-xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Informasi Akademik
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {alumni.angkatan && (
              <div>
                <p className="text-sm text-muted-foreground">Angkatan</p>
                <p className="font-medium">Angkatan {alumni.angkatan}</p>
              </div>
            )}
            
            {alumni.tahun_masuk && (
              <>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground">Tahun Masuk</p>
                  <p className="font-medium">{alumni.tahun_masuk}</p>
                </div>
              </>
            )}
            
            {alumni.tahun_keluar && (
              <>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground">Tahun Keluar</p>
                  <p className="font-medium">{alumni.tahun_keluar}</p>
                </div>
              </>
            )}

            {alumni.graduation_year && (
              <>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground">Tahun Lulus</p>
                  <p className="font-medium">{alumni.graduation_year}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Location Information */}
        <Card className="bg-background/40 backdrop-blur-xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Informasi Lokasi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {alumni.domisili && (
              <div>
                <p className="text-sm text-muted-foreground">Domisili</p>
                <p className="font-medium">{alumni.domisili}</p>
              </div>
            )}
            
            {alumni.alamat && (
              <>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground">Alamat</p>
                  <p className="font-medium">{alumni.alamat}</p>
                </div>
              </>
            )}

            {alumni.domisili === "Indonesia" ? (
              <>
                {alumni.kota && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-sm text-muted-foreground">Kota/Kabupaten</p>
                      <p className="font-medium">{alumni.kota}</p>
                    </div>
                  </>
                )}
                {alumni.provinsi && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-sm text-muted-foreground">Provinsi</p>
                      <p className="font-medium">{alumni.provinsi}</p>
                    </div>
                  </>
                )}
              </>
            ) : (
              alumni.negara && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm text-muted-foreground">Negara</p>
                    <p className="font-medium">{alumni.negara}</p>
                  </div>
                </>
              )
            )}
          </CardContent>
        </Card>

        {/* Verification History */}
        <Card className="bg-background/40 backdrop-blur-xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Riwayat Verifikasi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Status Verifikasi</p>
              <Badge variant={
                alumni.verification_status === 'verified' ? "default" : 
                alumni.verification_status === 'rejected' ? "destructive" : "secondary"
              } className="mt-1">
                {alumni.verification_status === 'verified' ? "Terverifikasi" : 
                 alumni.verification_status === 'rejected' ? "Ditolak" : "Menunggu Verifikasi"}
              </Badge>
            </div>
            
            <Separator />
            
            <div>
              <p className="text-sm text-muted-foreground">Tanggal Registrasi</p>
              <p className="font-medium">
                {new Date(alumni.created_at).toLocaleDateString("id-ID", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>

            {alumni.updated_at && (
              <>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground">Terakhir Diperbarui</p>
                  <p className="font-medium">
                    {new Date(alumni.updated_at).toLocaleDateString("id-ID", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
