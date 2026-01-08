import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Store, Edit2, Save, X, Lock } from "lucide-react";
import { toast } from "sonner";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { AlumniPlusRequestModal } from "./AlumniPlusRequestModal";

interface StoreData {
  id?: string;
  store_name: string;
  store_type: string;
  description: string;
  image_url: string | null;
  contact_info: {
    phone?: string;
    email?: string;
    whatsapp?: string;
  };
  location: string;
  is_active: boolean;
}

export function StoreManagementTab({ userId }: { userId: string }) {
  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<StoreData>({
    store_name: "",
    store_type: "product",
    description: "",
    image_url: null,
    contact_info: {},
    location: "",
    is_active: true,
  });
  const [hasAlumniPlus, setHasAlumniPlus] = useState(false);
  const [alumniPlusAmount, setAlumniPlusAmount] = useState(500000); // Default amount

  useEffect(() => {
    checkAlumniPlusStatus();
    fetchStore();
    fetchAlumniPlusAmount();
  }, [userId]);

  const fetchAlumniPlusAmount = async () => {
    try {
      // Get the amount from finance settings
      const { data } = await supabase
        .from("finance_settings")
        .select("setting_value")
        .eq("setting_key", "alumni_plus_fee")
        .single();
      
      if (data?.setting_value) {
        const value = data.setting_value as any;
        if (value?.amount) {
          setAlumniPlusAmount(value.amount);
        }
      }
    } catch (error) {
      console.error("Error fetching Alumni+ amount:", error);
    }
  };

  const checkAlumniPlusStatus = async () => {
    try {
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId);
      
      // Check if user has Alumni+ role
      const hasAlumniPlusRole = roles?.some(r => r.role === 'alumni_plus');
      setHasAlumniPlus(hasAlumniPlusRole || false);
    } catch (error) {
      console.error("Error checking Alumni+ status:", error);
      setHasAlumniPlus(false);
    } finally {
      setLoading(false);
    }
  };

  const fetchStore = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("alumni_stores")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (error && error.code !== "PGRST116") throw error;

      if (data) {
        const storeData = {
          ...data,
          contact_info: typeof data.contact_info === 'object' && data.contact_info !== null 
            ? data.contact_info as { phone?: string; email?: string; whatsapp?: string }
            : {}
        };
        setStore(storeData);
        setFormData(storeData);
      }
    } catch (error) {
      console.error("Error fetching store:", error);
      toast.error("Gagal memuat toko");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.store_name.trim()) {
      toast.error("Nama toko harus diisi");
      return;
    }

    try {
      setSaving(true);

      if (store?.id) {
        // Update existing store
        const { error } = await supabase
          .from("alumni_stores")
          .update(formData)
          .eq("id", store.id);

        if (error) throw error;
        toast.success("Toko berhasil diperbarui");
      } else {
        // Create new store
        const { error } = await supabase
          .from("alumni_stores")
          .insert({ ...formData, user_id: userId });

        if (error) throw error;
        toast.success("Toko berhasil dibuat");
      }

      setEditing(false);
      fetchStore();
    } catch (error: any) {
      console.error("Error saving store:", error);
      if (error.code === "23505") {
        toast.error("Anda sudah memiliki toko. Alumni+ hanya dapat memiliki 1 toko.");
      } else {
        toast.error("Gagal menyimpan toko");
      }
    } finally {
      setSaving(false);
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

  if (!hasAlumniPlus) {
    return (
      <Card className="bg-background/40 backdrop-blur-xl border-border/50">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center px-6">
          <div className="p-4 bg-primary/10 rounded-full mb-6">
            <Lock className="h-12 w-12 text-primary" />
          </div>
          <h3 className="text-2xl font-bold mb-3">Fitur Alumni+ Eksklusif</h3>
          <p className="text-muted-foreground mb-2 max-w-md">
            Fitur <strong>My Store</strong> hanya tersedia untuk member Alumni+
          </p>
          <p className="text-sm text-muted-foreground mb-6 max-w-md">
            Upgrade ke Alumni+ dan nikmati benefit eksklusif seperti membuat toko online, promosi produk/jasa, dan masih banyak lagi!
          </p>
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-6 max-w-md">
            <p className="text-sm font-medium mb-2">💎 Benefit Alumni+:</p>
            <ul className="text-sm text-left space-y-1 text-muted-foreground">
              <li>✓ Buat 1 toko online untuk produk/jasa</li>
              <li>✓ Tampil di halaman Produk Alumni</li>
              <li>✓ Akses fitur promosi khusus</li>
              <li>✓ Badge Alumni+ di profil</li>
            </ul>
          </div>
          <AlumniPlusRequestModal 
            userId={userId} 
            onSuccess={() => {
              checkAlumniPlusStatus();
              toast.success("Permintaan sedang diproses. Admin akan memverifikasi pembayaran Anda.");
            }}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-full">
                <Store className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">My Store</h3>
                <p className="text-sm text-muted-foreground">
                  Alumni+ dapat memiliki 1 toko untuk produk atau jasa
                </p>
              </div>
            </div>
            <Badge variant="secondary">Alumni+</Badge>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-background/40 backdrop-blur-xl border-border/50">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>
            {store ? "Detail Toko" : "Buat Toko Baru"}
          </CardTitle>
          {store && !editing && (
            <Button onClick={() => setEditing(true)} size="sm">
              <Edit2 className="h-4 w-4 mr-2" />
              Edit
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Nama Toko *</Label>
              {editing || !store ? (
                <Input
                  value={formData.store_name}
                  onChange={(e) => setFormData({ ...formData, store_name: e.target.value })}
                  placeholder="Nama toko Anda"
                />
              ) : (
                <p className="text-lg mt-1">{store.store_name}</p>
              )}
            </div>
            <div>
              <Label>Tipe Usaha</Label>
              {editing || !store ? (
                <Select
                  value={formData.store_type}
                  onValueChange={(value) => setFormData({ ...formData, store_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="product">Produk</SelectItem>
                    <SelectItem value="service">Jasa</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <p className="text-lg mt-1">{store.store_type === "product" ? "Produk" : "Jasa"}</p>
              )}
            </div>
          </div>

          <div>
            <Label>Deskripsi</Label>
            {editing || !store ? (
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                placeholder="Jelaskan produk atau jasa yang Anda tawarkan"
              />
            ) : (
              <p className="text-lg mt-1">{store.description}</p>
            )}
          </div>

          <div>
            <Label>Gambar Toko</Label>
            {editing || !store ? (
              <ImageUpload
                value={formData.image_url || undefined}
                onChange={(url) => setFormData({ ...formData, image_url: url })}
                bucket="news-images"
              />
            ) : store.image_url ? (
              <img src={store.image_url} alt={store.store_name} className="w-full max-w-md h-48 object-cover rounded-lg mt-2" />
            ) : (
              <p className="text-muted-foreground mt-1">Tidak ada gambar</p>
            )}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label>No. Telepon</Label>
              {editing || !store ? (
                <Input
                  value={formData.contact_info.phone || ""}
                  onChange={(e) => setFormData({ ...formData, contact_info: { ...formData.contact_info, phone: e.target.value } })}
                  placeholder="08xx"
                />
              ) : (
                <p className="text-lg mt-1">{store.contact_info.phone || "-"}</p>
              )}
            </div>
            <div>
              <Label>WhatsApp</Label>
              {editing || !store ? (
                <Input
                  value={formData.contact_info.whatsapp || ""}
                  onChange={(e) => setFormData({ ...formData, contact_info: { ...formData.contact_info, whatsapp: e.target.value } })}
                  placeholder="08xx"
                />
              ) : (
                <p className="text-lg mt-1">{store.contact_info.whatsapp || "-"}</p>
              )}
            </div>
            <div>
              <Label>Email</Label>
              {editing || !store ? (
                <Input
                  value={formData.contact_info.email || ""}
                  onChange={(e) => setFormData({ ...formData, contact_info: { ...formData.contact_info, email: e.target.value } })}
                  placeholder="email@example.com"
                />
              ) : (
                <p className="text-lg mt-1">{store.contact_info.email || "-"}</p>
              )}
            </div>
          </div>

          <div>
            <Label>Lokasi</Label>
            {editing || !store ? (
              <Input
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Kota, Provinsi"
              />
            ) : (
              <p className="text-lg mt-1">{store.location || "-"}</p>
            )}
          </div>

          {(editing || !store) && (
            <div className="flex gap-2 justify-end pt-4">
              {store && (
                <Button variant="outline" onClick={() => {
                  setEditing(false);
                  setFormData(store);
                }} disabled={saving}>
                  <X className="h-4 w-4 mr-2" />
                  Batal
                </Button>
              )}
              <Button onClick={handleSave} disabled={saving}>
                {saving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Simpan
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
