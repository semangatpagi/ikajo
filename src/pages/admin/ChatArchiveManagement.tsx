import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Archive, Settings, Eye, Trash2, Loader2, Clock, Save, Play } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface ChatArchive {
  id: string;
  archive_date: string;
  room_type: string;
  angkatan: number | null;
  messages: any[];
  message_count: number;
  archived_at: string;
  archived_by: string | null;
}

interface ArchiveSettings {
  enabled: boolean;
  times: string[];
  timezone: string;
}

const ChatArchiveManagement = () => {
  const [archives, setArchives] = useState<ChatArchive[]>([]);
  const [settings, setSettings] = useState<ArchiveSettings>({
    enabled: false,
    times: ["00:00", "12:00"],
    timezone: "Asia/Makassar"
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [filterRoom, setFilterRoom] = useState<string>("all");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch archives
      const { data: archiveData, error: archiveError } = await supabase
        .from('chat_archives')
        .select('*')
        .order('archive_date', { ascending: false });

      if (archiveError) throw archiveError;
      setArchives((archiveData || []).map(a => ({
        ...a,
        messages: Array.isArray(a.messages) ? a.messages : [],
        angkatan: a.angkatan ?? null,
        archived_by: a.archived_by ?? null
      })));

      // Fetch settings
      const { data: settingsData, error: settingsError } = await supabase
        .from('chat_settings')
        .select('*')
        .eq('setting_key', 'auto_archive')
        .single();

      if (settingsError && settingsError.code !== 'PGRST116') throw settingsError;
      
      if (settingsData && typeof settingsData.setting_value === 'object' && settingsData.setting_value !== null) {
        const val = settingsData.setting_value as Record<string, unknown>;
        setSettings({
          enabled: Boolean(val.enabled),
          times: Array.isArray(val.times) ? val.times as string[] : ["00:00", "12:00"],
          timezone: String(val.timezone || "Asia/Makassar")
        });
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      // First check if setting exists
      const { data: existing } = await supabase
        .from('chat_settings')
        .select('id')
        .eq('setting_key', 'auto_archive')
        .single();

      let error;
      if (existing) {
        const result = await supabase
          .from('chat_settings')
          .update({
            setting_value: settings as any,
            updated_at: new Date().toISOString()
          })
          .eq('setting_key', 'auto_archive');
        error = result.error;
      } else {
        const result = await supabase
          .from('chat_settings')
          .insert([{
            setting_key: 'auto_archive',
            setting_value: settings as any
          }]);
        error = result.error;
      }

      if (error) throw error;
      toast.success('Pengaturan disimpan');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Gagal menyimpan pengaturan');
    } finally {
      setSaving(false);
    }
  };

  const runManualArchive = async () => {
    setArchiving(true);
    try {
      // Get all non-archived messages
      const { data: messages, error: fetchError } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('is_archived', false)
        .order('created_at', { ascending: true });

      if (fetchError) throw fetchError;

      if (!messages || messages.length === 0) {
        toast.info('Tidak ada pesan untuk diarsipkan');
        setArchiving(false);
        return;
      }

      // Group messages by room type and angkatan
      const groups: Record<string, any[]> = {};
      messages.forEach(msg => {
        const key = msg.room_type === 'global' ? 'global' : `angkatan-${msg.angkatan}`;
        if (!groups[key]) groups[key] = [];
        groups[key].push(msg);
      });

      const today = new Date().toISOString().split('T')[0];

      // Create archive entries
      for (const [key, msgs] of Object.entries(groups)) {
        const isGlobal = key === 'global';
        const angkatan = isGlobal ? null : parseInt(key.split('-')[1]);

        const { error: archiveError } = await supabase
          .from('chat_archives')
          .insert([{
            archive_date: today,
            room_type: isGlobal ? 'global' : 'angkatan',
            angkatan,
            messages: msgs as any,
            message_count: msgs.length,
            archived_by: 'manual'
          }]);

        if (archiveError) throw archiveError;
      }

      // Mark messages as archived
      const messageIds = messages.map(m => m.id);
      const { error: updateError } = await supabase
        .from('chat_messages')
        .update({ is_archived: true })
        .in('id', messageIds);

      if (updateError) throw updateError;

      toast.success(`${messages.length} pesan berhasil diarsipkan`);
      fetchData();
    } catch (error) {
      console.error('Error archiving:', error);
      toast.error('Gagal mengarsipkan pesan');
    } finally {
      setArchiving(false);
    }
  };

  const deleteArchive = async (archiveId: string) => {
    try {
      const { error } = await supabase
        .from('chat_archives')
        .delete()
        .eq('id', archiveId);

      if (error) throw error;
      toast.success('Arsip dihapus');
      setArchives(prev => prev.filter(a => a.id !== archiveId));
    } catch (error) {
      console.error('Error deleting archive:', error);
      toast.error('Gagal menghapus arsip');
    }
  };

  const updateTime = (index: number, value: string) => {
    const newTimes = [...settings.times];
    newTimes[index] = value;
    setSettings({ ...settings, times: newTimes });
  };

  const filteredArchives = archives.filter(a => {
    if (filterRoom === "all") return true;
    if (filterRoom === "global") return a.room_type === "global";
    return a.room_type === "angkatan";
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Arsip Chat</h1>
          <p className="text-muted-foreground">Kelola arsip dan pengaturan auto-archive chatroom</p>
        </div>
        <Button onClick={runManualArchive} disabled={archiving}>
          {archiving ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Play className="h-4 w-4 mr-2" />
          )}
          Arsipkan Sekarang
        </Button>
      </div>

      {/* Settings Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Pengaturan Auto-Archive
          </CardTitle>
          <CardDescription>
            Atur jadwal arsip otomatis (maksimal 2x sehari, UTC+8 / WITA)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Aktifkan Auto-Archive</Label>
              <p className="text-sm text-muted-foreground">
                Otomatis mengarsipkan pesan sesuai jadwal
              </p>
            </div>
            <Switch
              checked={settings.enabled}
              onCheckedChange={(enabled) => setSettings({ ...settings, enabled })}
            />
          </div>

          <Separator />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Waktu Archive 1 (WITA)
              </Label>
              <Input
                type="time"
                value={settings.times[0]}
                onChange={(e) => updateTime(0, e.target.value)}
                disabled={!settings.enabled}
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Waktu Archive 2 (WITA)
              </Label>
              <Input
                type="time"
                value={settings.times[1]}
                onChange={(e) => updateTime(1, e.target.value)}
                disabled={!settings.enabled}
              />
            </div>
          </div>

          <Button onClick={saveSettings} disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Simpan Pengaturan
          </Button>
        </CardContent>
      </Card>

      {/* Archives List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Archive className="h-5 w-5" />
                Daftar Arsip
              </CardTitle>
              <CardDescription>
                {archives.length} arsip tersimpan
              </CardDescription>
            </div>
            <Select value={filterRoom} onValueChange={setFilterRoom}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter room" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Room</SelectItem>
                <SelectItem value="global">Global</SelectItem>
                <SelectItem value="angkatan">Angkatan</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {filteredArchives.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Archive className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Belum ada arsip</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Room</TableHead>
                    <TableHead>Jumlah Pesan</TableHead>
                    <TableHead>Diarsipkan</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredArchives.map((archive) => (
                    <TableRow key={archive.id}>
                      <TableCell>
                        {format(new Date(archive.archive_date), "dd MMM yyyy")}
                      </TableCell>
                      <TableCell>
                        <Badge variant={archive.room_type === 'global' ? 'default' : 'secondary'}>
                          {archive.room_type === 'global' ? 'Global' : `Angkatan '${String(archive.angkatan).slice(-2)}`}
                        </Badge>
                      </TableCell>
                      <TableCell>{archive.message_count} pesan</TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {format(new Date(archive.archived_at), "dd/MM/yy HH:mm")}
                          {archive.archived_by && ` (${archive.archived_by})`}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[80vh]">
                              <DialogHeader>
                                <DialogTitle>
                                  Arsip {archive.room_type === 'global' ? 'Global' : `Angkatan '${String(archive.angkatan).slice(-2)}`}
                                </DialogTitle>
                                <DialogDescription>
                                  {format(new Date(archive.archive_date), "dd MMMM yyyy")} - {archive.message_count} pesan
                                </DialogDescription>
                              </DialogHeader>
                              <ScrollArea className="h-[400px] pr-4">
                                <div className="space-y-3">
                                  {(archive.messages as any[]).map((msg: any, idx: number) => (
                                    <div key={idx} className="p-3 rounded-lg bg-muted">
                                      <div className="flex items-center gap-2 mb-1">
                                        <span className="font-medium text-sm">User: {msg.user_id?.slice(0, 8)}...</span>
                                        <span className="text-xs text-muted-foreground">
                                          {format(new Date(msg.created_at), "HH:mm")}
                                        </span>
                                      </div>
                                      <p className="text-sm">{msg.message}</p>
                                    </div>
                                  ))}
                                </div>
                              </ScrollArea>
                            </DialogContent>
                          </Dialog>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => deleteArchive(archive.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ChatArchiveManagement;
