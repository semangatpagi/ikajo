import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { CalendarIcon, Pencil, Trash2, ExternalLink, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { ImageUpload } from "@/components/admin/ImageUpload";

interface Sponsor {
  id: string;
  slot_number: number;
  logo_url: string;
  link_url: string | null;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

const PLACEHOLDER_IMAGE = "https://xmzydscfhbyufbnzzjfk.supabase.co/storage/v1/object/public/public-image//SPACE_AVAILABLE.png";

const SponsorManagement = () => {
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSponsor, setEditingSponsor] = useState<Sponsor | null>(null);
  const [editingSlot, setEditingSlot] = useState<number | null>(null);
  const { toast } = useToast();

  // Form state
  const [logoUrl, setLogoUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [expiresAt, setExpiresAt] = useState<Date | undefined>(undefined);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    fetchSponsors();
  }, []);

  const fetchSponsors = async () => {
    try {
      const { data, error } = await supabase
        .from("sponsors")
        .select("*")
        .order("slot_number", { ascending: true });

      if (error) throw error;
      setSponsors(data || []);
    } catch (error) {
      console.error("Error fetching sponsors:", error);
      toast({
        title: "Error",
        description: "Gagal memuat data sponsor",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getSponsorForSlot = (slotNumber: number) => {
    return sponsors.find((s) => s.slot_number === slotNumber);
  };

  const openEditDialog = (slotNumber: number) => {
    const existingSponsor = getSponsorForSlot(slotNumber);
    setEditingSlot(slotNumber);
    
    if (existingSponsor) {
      setEditingSponsor(existingSponsor);
      setLogoUrl(existingSponsor.logo_url);
      setLinkUrl(existingSponsor.link_url || "");
      setExpiresAt(existingSponsor.expires_at ? new Date(existingSponsor.expires_at) : undefined);
      setIsActive(existingSponsor.is_active);
    } else {
      setEditingSponsor(null);
      setLogoUrl("");
      setLinkUrl("");
      setExpiresAt(undefined);
      setIsActive(true);
    }
    
    setDialogOpen(true);
  };

  const resetForm = () => {
    setLogoUrl("");
    setLinkUrl("");
    setExpiresAt(undefined);
    setIsActive(true);
    setEditingSponsor(null);
    setEditingSlot(null);
  };

  const handleSave = async () => {
    if (!logoUrl) {
      toast({
        title: "Error",
        description: "Logo URL wajib diisi",
        variant: "destructive",
      });
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const sponsorData = {
        slot_number: editingSlot!,
        logo_url: logoUrl,
        link_url: linkUrl || null,
        expires_at: expiresAt ? expiresAt.toISOString() : null,
        is_active: isActive,
        created_by: user?.id,
      };

      if (editingSponsor) {
        const { error } = await supabase
          .from("sponsors")
          .update(sponsorData)
          .eq("id", editingSponsor.id);

        if (error) throw error;
        toast({ title: "Berhasil", description: "Sponsor berhasil diperbarui" });
      } else {
        const { error } = await supabase
          .from("sponsors")
          .insert(sponsorData);

        if (error) throw error;
        toast({ title: "Berhasil", description: "Sponsor berhasil ditambahkan" });
      }

      setDialogOpen(false);
      resetForm();
      fetchSponsors();
    } catch (error: any) {
      console.error("Error saving sponsor:", error);
      toast({
        title: "Error",
        description: error.message || "Gagal menyimpan sponsor",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (sponsor: Sponsor) => {
    if (!confirm("Apakah Anda yakin ingin menghapus sponsor ini?")) return;

    try {
      const { error } = await supabase
        .from("sponsors")
        .delete()
        .eq("id", sponsor.id);

      if (error) throw error;
      toast({ title: "Berhasil", description: "Sponsor berhasil dihapus" });
      fetchSponsors();
    } catch (error) {
      console.error("Error deleting sponsor:", error);
      toast({
        title: "Error",
        description: "Gagal menghapus sponsor",
        variant: "destructive",
      });
    }
  };

  const handleImageUpload = (url: string) => {
    setLogoUrl(url);
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Sponsor Management</h1>
          <p className="text-muted-foreground">Kelola 4 slot sponsor di halaman utama</p>
        </div>
      </div>

      {/* Sponsor Slots Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((slotNumber) => {
          const sponsor = getSponsorForSlot(slotNumber);
          const isExpired = sponsor?.expires_at && new Date(sponsor.expires_at) < new Date();
          
          return (
            <Card 
              key={slotNumber} 
              className={cn(
                "overflow-hidden transition-all hover:shadow-lg",
                isExpired && "border-destructive/50 bg-destructive/5"
              )}
            >
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-sm flex items-center justify-between">
                  <span>Slot {slotNumber}</span>
                  {sponsor && (
                    <span className={cn(
                      "text-xs px-2 py-1 rounded-full",
                      sponsor.is_active && !isExpired 
                        ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300" 
                        : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"
                    )}>
                      {isExpired ? "Expired" : sponsor.is_active ? "Active" : "Inactive"}
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-4">
                {/* Logo Preview */}
                <div className="aspect-[4/3] bg-muted rounded-lg overflow-hidden flex items-center justify-center">
                  <img
                    src={sponsor?.logo_url || PLACEHOLDER_IMAGE}
                    alt={sponsor ? `Sponsor ${slotNumber}` : "Space Available"}
                    className="w-full h-full object-contain p-2"
                  />
                </div>

                {/* Sponsor Info */}
                {sponsor && (
                  <div className="space-y-2 text-sm">
                    {sponsor.link_url && (
                      <a 
                        href={sponsor.link_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:underline flex items-center gap-1 truncate"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span className="truncate">{sponsor.link_url}</span>
                      </a>
                    )}
                    {sponsor.expires_at && (
                      <p className={cn(
                        "text-muted-foreground",
                        isExpired && "text-destructive"
                      )}>
                        {isExpired ? "Berakhir: " : "Tayang s/d: "}
                        {format(new Date(sponsor.expires_at), "dd MMM yyyy", { locale: localeId })}
                      </p>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => openEditDialog(slotNumber)}
                  >
                    <Pencil className="w-4 h-4 mr-1" />
                    {sponsor ? "Edit" : "Tambah"}
                  </Button>
                  {sponsor && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(sponsor)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => {
        setDialogOpen(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingSponsor ? `Edit Sponsor Slot ${editingSlot}` : `Tambah Sponsor Slot ${editingSlot}`}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Logo Upload */}
            <div className="space-y-2">
              <Label>Logo Sponsor *</Label>
              <ImageUpload
                value={logoUrl}
                onChange={handleImageUpload}
                bucket="public-image"
              />
            </div>

            {/* Link URL */}
            <div className="space-y-2">
              <Label htmlFor="linkUrl">Link URL (opsional)</Label>
              <Input
                id="linkUrl"
                type="url"
                placeholder="https://example.com"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Link akan terbuka di tab baru</p>
            </div>

            {/* Expires At */}
            <div className="space-y-2">
              <Label>Batas Waktu Penayangan (opsional)</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !expiresAt && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {expiresAt ? format(expiresAt, "PPP", { locale: localeId }) : "Pilih tanggal"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={expiresAt}
                    onSelect={setExpiresAt}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {expiresAt && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setExpiresAt(undefined)}
                  className="text-xs"
                >
                  Hapus batas waktu
                </Button>
              )}
            </div>

            {/* Is Active */}
            <div className="flex items-center justify-between">
              <Label htmlFor="isActive">Status Aktif</Label>
              <Switch
                id="isActive"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>

            {/* Save Button */}
            <Button onClick={handleSave} className="w-full">
              Simpan
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SponsorManagement;
