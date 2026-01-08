import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Share2, Linkedin, Globe, Instagram, Facebook } from "lucide-react";

interface SocialMediaData {
  linkedin?: string;
  website?: string;
  instagram?: string;
  facebook?: string;
}

interface SocialMediaCardProps {
  editing: boolean;
  data: SocialMediaData;
  onChange: (data: SocialMediaData) => void;
}

export function SocialMediaCard({ editing, data, onChange }: SocialMediaCardProps) {
  return (
    <Card className="bg-background/40 backdrop-blur-xl border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share2 className="h-5 w-5" />
          Social Media & Website
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label className="flex items-center gap-2">
              <Linkedin className="h-4 w-4" />
              LinkedIn
            </Label>
            {editing ? (
              <Input
                value={data.linkedin || ""}
                onChange={(e) => onChange({ ...data, linkedin: e.target.value })}
                placeholder="https://linkedin.com/in/username"
              />
            ) : (
              data.linkedin ? (
                <a href={data.linkedin} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline mt-1 block">
                  {data.linkedin}
                </a>
              ) : (
                <p className="text-lg mt-1">-</p>
              )
            )}
          </div>
          <div>
            <Label className="flex items-center gap-2">
              <Globe className="h-4 w-4" />
              Website
            </Label>
            {editing ? (
              <Input
                value={data.website || ""}
                onChange={(e) => onChange({ ...data, website: e.target.value })}
                placeholder="https://yourwebsite.com"
              />
            ) : (
              data.website ? (
                <a href={data.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline mt-1 block">
                  {data.website}
                </a>
              ) : (
                <p className="text-lg mt-1">-</p>
              )
            )}
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label className="flex items-center gap-2">
              <Instagram className="h-4 w-4" />
              Instagram
            </Label>
            {editing ? (
              <Input
                value={data.instagram || ""}
                onChange={(e) => onChange({ ...data, instagram: e.target.value })}
                placeholder="@username"
              />
            ) : (
              data.instagram ? (
                <a href={`https://instagram.com/${data.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline mt-1 block">
                  {data.instagram}
                </a>
              ) : (
                <p className="text-lg mt-1">-</p>
              )
            )}
          </div>
          <div>
            <Label className="flex items-center gap-2">
              <Facebook className="h-4 w-4" />
              Facebook
            </Label>
            {editing ? (
              <Input
                value={data.facebook || ""}
                onChange={(e) => onChange({ ...data, facebook: e.target.value })}
                placeholder="https://facebook.com/username"
              />
            ) : (
              data.facebook ? (
                <a href={data.facebook} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline mt-1 block">
                  {data.facebook}
                </a>
              ) : (
                <p className="text-lg mt-1">-</p>
              )
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
