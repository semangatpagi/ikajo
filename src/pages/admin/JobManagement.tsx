import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Plus, Pencil, Trash2, Briefcase } from "lucide-react";
import { toast } from "sonner";

interface JobVacancy {
  id: string;
  title: string;
  company_name: string;
  description: string | null;
  requirements: string | null;
  location: string | null;
  salary_range: string | null;
  job_type: string | null;
  category: string | null;
  contact_info: any;
  image_url: string | null;
  is_active: boolean;
  featured: boolean;
  created_at: string;
  expires_at: string | null;
}

interface JobCategory {
  id: string;
  name: string;
  slug: string;
}

function JobManagement() {
  const [jobs, setJobs] = useState<JobVacancy[]>([]);
  const [categories, setCategories] = useState<JobCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobVacancy | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    company_name: "",
    description: "",
    requirements: "",
    location: "",
    salary_range: "",
    job_type: "full-time",
    category: "",
    contact_email: "",
    contact_phone: "",
    contact_website: "",
    image_url: "",
    is_active: true,
    featured: false,
    expires_at: "",
  });

  useEffect(() => {
    fetchJobs();
    fetchCategories();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("job_vacancies")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setJobs(data || []);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      toast.error("Gagal memuat lowongan kerja");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from("job_categories")
        .select("*")
        .order("name");

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const jobData = {
        title: formData.title,
        company_name: formData.company_name,
        description: formData.description || null,
        requirements: formData.requirements || null,
        location: formData.location || null,
        salary_range: formData.salary_range || null,
        job_type: formData.job_type,
        category: formData.category || null,
        contact_info: {
          email: formData.contact_email || null,
          phone: formData.contact_phone || null,
          website: formData.contact_website || null,
        },
        image_url: formData.image_url || null,
        is_active: formData.is_active,
        featured: formData.featured,
        expires_at: formData.expires_at || null,
        posted_by: user.id,
      };

      if (editingJob) {
        const { error } = await supabase
          .from("job_vacancies")
          .update(jobData)
          .eq("id", editingJob.id);

        if (error) throw error;
        toast.success("Lowongan kerja berhasil diperbarui");
      } else {
        const { error } = await supabase
          .from("job_vacancies")
          .insert(jobData);

        if (error) throw error;
        toast.success("Lowongan kerja berhasil ditambahkan");
      }

      setDialogOpen(false);
      resetForm();
      fetchJobs();
    } catch (error) {
      console.error("Error saving job:", error);
      toast.error("Gagal menyimpan lowongan kerja");
    }
  };

  const handleEdit = (job: JobVacancy) => {
    setEditingJob(job);
    setFormData({
      title: job.title,
      company_name: job.company_name,
      description: job.description || "",
      requirements: job.requirements || "",
      location: job.location || "",
      salary_range: job.salary_range || "",
      job_type: job.job_type || "full-time",
      category: job.category || "",
      contact_email: job.contact_info?.email || "",
      contact_phone: job.contact_info?.phone || "",
      contact_website: job.contact_info?.website || "",
      image_url: job.image_url || "",
      is_active: job.is_active,
      featured: job.featured,
      expires_at: job.expires_at || "",
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus lowongan kerja ini?")) return;

    try {
      const { error } = await supabase
        .from("job_vacancies")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Lowongan kerja berhasil dihapus");
      fetchJobs();
    } catch (error) {
      console.error("Error deleting job:", error);
      toast.error("Gagal menghapus lowongan kerja");
    }
  };

  const resetForm = () => {
    setEditingJob(null);
    setFormData({
      title: "",
      company_name: "",
      description: "",
      requirements: "",
      location: "",
      salary_range: "",
      job_type: "full-time",
      category: "",
      contact_email: "",
      contact_phone: "",
      contact_website: "",
      image_url: "",
      is_active: true,
      featured: false,
      expires_at: "",
    });
  };

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Briefcase className="h-8 w-8" />
              Manajemen Lowongan Kerja
            </h1>
            <p className="text-muted-foreground mt-1">
              Kelola info lowongan pekerjaan untuk alumni
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Tambah Lowongan
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingJob ? "Edit Lowongan Kerja" : "Tambah Lowongan Kerja"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Judul Posisi *</Label>
                    <Input
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label>Nama Perusahaan *</Label>
                    <Input
                      value={formData.company_name}
                      onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label>Deskripsi Pekerjaan</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                  />
                </div>

                <div>
                  <Label>Persyaratan</Label>
                  <Textarea
                    value={formData.requirements}
                    onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                    rows={4}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Lokasi</Label>
                    <Input
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Range Gaji</Label>
                    <Input
                      value={formData.salary_range}
                      onChange={(e) => setFormData({ ...formData, salary_range: e.target.value })}
                      placeholder="e.g. Rp 5.000.000 - Rp 8.000.000"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Tipe Pekerjaan</Label>
                    <Select value={formData.job_type} onValueChange={(value) => setFormData({ ...formData, job_type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full-time">Full-time</SelectItem>
                        <SelectItem value="part-time">Part-time</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                        <SelectItem value="internship">Internship</SelectItem>
                        <SelectItem value="freelance">Freelance</SelectItem>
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
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.name}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Email Kontak</Label>
                    <Input
                      type="email"
                      value={formData.contact_email}
                      onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Telepon Kontak</Label>
                    <Input
                      value={formData.contact_phone}
                      onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Website</Label>
                    <Input
                      type="url"
                      value={formData.contact_website}
                      onChange={(e) => setFormData({ ...formData, contact_website: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>URL Gambar</Label>
                    <Input
                      value={formData.image_url}
                      onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                      placeholder="URL logo perusahaan"
                    />
                  </div>
                </div>

                <div>
                  <Label>Tanggal Kadaluarsa</Label>
                  <Input
                    type="date"
                    value={formData.expires_at}
                    onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
                  />
                </div>

                <div className="flex gap-6">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={formData.is_active}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                    />
                    <Label>Aktif</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={formData.featured}
                      onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                    />
                    <Label>Featured</Label>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Batal
                  </Button>
                  <Button type="submit">
                    {editingJob ? "Perbarui" : "Tambah"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Daftar Lowongan Kerja</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Posisi</TableHead>
                    <TableHead>Perusahaan</TableHead>
                    <TableHead>Lokasi</TableHead>
                    <TableHead>Tipe</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobs.map((job) => (
                    <TableRow key={job.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {job.title}
                          {job.featured && (
                            <Badge className="bg-amber-500/10 text-amber-600">Featured</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{job.company_name}</TableCell>
                      <TableCell>{job.location || "-"}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {job.job_type || "-"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={job.is_active ? "default" : "secondary"}>
                          {job.is_active ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEdit(job)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDelete(job.id)}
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
          </CardContent>
        </Card>
      </div>
  );
}

export default JobManagement;
