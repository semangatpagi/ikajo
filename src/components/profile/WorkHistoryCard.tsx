import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Building2, Plus, Trash2 } from "lucide-react";

interface WorkExperience {
  id: string;
  company: string;
  position: string;
  start_year: number;
  end_year?: number | null;
  description: string;
}

interface WorkHistoryCardProps {
  editing: boolean;
  data: WorkExperience[];
  onChange: (data: WorkExperience[]) => void;
}

export function WorkHistoryCard({ editing, data, onChange }: WorkHistoryCardProps) {
  const addWork = () => {
    onChange([...data, { id: crypto.randomUUID(), company: "", position: "", start_year: new Date().getFullYear(), end_year: null, description: "" }]);
  };

  const removeWork = (id: string) => {
    onChange(data.filter(work => work.id !== id));
  };

  const updateWork = (id: string, field: keyof WorkExperience, value: string | number | null) => {
    onChange(data.map(work => work.id === id ? { ...work, [field]: value } : work));
  };

  return (
    <Card className="bg-background/40 backdrop-blur-xl border-border/50">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          Riwayat Pekerjaan
        </CardTitle>
        {editing && (
          <Button onClick={addWork} size="sm" variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Tambah
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {data.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">
            {editing ? "Klik tombol 'Tambah' untuk menambahkan riwayat pekerjaan" : "Belum ada riwayat pekerjaan"}
          </p>
        ) : (
          data.map((work) => (
            <div key={work.id} className="p-4 border rounded-lg space-y-3 relative">
              {editing && (
                <Button
                  onClick={() => removeWork(work.id)}
                  size="icon"
                  variant="ghost"
                  className="absolute top-2 right-2"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              )}
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <Label>Perusahaan</Label>
                  {editing ? (
                    <Input
                      value={work.company}
                      onChange={(e) => updateWork(work.id, "company", e.target.value)}
                      placeholder="e.g. PT Kimia Farma"
                    />
                  ) : (
                    <p className="text-lg mt-1">{work.company || "-"}</p>
                  )}
                </div>
                <div>
                  <Label>Posisi</Label>
                  {editing ? (
                    <Input
                      value={work.position}
                      onChange={(e) => updateWork(work.id, "position", e.target.value)}
                      placeholder="e.g. Senior Analyst"
                    />
                  ) : (
                    <p className="text-lg mt-1">{work.position || "-"}</p>
                  )}
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <Label>Tahun Mulai</Label>
                  {editing ? (
                    <Input
                      type="number"
                      value={work.start_year}
                      onChange={(e) => updateWork(work.id, "start_year", parseInt(e.target.value))}
                    />
                  ) : (
                    <p className="text-lg mt-1">{work.start_year}</p>
                  )}
                </div>
                <div>
                  <Label>Tahun Selesai (kosongkan jika masih bekerja)</Label>
                  {editing ? (
                    <Input
                      type="number"
                      value={work.end_year || ""}
                      onChange={(e) => updateWork(work.id, "end_year", e.target.value ? parseInt(e.target.value) : null)}
                      placeholder="Present"
                    />
                  ) : (
                    <p className="text-lg mt-1">{work.end_year || "Present"}</p>
                  )}
                </div>
              </div>
              <div>
                <Label>Deskripsi</Label>
                {editing ? (
                  <Textarea
                    value={work.description}
                    onChange={(e) => updateWork(work.id, "description", e.target.value)}
                    rows={2}
                    placeholder="Jelaskan tanggung jawab dan pencapaian Anda"
                  />
                ) : (
                  <p className="text-lg mt-1">{work.description || "-"}</p>
                )}
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
