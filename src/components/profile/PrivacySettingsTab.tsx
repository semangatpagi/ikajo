import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Save, Shield } from "lucide-react";
import { toast } from "sonner";

interface PrivacySettings {
  show_email: boolean;
  show_phone: boolean;
  show_address: boolean;
  show_professional_info: boolean;
  show_education: boolean;
  show_work_history: boolean;
  show_skills: boolean;
  show_social_media: boolean;
}

export function PrivacySettingsTab({ userId }: { userId: string }) {
  const [settings, setSettings] = useState<PrivacySettings>({
    show_email: false,
    show_phone: false,
    show_address: false,
    show_professional_info: true,
    show_education: true,
    show_work_history: true,
    show_skills: true,
    show_social_media: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, [userId]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("privacy_settings")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (error && error.code !== "PGRST116") throw error;

      if (data) {
        setSettings({
          show_email: data.show_email,
          show_phone: data.show_phone,
          show_address: data.show_address,
          show_professional_info: data.show_professional_info,
          show_education: data.show_education,
          show_work_history: data.show_work_history,
          show_skills: data.show_skills,
          show_social_media: data.show_social_media,
        });
      }
    } catch (error) {
      console.error("Error fetching privacy settings:", error);
      toast.error("Gagal memuat pengaturan privasi");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const { error } = await supabase
        .from("privacy_settings")
        .upsert({ 
          user_id: userId,
          ...settings
        }, {
          onConflict: "user_id"
        });

      if (error) throw error;

      toast.success("Pengaturan privasi berhasil disimpan");
    } catch (error) {
      console.error("Error saving privacy settings:", error);
      toast.error("Gagal menyimpan pengaturan privasi");
    } finally {
      setSaving(false);
    }
  };

  const toggleSetting = (key: keyof PrivacySettings) => {
    setSettings({ ...settings, [key]: !settings[key] });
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
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-full">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Pengaturan Privasi</h3>
              <p className="text-sm text-muted-foreground">
                Kontrol informasi apa saja yang dapat dilihat oleh member lain
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-background/40 backdrop-blur-xl border-border/50">
        <CardHeader>
          <CardTitle>Informasi yang Dapat Dilihat Member Lain</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <Label htmlFor="show_email" className="text-base font-medium">Email</Label>
                <p className="text-sm text-muted-foreground">Tampilkan alamat email Anda</p>
              </div>
              <Switch
                id="show_email"
                checked={settings.show_email}
                onCheckedChange={() => toggleSetting("show_email")}
              />
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <Label htmlFor="show_phone" className="text-base font-medium">Nomor Telepon</Label>
                <p className="text-sm text-muted-foreground">Tampilkan nomor telepon Anda</p>
              </div>
              <Switch
                id="show_phone"
                checked={settings.show_phone}
                onCheckedChange={() => toggleSetting("show_phone")}
              />
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <Label htmlFor="show_address" className="text-base font-medium">Alamat</Label>
                <p className="text-sm text-muted-foreground">Tampilkan alamat lengkap Anda</p>
              </div>
              <Switch
                id="show_address"
                checked={settings.show_address}
                onCheckedChange={() => toggleSetting("show_address")}
              />
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <Label htmlFor="show_professional_info" className="text-base font-medium">Informasi Professional</Label>
                <p className="text-sm text-muted-foreground">Tampilkan informasi pekerjaan Anda</p>
              </div>
              <Switch
                id="show_professional_info"
                checked={settings.show_professional_info}
                onCheckedChange={() => toggleSetting("show_professional_info")}
              />
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <Label htmlFor="show_education" className="text-base font-medium">Riwayat Pendidikan</Label>
                <p className="text-sm text-muted-foreground">Tampilkan riwayat pendidikan Anda</p>
              </div>
              <Switch
                id="show_education"
                checked={settings.show_education}
                onCheckedChange={() => toggleSetting("show_education")}
              />
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <Label htmlFor="show_work_history" className="text-base font-medium">Riwayat Pekerjaan</Label>
                <p className="text-sm text-muted-foreground">Tampilkan riwayat pekerjaan Anda</p>
              </div>
              <Switch
                id="show_work_history"
                checked={settings.show_work_history}
                onCheckedChange={() => toggleSetting("show_work_history")}
              />
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <Label htmlFor="show_skills" className="text-base font-medium">Skills & Keahlian</Label>
                <p className="text-sm text-muted-foreground">Tampilkan skills Anda</p>
              </div>
              <Switch
                id="show_skills"
                checked={settings.show_skills}
                onCheckedChange={() => toggleSetting("show_skills")}
              />
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <Label htmlFor="show_social_media" className="text-base font-medium">Social Media</Label>
                <p className="text-sm text-muted-foreground">Tampilkan akun social media Anda</p>
              </div>
              <Switch
                id="show_social_media"
                checked={settings.show_social_media}
                onCheckedChange={() => toggleSetting("show_social_media")}
              />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Simpan Pengaturan
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
