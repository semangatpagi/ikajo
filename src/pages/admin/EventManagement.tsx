import React, { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Plus, Edit2, Trash2, Loader2, Users } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

interface EventCategory {
  id: string;
  name: string;
  slug: string;
}

interface Event {
  id: string;
  title: string;
  description: string | null;
  event_type: "angkatan" | "pengurus" | "ikasmak";
  angkatan: number | null;
  start_date: string;
  end_date: string | null;
  location: string | null;
  image_url: string | null;
  max_participants: number | null;
  is_active: boolean;
  category_id: string | null;
  event_categories?: EventCategory | null;
}

const eventTypeLabels = {
  angkatan: "Event Angkatan",
  pengurus: "Event Pengurus",
  ikasmak: "Event IKASMAK"
};

export default function EventManagement() {
  const [events, setEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<EventCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    event_type: "ikasmak" as "angkatan" | "pengurus" | "ikasmak",
    angkatan: "",
    start_date: "",
    end_date: "",
    location: "",
    image_url: "",
    max_participants: "",
    is_active: true,
    category_id: ""
  });
  const [uploading, setUploading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [attendees, setAttendees] = useState<any[]>([]);
  const [loadingAttendees, setLoadingAttendees] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);

  useEffect(() => {
    fetchEvents();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from("event_categories")
        .select("*")
        .order("name");
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    
    try {
      setAddingCategory(true);
      const slug = newCategoryName.toLowerCase().replace(/\s+/g, '-');
      
      const { data, error } = await supabase
        .from("event_categories")
        .insert({ name: newCategoryName.trim(), slug })
        .select()
        .single();
      
      if (error) throw error;
      
      setCategories([...categories, data]);
      setFormData({ ...formData, category_id: data.id });
      setNewCategoryName("");
      toast.success("Kategori berhasil ditambahkan");
    } catch (error: any) {
      console.error("Error adding category:", error);
      toast.error(error.message || "Gagal menambahkan kategori");
    } finally {
      setAddingCategory(false);
    }
  };

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("events")
        .select("*, event_categories(*)")
        .order("start_date", { ascending: false });

      if (error) throw error;
      setEvents(data || []);
    } catch (error) {
      console.error("Error fetching events:", error);
      toast.error("Gagal memuat data event");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (file: File): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('event-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('event-images')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Gagal mengupload gambar');
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setUploading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      let imageUrl = formData.image_url;

      // Upload image if new file is selected
      if (imageFile) {
        const uploadedUrl = await handleImageUpload(imageFile);
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
        }
      }

      const eventData = {
        title: formData.title,
        description: formData.description || null,
        event_type: formData.event_type,
        angkatan: formData.angkatan ? parseInt(formData.angkatan) : null,
        start_date: formData.start_date,
        end_date: formData.end_date || null,
        location: formData.location || null,
        image_url: imageUrl || null,
        max_participants: formData.max_participants ? parseInt(formData.max_participants) : null,
        is_active: formData.is_active,
        created_by: user.id,
        category_id: formData.category_id || null
      };

      if (editingEvent) {
        const { error } = await supabase
          .from("events")
          .update(eventData)
          .eq("id", editingEvent.id);

        if (error) throw error;
        toast.success("Event berhasil diperbarui");
      } else {
        const { error } = await supabase
          .from("events")
          .insert([eventData]);

        if (error) throw error;
        toast.success("Event berhasil ditambahkan");
      }

      setDialogOpen(false);
      resetForm();
      fetchEvents();
    } catch (error) {
      console.error("Error saving event:", error);
      toast.error("Gagal menyimpan event");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus event ini?")) return;

    try {
      const { error } = await supabase
        .from("events")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Event berhasil dihapus");
      fetchEvents();
    } catch (error) {
      console.error("Error deleting event:", error);
      toast.error("Gagal menghapus event");
    }
  };

  const handleEdit = (event: Event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description || "",
      event_type: event.event_type,
      angkatan: event.angkatan?.toString() || "",
      start_date: event.start_date.slice(0, 16),
      end_date: event.end_date?.slice(0, 16) || "",
      location: event.location || "",
      image_url: event.image_url || "",
      max_participants: event.max_participants?.toString() || "",
      is_active: event.is_active,
      category_id: event.category_id || ""
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      event_type: "ikasmak",
      angkatan: "",
      start_date: "",
      end_date: "",
      location: "",
      image_url: "",
      max_participants: "",
      is_active: true,
      category_id: ""
    });
    setEditingEvent(null);
    setImageFile(null);
    setNewCategoryName("");
  };

  const fetchAttendees = async (eventId: string) => {
    try {
      setLoadingAttendees(true);
      const { data, error } = await supabase
        .from("event_attendances")
        .select(`
          *,
          profiles:user_id (
            full_name,
            email,
            angkatan
          )
        `)
        .eq("event_id", eventId)
        .eq("status", "confirmed");

      if (error) throw error;
      setAttendees(data || []);
    } catch (error) {
      console.error("Error fetching attendees:", error);
      toast.error("Gagal memuat daftar peserta");
    } finally {
      setLoadingAttendees(false);
    }
  };

  const handleViewAttendees = (eventId: string) => {
    setSelectedEventId(eventId);
    fetchAttendees(eventId);
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Manajemen Event</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Kelola event angkatan, pengurus, dan IKASMAK
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="w-full md:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Tambah Event
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingEvent ? "Edit Event" : "Tambah Event Baru"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Judul Event *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label>Deskripsi</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Jenis Event *</Label>
                  <Select
                    value={formData.event_type}
                    onValueChange={(value: any) => setFormData({ ...formData, event_type: value })}
                  >
                    <SelectTrigger className="bg-background border-input">
                      <SelectValue placeholder="Pilih jenis event" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px] bg-popover">
                      <SelectItem value="angkatan">Event Angkatan</SelectItem>
                      <SelectItem value="pengurus">Event Pengurus</SelectItem>
                      <SelectItem value="ikasmak">Event IKASMAK</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Kategori Event</Label>
                  <Select
                    value={formData.category_id}
                    onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                  >
                    <SelectTrigger className="bg-background border-input">
                      <SelectValue placeholder="Pilih kategori" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover">
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex gap-2 mt-2">
                    <Input
                      placeholder="Kategori baru..."
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleAddCategory}
                      disabled={addingCategory || !newCategoryName.trim()}
                    >
                      {addingCategory ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </div>

              <div>
                {formData.event_type === "angkatan" && (
                  <div>
                    <Label>Angkatan *</Label>
                    <Input
                      type="number"
                      value={formData.angkatan}
                      onChange={(e) => setFormData({ ...formData, angkatan: e.target.value })}
                      required={formData.event_type === "angkatan"}
                      placeholder="Contoh: 50"
                    />
                  </div>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Tanggal Mulai *</Label>
                  <Input
                    type="datetime-local"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Tanggal Selesai</Label>
                  <Input
                    type="datetime-local"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label>Lokasi</Label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>

              <div>
                <Label>Gambar Event</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setImageFile(file);
                      // Clear existing URL if uploading new file
                      setFormData({ ...formData, image_url: "" });
                    }
                  }}
                  className="cursor-pointer"
                />
                {(formData.image_url || imageFile) && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {imageFile ? `File dipilih: ${imageFile.name}` : 'Gambar saat ini akan tetap digunakan'}
                  </p>
                )}
              </div>

              <div>
                <Label>Maksimal Peserta</Label>
                <Input
                  type="number"
                  value={formData.max_participants}
                  onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })}
                  placeholder="Kosongkan jika tidak ada batasan"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
                <Label>Event Aktif</Label>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" disabled={uploading}>
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Mengupload...
                    </>
                  ) : (
                    editingEvent ? "Perbarui" : "Simpan"
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="px-4 md:px-6">
          <CardTitle className="text-lg md:text-xl">Daftar Event</CardTitle>
        </CardHeader>
        <CardContent className="px-4 md:px-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : events.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Belum ada event
            </p>
          ) : (
            <>
              {/* Mobile & Tablet Card View */}
              <div className="lg:hidden space-y-4">
                {events.map((event) => (
                  <div key={event.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-medium">{event.title}</div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {new Date(event.start_date).toLocaleDateString("id-ID")}
                        </div>
                      </div>
                      <Badge variant={event.is_active ? "default" : "secondary"}>
                        {event.is_active ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">
                        {eventTypeLabels[event.event_type]}
                      </Badge>
                      {event.angkatan && (
                        <Badge variant="outline">Angkatan {event.angkatan}</Badge>
                      )}
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Sheet>
                        <SheetTrigger asChild>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewAttendees(event.id)}
                            className="flex-1"
                          >
                            <Users className="h-4 w-4 mr-2" />
                            List
                          </Button>
                        </SheetTrigger>
                        <SheetContent>
                          <SheetHeader>
                            <SheetTitle>Daftar Kehadiran - {event.title}</SheetTitle>
                          </SheetHeader>
                          <div className="mt-6 space-y-4">
                            {loadingAttendees ? (
                              <div className="flex justify-center py-8">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                              </div>
                            ) : attendees.length === 0 ? (
                              <p className="text-center text-muted-foreground py-8">
                                Belum ada peserta yang konfirmasi
                              </p>
                            ) : (
                              attendees.map((attendee) => (
                                <div key={attendee.id} className="border rounded-lg p-3 space-y-2">
                                  <div className="font-medium">{attendee.profiles?.full_name || "Nama tidak tersedia"}</div>
                                  <div className="text-sm text-muted-foreground">{attendee.profiles?.email}</div>
                                  {attendee.profiles?.angkatan && (
                                    <Badge variant="outline">Angkatan {attendee.profiles.angkatan}</Badge>
                                  )}
                                  {attendee.notes && (
                                    <p className="text-sm text-muted-foreground italic">{attendee.notes}</p>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        </SheetContent>
                      </Sheet>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(event)}
                        className="flex-1"
                      >
                        <Edit2 className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(event.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden lg:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Judul</TableHead>
                      <TableHead>Jenis</TableHead>
                      <TableHead>Angkatan</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {events.map((event) => (
                      <TableRow key={event.id}>
                        <TableCell className="font-medium">{event.title}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {eventTypeLabels[event.event_type]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {event.angkatan ? `Angkatan ${event.angkatan}` : "-"}
                        </TableCell>
                        <TableCell>
                          {new Date(event.start_date).toLocaleDateString("id-ID")}
                        </TableCell>
                        <TableCell>
                          <Badge variant={event.is_active ? "default" : "secondary"}>
                            {event.is_active ? "Aktif" : "Nonaktif"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Sheet>
                              <SheetTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleViewAttendees(event.id)}
                                >
                                  <Users className="h-4 w-4" />
                                </Button>
                              </SheetTrigger>
                              <SheetContent>
                                <SheetHeader>
                                  <SheetTitle>Daftar Kehadiran - {event.title}</SheetTitle>
                                </SheetHeader>
                                <div className="mt-6 space-y-4">
                                  {loadingAttendees ? (
                                    <div className="flex justify-center py-8">
                                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                    </div>
                                  ) : attendees.length === 0 ? (
                                    <p className="text-center text-muted-foreground py-8">
                                      Belum ada peserta yang konfirmasi
                                    </p>
                                  ) : (
                                    attendees.map((attendee) => (
                                      <div key={attendee.id} className="border rounded-lg p-3 space-y-2">
                                        <div className="font-medium">{attendee.profiles?.full_name || "Nama tidak tersedia"}</div>
                                        <div className="text-sm text-muted-foreground">{attendee.profiles?.email}</div>
                                        {attendee.profiles?.angkatan && (
                                          <Badge variant="outline">Angkatan {attendee.profiles.angkatan}</Badge>
                                        )}
                                        {attendee.notes && (
                                          <p className="text-sm text-muted-foreground italic">{attendee.notes}</p>
                                        )}
                                      </div>
                                    ))
                                  )}
                                </div>
                              </SheetContent>
                            </Sheet>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(event)}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDelete(event.id)}
                            >
                              <Trash2 className="h-4 w-4" />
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
    </div>
  );
}
