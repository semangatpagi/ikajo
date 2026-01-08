import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Award, Plus, X } from "lucide-react";

interface SkillsCardProps {
  editing: boolean;
  data: string[];
  onChange: (data: string[]) => void;
}

export function SkillsCard({ editing, data, onChange }: SkillsCardProps) {
  const [newSkill, setNewSkill] = useState("");

  const addSkill = () => {
    if (newSkill.trim()) {
      onChange([...data, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    onChange(data.filter(s => s !== skill));
  };

  return (
    <Card className="bg-background/40 backdrop-blur-xl border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="h-5 w-5" />
          Skills & Keahlian
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {editing && (
          <div className="flex gap-2">
            <Input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addSkill()}
              placeholder="Tambahkan skill (tekan Enter)"
            />
            <Button onClick={addSkill} size="icon">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {data.length === 0 ? (
            <p className="text-muted-foreground">
              {editing ? "Tambahkan skill Anda" : "Belum ada skill yang ditambahkan"}
            </p>
          ) : (
            data.map((skill) => (
              <Badge key={skill} variant="secondary" className="text-sm py-1 px-3">
                {skill}
                {editing && (
                  <button
                    onClick={() => removeSkill(skill)}
                    className="ml-2 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </Badge>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
