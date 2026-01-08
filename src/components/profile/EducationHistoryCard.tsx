import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { GraduationCap, Plus, Trash2 } from "lucide-react";

interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  year: number;
}

interface EducationHistoryCardProps {
  editing: boolean;
  data: Education[];
  onChange: (data: Education[]) => void;
}

export function EducationHistoryCard({ editing, data, onChange }: EducationHistoryCardProps) {
  const addEducation = () => {
    onChange([...data, { id: crypto.randomUUID(), institution: "", degree: "", field: "", year: new Date().getFullYear() }]);
  };

  const removeEducation = (id: string) => {
    onChange(data.filter(edu => edu.id !== id));
  };

  const updateEducation = (id: string, field: keyof Education, value: string | number) => {
    onChange(data.map(edu => edu.id === id ? { ...edu, [field]: value } : edu));
  };

  return (
    <Card className="bg-background/40 backdrop-blur-xl border-border/50">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5" />
          Riwayat Pendidikan
        </CardTitle>
        {editing && (
          <Button onClick={addEducation} size="sm" variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Tambah
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {data.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">
            {editing ? "Klik tombol 'Tambah' untuk menambahkan riwayat pendidikan" : "Belum ada riwayat pendidikan"}
          </p>
        ) : (
          data.map((edu, index) => (
            <div key={edu.id} className="p-4 border rounded-lg space-y-3 relative">
              {editing && (
                <Button
                  onClick={() => removeEducation(edu.id)}
                  size="icon"
                  variant="ghost"
                  className="absolute top-2 right-2"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              )}
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <Label>Institusi</Label>
                  {editing ? (
                    <Input
                      value={edu.institution}
                      onChange={(e) => updateEducation(edu.id, "institution", e.target.value)}
                      placeholder="e.g. Universitas Indonesia"
                    />
                  ) : (
                    <p className="text-lg mt-1">{edu.institution || "-"}</p>
                  )}
                </div>
                <div>
                  <Label>Jenjang</Label>
                  {editing ? (
                    <Input
                      value={edu.degree}
                      onChange={(e) => updateEducation(edu.id, "degree", e.target.value)}
                      placeholder="e.g. S1, S2, S3"
                    />
                  ) : (
                    <p className="text-lg mt-1">{edu.degree || "-"}</p>
                  )}
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <Label>Bidang Studi</Label>
                  {editing ? (
                    <Input
                      value={edu.field}
                      onChange={(e) => updateEducation(edu.id, "field", e.target.value)}
                      placeholder="e.g. Kimia"
                    />
                  ) : (
                    <p className="text-lg mt-1">{edu.field || "-"}</p>
                  )}
                </div>
                <div>
                  <Label>Tahun Lulus</Label>
                  {editing ? (
                    <Input
                      type="number"
                      value={edu.year}
                      onChange={(e) => updateEducation(edu.id, "year", parseInt(e.target.value))}
                    />
                  ) : (
                    <p className="text-lg mt-1">{edu.year}</p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
