import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Briefcase } from "lucide-react";

interface ProfessionalInfoData {
  title?: string;
  company?: string;
  years_experience?: number;
  specialization?: string;
  description?: string;
}

interface ProfessionalInfoCardProps {
  editing: boolean;
  data: ProfessionalInfoData;
  onChange: (data: ProfessionalInfoData) => void;
}

export function ProfessionalInfoCard({ editing, data, onChange }: ProfessionalInfoCardProps) {
  return (
    <Card className="bg-background/40 backdrop-blur-xl border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Briefcase className="h-5 w-5" />
          Informasi Professional
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label>Posisi/Jabatan</Label>
            {editing ? (
              <Input
                value={data.title || ""}
                onChange={(e) => onChange({ ...data, title: e.target.value })}
                placeholder="e.g. Senior Analyst"
              />
            ) : (
              <p className="text-lg mt-1">{data.title || "-"}</p>
            )}
          </div>
          <div>
            <Label>Perusahaan</Label>
            {editing ? (
              <Input
                value={data.company || ""}
                onChange={(e) => onChange({ ...data, company: e.target.value })}
                placeholder="e.g. PT Kimia Farma"
              />
            ) : (
              <p className="text-lg mt-1">{data.company || "-"}</p>
            )}
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label>Pengalaman (tahun)</Label>
            {editing ? (
              <Input
                type="number"
                value={data.years_experience || ""}
                onChange={(e) => onChange({ ...data, years_experience: parseInt(e.target.value) || 0 })}
                placeholder="e.g. 5"
              />
            ) : (
              <p className="text-lg mt-1">{data.years_experience ? `${data.years_experience} tahun` : "-"}</p>
            )}
          </div>
          <div>
            <Label>Spesialisasi</Label>
            {editing ? (
              <Input
                value={data.specialization || ""}
                onChange={(e) => onChange({ ...data, specialization: e.target.value })}
                placeholder="e.g. Analytical Chemistry"
              />
            ) : (
              <p className="text-lg mt-1">{data.specialization || "-"}</p>
            )}
          </div>
        </div>
        <div>
          <Label>Deskripsi</Label>
          {editing ? (
            <Textarea
              value={data.description || ""}
              onChange={(e) => onChange({ ...data, description: e.target.value })}
              rows={3}
              placeholder="Jelaskan tentang pekerjaan dan tanggung jawab Anda"
            />
          ) : (
            <p className="text-lg mt-1">{data.description || "-"}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
