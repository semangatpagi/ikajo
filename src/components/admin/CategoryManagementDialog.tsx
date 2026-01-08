import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, FolderKanban, Plus, Trash2, Pencil, X, Check } from "lucide-react";
import { z } from "zod";

const categorySchema = z.object({
  name: z.string().min(1, "Nama kategori harus diisi"),
  type: z.enum(["income", "expense"], { errorMap: () => ({ message: "Tipe harus dipilih" }) }),
});

interface Category {
  id: string;
  name: string;
  type: string;
  created_at: string;
}

export function CategoryManagementDialog({ onSuccess }: { onSuccess?: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newCategory, setNewCategory] = useState({ name: "", type: "income" as "income" | "expense" });
  const [editCategory, setEditCategory] = useState({ name: "", type: "income" as "income" | "expense" });

  useEffect(() => {
    if (open) {
      fetchCategories();
    }
  }, [open]);

  const fetchCategories = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("transaction_categories")
      .select("*")
      .order("type")
      .order("name");

    if (error) {
      toast.error("Gagal memuat kategori");
    } else {
      setCategories(data || []);
    }
    setLoading(false);
  };

  const handleAdd = async (e?: React.FormEvent) => {
    e?.preventDefault();
    try {
      const validated = categorySchema.parse(newCategory);

      const { error } = await supabase.from("transaction_categories").insert({
        name: validated.name,
        type: validated.type,
      });

      if (error) throw error;

      toast.success("Kategori berhasil ditambahkan");
      setNewCategory({ name: "", type: "income" });
      await fetchCategories();
      onSuccess?.();
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        toast.error("Gagal menambahkan kategori: " + error.message);
      }
    }
  };

  const handleEdit = async (id: string, e?: React.FormEvent) => {
    e?.preventDefault();
    try {
      const validated = categorySchema.parse(editCategory);

      const { error } = await supabase
        .from("transaction_categories")
        .update({
          name: validated.name,
          type: validated.type,
        })
        .eq("id", id);

      if (error) throw error;

      toast.success("Kategori berhasil diperbarui");
      setEditingId(null);
      await fetchCategories();
      onSuccess?.();
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        toast.error("Gagal memperbarui kategori: " + error.message);
      }
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Yakin ingin menghapus kategori "${name}"? Ini tidak akan menghapus transaksi yang sudah menggunakan kategori ini.`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from("transaction_categories")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast.success("Kategori berhasil dihapus");
      fetchCategories();
      onSuccess?.();
    } catch (error: any) {
      toast.error("Gagal menghapus kategori: " + error.message);
    }
  };

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setEditCategory({ name: category.name, type: category.type as "income" | "expense" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditCategory({ name: "", type: "income" });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <FolderKanban className="h-4 w-4 mr-2" />
          Kelola Kategori
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FolderKanban className="h-5 w-5" />
            Kelola Kategori Transaksi
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Add New Category */}
          <div className="p-4 border border-border rounded-lg bg-muted/30">
            <h3 className="font-semibold mb-3 text-sm">Tambah Kategori Baru</h3>
            <div className="flex gap-2 items-end">
              <div className="flex-1 space-y-2">
                <Label>Nama Kategori</Label>
                <Input
                  value={newCategory.name}
                  onChange={(e) =>
                    setNewCategory({ ...newCategory, name: e.target.value })
                  }
                  placeholder="Contoh: Donasi, Event, Operasional"
                />
              </div>
              <div className="w-40 space-y-2">
                <Label>Tipe</Label>
                <Select
                  value={newCategory.type}
                  onValueChange={(value: "income" | "expense") =>
                    setNewCategory({ ...newCategory, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="income">Pemasukan</SelectItem>
                    <SelectItem value="expense">Pengeluaran</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAdd}>
                <Plus className="h-4 w-4 mr-2" />
                Tambah
              </Button>
            </div>
          </div>

          {/* Categories List */}
          <div>
            <h3 className="font-semibold mb-3 text-sm">Daftar Kategori</h3>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nama Kategori</TableHead>
                      <TableHead>Tipe</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-muted-foreground">
                          Belum ada kategori
                        </TableCell>
                      </TableRow>
                    ) : (
                      categories.map((category) => (
                        <TableRow key={category.id}>
                          <TableCell>
                            {editingId === category.id ? (
                              <Input
                                value={editCategory.name}
                                onChange={(e) =>
                                  setEditCategory({ ...editCategory, name: e.target.value })
                                }
                                className="h-8"
                              />
                            ) : (
                              <span className="font-medium">{category.name}</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {editingId === category.id ? (
                              <Select
                                value={editCategory.type}
                                onValueChange={(value: "income" | "expense") =>
                                  setEditCategory({ ...editCategory, type: value })
                                }
                              >
                                <SelectTrigger className="h-8 w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="income">Pemasukan</SelectItem>
                                  <SelectItem value="expense">Pengeluaran</SelectItem>
                                </SelectContent>
                              </Select>
                            ) : (
                              <Badge
                                variant={category.type === "income" ? "default" : "destructive"}
                                className="font-normal"
                              >
                                {category.type === "income" ? "Pemasukan" : "Pengeluaran"}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            {editingId === category.id ? (
                              <div className="flex gap-1 justify-end">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleEdit(category.id);
                                  }}
                                >
                                  <Check className="h-4 w-4 text-green-600" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={cancelEdit}
                                >
                                  <X className="h-4 w-4 text-muted-foreground" />
                                </Button>
                              </div>
                            ) : (
                              <div className="flex gap-1 justify-end">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => startEdit(category)}
                                >
                                  <Pencil className="h-4 w-4 text-muted-foreground" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleDelete(category.id, category.name)}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-4 border-t">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Tutup
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
