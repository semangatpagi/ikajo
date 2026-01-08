import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { 
  Loader2, User, MapPin, GraduationCap, Phone, Mail, 
  Calendar, Briefcase, Award, ExternalLink, ArrowLeft,
  Linkedin, Globe, Instagram, Facebook
} from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { useVerificationGuard } from "@/hooks/useVerificationGuard";

interface ProfileData {
  id: string;
  full_name: string;
  nickname?: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  bio?: string;
  angkatan?: number;
  tahun_masuk?: number;
  tahun_keluar?: number;
  alamat?: string;
  domisili?: string;
  provinsi?: string;
  kota?: string;
  negara?: string;
  professional_info?: any;
  education_history?: any[];
  work_history?: any[];
  skills?: string[];
  social_media?: any;
}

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

const PublicProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isLoading: isVerifying, isVerified } = useVerificationGuard();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [privacy, setPrivacy] = useState<PrivacySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAvatarPreview, setShowAvatarPreview] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProfileData();
    }
  }, [id]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);

      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();

      if (profileError) throw profileError;

      // Fetch privacy settings
      const { data: privacyData, error: privacyError } = await supabase
        .from('privacy_settings')
        .select('*')
        .eq('user_id', id)
        .single();

      if (privacyError && privacyError.code !== 'PGRST116') {
        console.error('Privacy settings error:', privacyError);
      }

      setProfile(profileData as ProfileData);
      setPrivacy(privacyData || {
        show_email: false,
        show_phone: false,
        show_address: false,
        show_professional_info: true,
        show_education: true,
        show_work_history: true,
        show_skills: true,
        show_social_media: true,
      });
    } catch (error: any) {
      console.error('Error fetching profile:', error);
      toast.error('Gagal memuat profil alumni');
      navigate('/alumni/list');
    } finally {
      setLoading(false);
    }
  };

  if (isVerifying || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isVerified) {
    return null;
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Profil Tidak Ditemukan</h2>
          <Button onClick={() => navigate('/alumni/list')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Kembali ke Daftar Alumni
          </Button>
        </div>
      </div>
    );
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted">
      <Navigation />
      
      <main className="flex-1 container mx-auto px-4 py-6">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/alumni/list')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali ke Daftar Alumni
        </Button>

        <div className="grid gap-6 max-w-6xl mx-auto">
          {/* Header Card with Avatar and Basic Info */}
          <Card className="overflow-hidden border-2 shadow-lg hover:shadow-xl transition-shadow">
            <div className="h-32 bg-gradient-to-r from-primary to-primary/60" />
            <CardContent className="relative pt-20 pb-6">
              <div className="absolute -top-16 left-6">
                <Avatar 
                  className="h-32 w-32 border-4 border-background shadow-xl cursor-pointer hover:ring-4 hover:ring-primary/30 transition-all"
                  onClick={() => profile.avatar_url && setShowAvatarPreview(true)}
                >
                  <AvatarImage src={profile.avatar_url} alt={profile.full_name} />
                  <AvatarFallback className="text-3xl bg-primary text-primary-foreground">
                    {getInitials(profile.full_name)}
                  </AvatarFallback>
                </Avatar>
              </div>

              <div className="space-y-4">
                <div>
                  <h1 className="text-3xl font-bold">{profile.full_name}</h1>
                  {profile.nickname && (
                    <p className="text-lg text-muted-foreground">"{profile.nickname}"</p>
                  )}
                  {profile.professional_info?.title && privacy?.show_professional_info && (
                    <p className="text-lg text-muted-foreground mt-1">
                      {profile.professional_info.title}
                      {profile.professional_info.company && ` at ${profile.professional_info.company}`}
                    </p>
                  )}
                </div>

                {profile.bio && (
                  <p className="text-muted-foreground">{profile.bio}</p>
                )}

                <div className="flex flex-wrap gap-4">
                  {profile.angkatan && (
                    <Badge variant="secondary" className="text-sm">
                      <GraduationCap className="h-4 w-4 mr-1" />
                      Angkatan {profile.angkatan}
                    </Badge>
                  )}
                  {profile.domisili && (
                    <Badge variant="secondary" className="text-sm">
                      <MapPin className="h-4 w-4 mr-1" />
                      {profile.domisili}
                    </Badge>
                  )}
                </div>

                {/* Contact Info */}
                <div className="flex flex-wrap gap-4 pt-2">
                  {privacy?.show_email && profile.email && (
                    <a href={`mailto:${profile.email}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                      <Mail className="h-4 w-4" />
                      {profile.email}
                    </a>
                  )}
                  {privacy?.show_phone && profile.phone && (
                    <a href={`tel:${profile.phone}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                      <Phone className="h-4 w-4" />
                      {profile.phone}
                    </a>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Professional Information */}
            {privacy?.show_professional_info && profile.professional_info && (
              <Card className="shadow-md hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-primary" />
                    Informasi Professional
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {profile.professional_info.title && (
                    <div>
                      <p className="text-sm text-muted-foreground">Posisi</p>
                      <p className="font-medium">{profile.professional_info.title}</p>
                    </div>
                  )}
                  {profile.professional_info.company && (
                    <div>
                      <p className="text-sm text-muted-foreground">Perusahaan</p>
                      <p className="font-medium">{profile.professional_info.company}</p>
                    </div>
                  )}
                  {profile.professional_info.specialization && (
                    <div>
                      <p className="text-sm text-muted-foreground">Spesialisasi</p>
                      <p className="font-medium">{profile.professional_info.specialization}</p>
                    </div>
                  )}
                  {profile.professional_info.experience && (
                    <div>
                      <p className="text-sm text-muted-foreground">Pengalaman</p>
                      <p className="font-medium">{profile.professional_info.experience}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Education History */}
            {privacy?.show_education && profile.education_history && profile.education_history.length > 0 && (
              <Card className="shadow-md hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-primary" />
                    Riwayat Pendidikan
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {profile.education_history.map((edu: any, index: number) => (
                    <div key={index} className="space-y-1">
                      <p className="font-medium">{edu.institution}</p>
                      <p className="text-sm text-muted-foreground">
                        {edu.degree} - {edu.field}
                      </p>
                      <p className="text-sm text-muted-foreground">{edu.year}</p>
                      {index < profile.education_history!.length - 1 && (
                        <Separator className="mt-3" />
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Work History */}
          {privacy?.show_work_history && profile.work_history && profile.work_history.length > 0 && (
            <Card className="shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-primary" />
                  Riwayat Pekerjaan
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {profile.work_history.map((work: any, index: number) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium">{work.position}</p>
                        <p className="text-sm text-muted-foreground">{work.company}</p>
                      </div>
                      <Badge variant="outline">
                        {work.startDate} - {work.endDate || 'Sekarang'}
                      </Badge>
                    </div>
                    {work.description && (
                      <p className="text-sm text-muted-foreground">{work.description}</p>
                    )}
                    {index < profile.work_history!.length - 1 && (
                      <Separator className="mt-3" />
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Skills */}
          {privacy?.show_skills && profile.skills && profile.skills.length > 0 && (
            <Card className="shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-primary" />
                  Skills & Keahlian
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill: string, index: number) => (
                    <Badge key={index} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Social Media */}
          {privacy?.show_social_media && profile.social_media && (
            <Card className="shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ExternalLink className="h-5 w-5 text-primary" />
                  Social Media & Website
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  {profile.social_media.linkedin && (
                    <a 
                      href={profile.social_media.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Linkedin className="h-5 w-5" />
                      LinkedIn
                    </a>
                  )}
                  {profile.social_media.website && (
                    <a 
                      href={profile.social_media.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Globe className="h-5 w-5" />
                      Website
                    </a>
                  )}
                  {profile.social_media.instagram && (
                    <a 
                      href={profile.social_media.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Instagram className="h-5 w-5" />
                      Instagram
                    </a>
                  )}
                  {profile.social_media.facebook && (
                    <a 
                      href={profile.social_media.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Facebook className="h-5 w-5" />
                      Facebook
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Address Information */}
          {privacy?.show_address && (profile.alamat || profile.kota || profile.provinsi) && (
            <Card className="shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Informasi Alamat
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {profile.alamat && <p>{profile.alamat}</p>}
                <p className="text-muted-foreground">
                  {[profile.kota, profile.provinsi, profile.negara].filter(Boolean).join(', ')}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Footer />

      {/* Avatar Preview Dialog */}
      <Dialog open={showAvatarPreview} onOpenChange={setShowAvatarPreview}>
        <DialogContent className="max-w-2xl p-2">
          <DialogTitle className="sr-only">Foto Profil {profile?.full_name}</DialogTitle>
          {profile?.avatar_url && (
            <img 
              src={profile.avatar_url} 
              alt={profile.full_name}
              className="w-full h-auto rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PublicProfile;
