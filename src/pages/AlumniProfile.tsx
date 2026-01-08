import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { AvatarUpload } from "@/components/profile/AvatarUpload";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, User, MapPin, GraduationCap, Phone, Mail, Edit2, Save, X, Calendar, MapPinIcon, Users, Camera, Shield, Award, ExternalLink } from "lucide-react";
import { ProfessionalInfoCard } from "@/components/profile/ProfessionalInfoCard";
import { EducationHistoryCard } from "@/components/profile/EducationHistoryCard";
import { WorkHistoryCard } from "@/components/profile/WorkHistoryCard";
import { SkillsCard } from "@/components/profile/SkillsCard";
import { SocialMediaCard } from "@/components/profile/SocialMediaCard";
import { PaymentHistoryTab } from "@/components/profile/PaymentHistoryTab";
import { StoreManagementTab } from "@/components/profile/StoreManagementTab";
import { PrivacySettingsTab } from "@/components/profile/PrivacySettingsTab";
import ProfileTabSelector from "@/components/profile/ProfileTabSelector";

import ChatTab from "@/components/profile/ChatTab";
import Navigation from "@/components/Navigation";
type VerificationStatus = 'pending' | 'verified' | 'rejected';

interface AlumniProfileData {
  id: string;
  full_name: string;
  nickname: string | null;
  email: string;
  graduation_year: number | null;
  angkatan: number | null;
  tahun_masuk: number | null;
  tahun_keluar: number | null;
  phone: string | null;
  alamat: string | null;
  domisili: string | null;
  provinsi: string | null;
  kota: string | null;
  negara: string | null;
  bio: string | null;
  avatar_url: string | null;
  is_verified: boolean;
  verification_status: VerificationStatus | null;
  professional_info: any;
  education_history: any[];
  work_history: any[];
  skills: string[];
  social_media: any;
}
interface UserRoles {
  isAlumni: boolean;
  isAlumniPlus: boolean;
  isPengurus: boolean;
}
const provinsiList = ["Aceh", "Sumatera Utara", "Sumatera Barat", "Riau", "Kepulauan Riau", "Jambi", "Sumatera Selatan", "Kepulauan Bangka Belitung", "Bengkulu", "Lampung", "DKI Jakarta", "Jawa Barat", "Banten", "Jawa Tengah", "DI Yogyakarta", "Jawa Timur", "Bali", "Nusa Tenggara Barat", "Nusa Tenggara Timur", "Kalimantan Barat", "Kalimantan Tengah", "Kalimantan Selatan", "Kalimantan Timur", "Kalimantan Utara", "Sulawesi Utara", "Gorontalo", "Sulawesi Tengah", "Sulawesi Barat", "Sulawesi Selatan", "Sulawesi Tenggara", "Maluku", "Maluku Utara", "Papua", "Papua Barat", "Papua Tengah", "Papua Pegunungan", "Papua Selatan", "Papua Barat Daya"];
const citiesByProvince: Record<string, string[]> = {
  "Aceh": ["Banda Aceh", "Langsa", "Lhokseumawe", "Sabang", "Subulussalam", "Aceh Barat", "Aceh Barat Daya", "Aceh Besar", "Aceh Jaya", "Aceh Selatan", "Aceh Singkil", "Aceh Tamiang", "Aceh Tengah", "Aceh Tenggara", "Aceh Timur", "Aceh Utara", "Bener Meriah", "Bireuen", "Gayo Lues", "Nagan Raya", "Pidie", "Pidie Jaya", "Simeulue"],
  "Sumatera Utara": ["Medan", "Binjai", "Padang Sidempuan", "Pematang Siantar", "Sibolga", "Tanjung Balai", "Tebing Tinggi", "Asahan", "Batubara", "Dairi", "Deli Serdang", "Humbang Hasundutan", "Karo", "Labuhanbatu", "Labuhanbatu Selatan", "Labuhanbatu Utara", "Langkat", "Mandailing Natal", "Nias", "Nias Barat", "Nias Selatan", "Nias Utara", "Padang Lawas", "Padang Lawas Utara", "Pakpak Bharat", "Samosir", "Serdang Bedagai", "Simalungun", "Tapanuli Selatan", "Tapanuli Tengah", "Tapanuli Utara", "Toba"],
  "Sumatera Barat": ["Padang", "Bukittinggi", "Padang Panjang", "Pariaman", "Payakumbuh", "Sawahlunto", "Solok", "Agam", "Dharmasraya", "Kepulauan Mentawai", "Lima Puluh Kota", "Padang Pariaman", "Pasaman", "Pasaman Barat", "Pesisir Selatan", "Sijunjung", "Solok", "Solok Selatan", "Tanah Datar"],
  "Riau": ["Pekanbaru", "Dumai", "Bengkalis", "Indragiri Hilir", "Indragiri Hulu", "Kampar", "Kepulauan Meranti", "Kuantan Singingi", "Pelalawan", "Rokan Hilir", "Rokan Hulu", "Siak"],
  "Kepulauan Riau": ["Batam", "Tanjung Pinang", "Bintan", "Karimun", "Kepulauan Anambas", "Lingga", "Natuna"],
  "Jambi": ["Jambi", "Sungai Penuh", "Batang Hari", "Bungo", "Kerinci", "Merangin", "Muaro Jambi", "Sarolangun", "Tanjung Jabung Barat", "Tanjung Jabung Timur", "Tebo"],
  "Sumatera Selatan": ["Palembang", "Lubuklinggau", "Pagar Alam", "Prabumulih", "Banyuasin", "Empat Lawang", "Lahat", "Muara Enim", "Musi Banyuasin", "Musi Rawas", "Musi Rawas Utara", "Ogan Ilir", "Ogan Komering Ilir", "Ogan Komering Ulu", "Ogan Komering Ulu Selatan", "Ogan Komering Ulu Timur", "Penukal Abab Lematang Ilir"],
  "Kepulauan Bangka Belitung": ["Pangkal Pinang", "Bangka", "Bangka Barat", "Bangka Selatan", "Bangka Tengah", "Belitung", "Belitung Timur"],
  "Bengkulu": ["Bengkulu", "Bengkulu Selatan", "Bengkulu Tengah", "Bengkulu Utara", "Kaur", "Kepahiang", "Lebong", "Mukomuko", "Rejang Lebong", "Seluma"],
  "Lampung": ["Bandar Lampung", "Metro", "Lampung Barat", "Lampung Selatan", "Lampung Tengah", "Lampung Timur", "Lampung Utara", "Mesuji", "Pesawaran", "Pesisir Barat", "Pringsewu", "Tanggamus", "Tulang Bawang", "Tulang Bawang Barat", "Way Kanan"],
  "DKI Jakarta": ["Jakarta Pusat", "Jakarta Utara", "Jakarta Barat", "Jakarta Selatan", "Jakarta Timur", "Kepulauan Seribu"],
  "Jawa Barat": ["Bandung", "Bekasi", "Bogor", "Cimahi", "Cirebon", "Depok", "Sukabumi", "Tasikmalaya", "Banjar", "Bandung", "Bandung Barat", "Bekasi", "Bogor", "Ciamis", "Cianjur", "Cirebon", "Garut", "Indramayu", "Karawang", "Kuningan", "Majalengka", "Pangandaran", "Purwakarta", "Subang", "Sukabumi", "Sumedang", "Tasikmalaya"],
  "Banten": ["Cilegon", "Serang", "Tangerang", "Tangerang Selatan", "Lebak", "Pandeglang", "Serang", "Tangerang"],
  "Jawa Tengah": ["Magelang", "Pekalongan", "Salatiga", "Semarang", "Surakarta", "Tegal", "Banjarnegara", "Banyumas", "Batang", "Blora", "Boyolali", "Brebes", "Cilacap", "Demak", "Grobogan", "Jepara", "Karanganyar", "Kebumen", "Kendal", "Klaten", "Kudus", "Magelang", "Pati", "Pekalongan", "Pemalang", "Purbalingga", "Purworejo", "Rembang", "Semarang", "Sragen", "Sukoharjo", "Tegal", "Temanggung", "Wonogiri", "Wonosobo"],
  "DI Yogyakarta": ["Yogyakarta", "Bantul", "Gunung Kidul", "Kulon Progo", "Sleman"],
  "Jawa Timur": ["Batu", "Blitar", "Kediri", "Madiun", "Malang", "Mojokerto", "Pasuruan", "Probolinggo", "Surabaya", "Bangkalan", "Banyuwangi", "Blitar", "Bojonegoro", "Bondowoso", "Gresik", "Jember", "Jombang", "Kediri", "Lamongan", "Lumajang", "Madiun", "Magetan", "Malang", "Mojokerto", "Nganjuk", "Ngawi", "Pacitan", "Pamekasan", "Pasuruan", "Ponorogo", "Probolinggo", "Sampang", "Sidoarjo", "Situbondo", "Sumenep", "Trenggalek", "Tuban", "Tulungagung"],
  "Bali": ["Denpasar", "Badung", "Bangli", "Buleleng", "Gianyar", "Jembrana", "Karangasem", "Klungkung", "Tabanan"],
  "Nusa Tenggara Barat": ["Bima", "Mataram", "Bima", "Dompu", "Lombok Barat", "Lombok Tengah", "Lombok Timur", "Lombok Utara", "Sumbawa", "Sumbawa Barat"],
  "Nusa Tenggara Timur": ["Kupang", "Alor", "Belu", "Ende", "Flores Timur", "Kupang", "Lembata", "Malaka", "Manggarai", "Manggarai Barat", "Manggarai Timur", "Nagekeo", "Ngada", "Rote Ndao", "Sabu Raijua", "Sikka", "Sumba Barat", "Sumba Barat Daya", "Sumba Tengah", "Sumba Timur", "Timor Tengah Selatan", "Timor Tengah Utara"],
  "Kalimantan Barat": ["Pontianak", "Singkawang", "Bengkayang", "Kapuas Hulu", "Kayong Utara", "Ketapang", "Kubu Raya", "Landak", "Melawi", "Mempawah", "Sambas", "Sanggau", "Sekadau", "Sintang"],
  "Kalimantan Tengah": ["Palangka Raya", "Barito Selatan", "Barito Timur", "Barito Utara", "Gunung Mas", "Kapuas", "Katingan", "Kotawaringin Barat", "Kotawaringin Timur", "Lamandau", "Murung Raya", "Pulang Pisau", "Seruyan", "Sukamara"],
  "Kalimantan Selatan": ["Banjarmasin", "Banjarbaru", "Balangan", "Banjar", "Barito Kuala", "Hulu Sungai Selatan", "Hulu Sungai Tengah", "Hulu Sungai Utara", "Kotabaru", "Tabalong", "Tanah Bumbu", "Tanah Laut", "Tapin"],
  "Kalimantan Timur": ["Balikpapan", "Bontang", "Samarinda", "Berau", "Kutai Barat", "Kutai Kartanegara", "Kutai Timur", "Mahakam Ulu", "Paser", "Penajam Paser Utara"],
  "Kalimantan Utara": ["Tarakan", "Bulungan", "Malinau", "Nunukan", "Tana Tidung"],
  "Sulawesi Utara": ["Bitung", "Kotamobagu", "Manado", "Tomohon", "Bolaang Mongondow", "Bolaang Mongondow Selatan", "Bolaang Mongondow Timur", "Bolaang Mongondow Utara", "Kepulauan Sangihe", "Kepulauan Siau Tagulandang Biaro", "Kepulauan Talaud", "Minahasa", "Minahasa Selatan", "Minahasa Tenggara", "Minahasa Utara"],
  "Gorontalo": ["Gorontalo", "Boalemo", "Bone Bolango", "Gorontalo", "Gorontalo Utara", "Pohuwato"],
  "Sulawesi Tengah": ["Palu", "Banggai", "Banggai Kepulauan", "Banggai Laut", "Buol", "Donggala", "Morowali", "Morowali Utara", "Parigi Moutong", "Poso", "Sigi", "Tojo Una-Una", "Toli-Toli"],
  "Sulawesi Barat": ["Majene", "Mamasa", "Mamuju", "Mamuju Tengah", "Pasangkayu", "Polewali Mandar"],
  "Sulawesi Selatan": ["Makassar", "Palopo", "Parepare", "Bantaeng", "Barru", "Bone", "Bulukumba", "Enrekang", "Gowa", "Jeneponto", "Kepulauan Selayar", "Luwu", "Luwu Timur", "Luwu Utara", "Maros", "Pangkajene dan Kepulauan", "Pinrang", "Sidenreng Rappang", "Sinjai", "Soppeng", "Takalar", "Tana Toraja", "Toraja Utara", "Wajo"],
  "Sulawesi Tenggara": ["Bau-Bau", "Kendari", "Bombana", "Buton", "Buton Selatan", "Buton Tengah", "Buton Utara", "Kolaka", "Kolaka Timur", "Kolaka Utara", "Konawe", "Konawe Kepulauan", "Konawe Selatan", "Konawe Utara", "Muna", "Muna Barat", "Wakatobi"],
  "Maluku": ["Ambon", "Tual", "Buru", "Buru Selatan", "Kepulauan Aru", "Maluku Barat Daya", "Maluku Tengah", "Maluku Tenggara", "Maluku Tenggara Barat", "Seram Bagian Barat", "Seram Bagian Timur"],
  "Maluku Utara": ["Ternate", "Tidore Kepulauan", "Halmahera Barat", "Halmahera Selatan", "Halmahera Tengah", "Halmahera Timur", "Halmahera Utara", "Kepulauan Sula", "Pulau Morotai", "Pulau Taliabu"],
  "Papua": ["Jayapura", "Asmat", "Biak Numfor", "Boven Digoel", "Deiyai", "Dogiyai", "Intan Jaya", "Jayapura", "Jayawijaya", "Keerom", "Kepulauan Yapen", "Lanny Jaya", "Mamberamo Raya", "Mamberamo Tengah", "Mappi", "Merauke", "Mimika", "Nabire", "Nduga", "Paniai", "Pegunungan Bintang", "Puncak", "Puncak Jaya", "Sarmi", "Supiori", "Tolikara", "Waropen", "Yahukimo", "Yalimo"],
  "Papua Barat": ["Sorong", "Fakfak", "Kaimana", "Manokwari", "Manokwari Selatan", "Maybrat", "Pegunungan Arfak", "Raja Ampat", "Sorong", "Sorong Selatan", "Tambrauw", "Teluk Bintuni", "Teluk Wondama"],
  "Papua Tengah": ["Nabire", "Deiyai", "Dogiyai", "Intan Jaya", "Mimika", "Nabire", "Paniai", "Puncak"],
  "Papua Pegunungan": ["Jayawijaya", "Jayawijaya", "Lanny Jaya", "Mamberamo Tengah", "Nduga", "Pegunungan Bintang", "Puncak Jaya", "Tolikara", "Yahukimo", "Yalimo"],
  "Papua Selatan": ["Merauke", "Asmat", "Boven Digoel", "Mappi", "Merauke"],
  "Papua Barat Daya": ["Sorong", "Fakfak", "Kaimana", "Maybrat", "Raja Ampat", "Sorong", "Sorong Selatan", "Tambrauw"]
};
const negaraList = ["Malaysia", "Singapura", "Brunei Darussalam", "Thailand", "Filipina", "Vietnam", "Myanmar", "Australia", "Selandia Baru", "Jepang", "Korea Selatan", "China", "Taiwan", "Hong Kong", "Amerika Serikat", "Kanada", "Inggris", "Jerman", "Prancis", "Belanda", "Arab Saudi", "Uni Emirat Arab", "Lainnya"];
const angkatanOptions = Array.from({
  length: 61
}, (_, i) => {
  const year = 1964 + i + (i >= 15 ? 1 : 0);
  return {
    label: `Angkatan ${i + 1} - ${year}`,
    value: i + 1,
    year
  };
});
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
}
interface Attendance {
  id: string;
  event_id: string;
  status: string;
}
function EventList({
  profile
}: {
  profile: AlumniProfileData;
}) {
  const [events, setEvents] = useState<Event[]>([]);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmingEventId, setConfirmingEventId] = useState<string | null>(null);
  useEffect(() => {
    fetchEvents();
    fetchAttendances();
  }, [profile]);
  const fetchEvents = async () => {
    try {
      setLoading(true);

      // Check if user is pengurus
      const {
        data: roles
      } = await supabase.from("user_roles").select("role").eq("user_id", profile.id);
      const isPengurus = roles?.some(r => r.role === "superadmin" || r.role === "admin_membership" || r.role === "admin_content" || r.role === "finance");

      // Build query
      let query = supabase.from("events").select("*").eq("is_active", true).gte("start_date", new Date().toISOString()).order("start_date", {
        ascending: true
      });
      const {
        data,
        error
      } = await query;
      if (error) throw error;

      // Filter events based on user criteria
      const filteredEvents = (data || []).filter((event: Event) => {
        if (event.event_type === "ikasmak") return true;
        if (event.event_type === "angkatan" && event.angkatan === profile.angkatan) return true;
        if (event.event_type === "pengurus" && isPengurus) return true;
        return false;
      });
      setEvents(filteredEvents);
    } catch (error) {
      console.error("Error fetching events:", error);
      toast.error("Gagal memuat event");
    } finally {
      setLoading(false);
    }
  };
  const fetchAttendances = async () => {
    try {
      const {
        data,
        error
      } = await supabase.from("event_attendances").select("*").eq("user_id", profile.id);
      if (error) throw error;
      setAttendances(data || []);
    } catch (error) {
      console.error("Error fetching attendances:", error);
    }
  };
  const handleConfirmAttendance = async (eventId: string) => {
    try {
      setConfirmingEventId(eventId);
      const existingAttendance = attendances.find(a => a.event_id === eventId);
      if (existingAttendance) {
        // Remove attendance
        const {
          error
        } = await supabase.from("event_attendances").delete().eq("id", existingAttendance.id);
        if (error) throw error;
        toast.success("Konfirmasi kehadiran dibatalkan");
      } else {
        // Add attendance
        const {
          error
        } = await supabase.from("event_attendances").insert({
          event_id: eventId,
          user_id: profile.id,
          status: "confirmed"
        });
        if (error) throw error;
        toast.success("Kehadiran berhasil dikonfirmasi");
      }
      fetchAttendances();
    } catch (error) {
      console.error("Error confirming attendance:", error);
      toast.error("Gagal konfirmasi kehadiran");
    } finally {
      setConfirmingEventId(null);
    }
  };
  const getEventTypeBadge = (type: string) => {
    const badges = {
      angkatan: <Badge variant="outline" className="bg-blue-500/10 text-blue-600">Event Angkatan</Badge>,
      pengurus: <Badge variant="outline" className="bg-purple-500/10 text-purple-600">Event Pengurus</Badge>,
      ikasmak: <Badge variant="outline" className="bg-primary/10 text-primary">Event IKASMAK</Badge>
    };
    return badges[type as keyof typeof badges];
  };
  if (loading) {
    return <Card className="bg-background/40 backdrop-blur-xl border-border/50">
        <CardContent className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>;
  }
  if (events.length === 0) {
    return <Card className="bg-background/40 backdrop-blur-xl border-border/50">
        <CardHeader>
          <CardTitle>My Event</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground py-8">
            Belum ada event yang tersedia untuk Anda
          </p>
        </CardContent>
      </Card>;
  }
  return <div className="space-y-4">
      {events.map(event => {
      const isConfirmed = attendances.some(a => a.event_id === event.id);
      const isConfirming = confirmingEventId === event.id;
      return <Card key={event.id} className="bg-background/40 backdrop-blur-xl border-border/50">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-6">
                {event.image_url && <div className="w-full md:w-48 h-32 rounded-lg overflow-hidden flex-shrink-0">
                    <img src={event.image_url} alt={event.title} className="w-full h-full object-cover" />
                  </div>}
                
                <div className="flex-1 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-semibold">{event.title}</h3>
                      {getEventTypeBadge(event.event_type)}
                    </div>
                  </div>

                  {event.description && <p className="text-muted-foreground">{event.description}</p>}

                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(event.start_date).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                      </span>
                    </div>
                    
                    {event.location && <div className="flex items-center gap-2">
                        <MapPinIcon className="h-4 w-4" />
                        <span>{event.location}</span>
                      </div>}

                    {event.max_participants && <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>Max {event.max_participants} peserta</span>
                      </div>}
                  </div>

                  <div className="pt-2">
                    <Button onClick={() => handleConfirmAttendance(event.id)} disabled={isConfirming} variant={isConfirmed ? "outline" : "default"} className="w-full md:w-auto">
                      {isConfirming ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                      {isConfirmed ? "Batalkan Kehadiran" : "Konfirmasi Kehadiran"}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>;
    })}
    </div>;
}
export default function AlumniProfile() {
  const [profile, setProfile] = useState<AlumniProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<Partial<AlumniProfileData>>({});
  const [activeTab, setActiveTab] = useState("profile");
  const [userRoles, setUserRoles] = useState<UserRoles>({
    isAlumni: true,
    isAlumniPlus: false,
    isPengurus: false
  });
  const navigate = useNavigate();
  useEffect(() => {
    fetchProfile();
    fetchUserRoles();
  }, []);
  const fetchUserRoles = async () => {
    try {
      const {
        data: {
          user
        }
      } = await supabase.auth.getUser();
      if (!user) return;
      const {
        data: roles
      } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
      if (roles) {
        const isPengurus = roles.some(r => r.role === "superadmin" || r.role === "admin_membership" || r.role === "admin_content" || r.role === "finance");
        const isAlumniPlus = roles.some(r => r.role === "alumni_plus");
        setUserRoles({
          isAlumni: true,
          isAlumniPlus,
          isPengurus
        });
      }
    } catch (error) {
      console.error("Error fetching user roles:", error);
    }
  };
  const fetchProfile = async () => {
    try {
      setLoading(true);
      const {
        data: {
          user
        }
      } = await supabase.auth.getUser();
      if (!user) {
        navigate("/login");
        return;
      }
      const {
        data,
        error
      } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (error) throw error;
      const profileData = {
        ...data,
        professional_info: typeof data.professional_info === 'object' ? data.professional_info : {},
        education_history: Array.isArray(data.education_history) ? data.education_history : [],
        work_history: Array.isArray(data.work_history) ? data.work_history : [],
        skills: Array.isArray(data.skills) ? data.skills.filter((s): s is string => typeof s === 'string') : [],
        social_media: typeof data.social_media === 'object' && !Array.isArray(data.social_media) ? data.social_media : {}
      };
      setProfile(profileData);
      setFormData(profileData);
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Gagal memuat profil");
    } finally {
      setLoading(false);
    }
  };
  const handleSave = async () => {
    try {
      setSaving(true);
      const {
        error
      } = await supabase.from("profiles").update(formData).eq("id", profile?.id);
      if (error) throw error;
      toast.success("Profil berhasil diperbarui");
      setEditing(false);
      fetchProfile();
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Gagal memperbarui profil");
    } finally {
      setSaving(false);
    }
  };
  const handleAngkatanChange = (angkatan: string) => {
    const selected = angkatanOptions.find(opt => opt.value === parseInt(angkatan));
    if (selected) {
      setFormData({
        ...formData,
        angkatan: selected.value,
        tahun_masuk: selected.year
      });
    }
  };
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>;
  }
  if (!profile) {
    return <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Profil tidak ditemukan</p>
      </div>;
  }
  return <>
      <Navigation />
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 py-8 px-4">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Warning for unverified users */}
          {profile.verification_status !== 'verified' && (
            <Card className="border-yellow-500/50 bg-yellow-50 dark:bg-yellow-900/20">
              <CardContent className="py-4">
                <div className="flex items-center gap-3 text-yellow-800 dark:text-yellow-200">
                  <Shield className="h-5 w-5" />
                  <div>
                    <p className="font-semibold">Akun Anda belum terverifikasi</p>
                    <p className="text-sm opacity-80">
                      Anda hanya dapat mengakses dan mengedit profil. Setelah admin memverifikasi akun Anda, 
                      fitur lainnya akan tersedia seperti Riwayat Iuran, Event, dan Store.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          <Tabs defaultValue="profile" className="w-full" onValueChange={(value) => setActiveTab(value)} value={activeTab}>
            <ProfileTabSelector 
              tabs={[
                { value: "profile", label: "My Profile" },
                ...(profile.verification_status === 'verified' ? [
                  { value: "riwayat", label: "Riwayat Iuran" },
                  { value: "event", label: "My Event" },
                  { value: "store", label: "My Store" },
                  { value: "privacy", label: "Privacy" },
                  { value: "kta", label: "Download KTA", isNew: true },
                  { value: "chat", label: "Chatroom", isNew: true },
                ] : [])
              ]}
              currentTab={activeTab}
              onTabChange={setActiveTab}
            />

          <TabsContent value="profile" className="mt-6 space-y-8">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <AvatarUpload
                  value={formData.avatar_url || undefined}
                  onChange={async (url) => {
                    setFormData({ ...formData, avatar_url: url });
                  }}
                  userName={profile.full_name}
                  showUploadButton={editing}
                />
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                    {profile.full_name}
                  </h1>
                  {profile.nickname && <p className="text-lg text-muted-foreground">"{profile.nickname}"</p>}
                  <div className="flex gap-2 mt-2">
                    {userRoles.isAlumni && !userRoles.isAlumniPlus && <Badge variant="default"><User className="h-3 w-3 mr-1" />Alumni</Badge>}
                    {userRoles.isAlumniPlus && <Badge variant="secondary" className="bg-purple-600/10 text-purple-600 border-purple-600/20"><Award className="h-3 w-3 mr-1" />Alumni+</Badge>}
                    {userRoles.isPengurus && <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 border-blue-500/20"><Shield className="h-3 w-3 mr-1" />Pengurus</Badge>}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                {editing ? <>
                    <Button variant="outline" onClick={() => {
                    setEditing(false);
                    setFormData(profile);
                  }} disabled={saving}>
                      <X className="h-4 w-4 mr-2" />
                      Batal
                    </Button>
                    <Button onClick={handleSave} disabled={saving}>
                      {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                      Simpan
                    </Button>
                  </> : <>
                    <Button variant="outline" onClick={() => window.open(`/alumni/${profile.id}`, '_blank')} title="Lihat Profil Publik">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                    <Button onClick={() => setEditing(true)}>
                      <Edit2 className="h-4 w-4 mr-2" />
                      Edit Profil
                    </Button>
                  </>}
              </div>
            </div>


        <Card className="bg-background/40 backdrop-blur-xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Informasi Pribadi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Nama Lengkap</Label>
                {editing ? <Input value={formData.full_name || ""} onChange={e => setFormData({
                      ...formData,
                      full_name: e.target.value
                    })} /> : <p className="text-lg font-medium mt-1">{profile.full_name}</p>}
              </div>
              <div>
                <Label>Nama Panggilan</Label>
                {editing ? <Input value={formData.nickname || ""} onChange={e => setFormData({
                      ...formData,
                      nickname: e.target.value
                    })} placeholder="e.g. Budi" /> : <p className="text-lg mt-1">{profile.nickname || "-"}</p>}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email
                </Label>
                <p className="text-lg mt-1">{profile.email}</p>
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  No. Telepon
                </Label>
                {editing ? <Input value={formData.phone || ""} onChange={e => setFormData({
                      ...formData,
                      phone: e.target.value
                    })} /> : <p className="text-lg mt-1">{profile.phone || "-"}</p>}
              </div>
            </div>

            <div>
              <Label>Bio</Label>
              {editing ? <Textarea value={formData.bio || ""} onChange={e => setFormData({
                    ...formData,
                    bio: e.target.value
                  })} rows={3} /> : <p className="text-lg mt-1">{profile.bio || "-"}</p>}
            </div>
          </CardContent>
        </Card>

        <ProfessionalInfoCard editing={editing} data={formData.professional_info || {}} onChange={data => setFormData({
              ...formData,
              professional_info: data
            })} />

        <div className="grid md:grid-cols-2 gap-6">
          <EducationHistoryCard editing={editing} data={formData.education_history || []} onChange={data => setFormData({
                ...formData,
                education_history: data
              })} />

          <WorkHistoryCard editing={editing} data={formData.work_history || []} onChange={data => setFormData({
                ...formData,
                work_history: data
              })} />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <SkillsCard editing={editing} data={formData.skills || []} onChange={data => setFormData({
                ...formData,
                skills: data
              })} />

          <SocialMediaCard editing={editing} data={formData.social_media || {}} onChange={data => setFormData({
                ...formData,
                social_media: data
              })} />
        </div>

        <Card className="bg-background/40 backdrop-blur-xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Informasi Akademik
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label>Angkatan</Label>
                {editing ? <Select value={formData.angkatan?.toString()} onValueChange={handleAngkatanChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih Angkatan" />
                    </SelectTrigger>
                    <SelectContent>
                      {angkatanOptions.map(opt => <SelectItem key={opt.value} value={opt.value.toString()}>
                          {opt.label}
                        </SelectItem>)}
                    </SelectContent>
                  </Select> : <p className="text-lg mt-1">
                    {profile.angkatan ? `Angkatan ${profile.angkatan}` : "-"}
                  </p>}
              </div>
              <div>
                <Label>Tahun Masuk</Label>
                <p className="text-lg mt-1">{formData.tahun_masuk || profile.tahun_masuk || "-"}</p>
              </div>
              <div>
                <Label>Tahun Keluar</Label>
                {editing ? <Select value={formData.tahun_keluar?.toString()} onValueChange={value => setFormData({
                      ...formData,
                      tahun_keluar: parseInt(value)
                    })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih Tahun Keluar" />
                    </SelectTrigger>
                    <SelectContent>
                      {formData.tahun_masuk && [formData.tahun_masuk + 4, formData.tahun_masuk + 5, formData.tahun_masuk + 6].map(year => <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>)}
                    </SelectContent>
                  </Select> : <p className="text-lg mt-1">{profile.tahun_keluar || "-"}</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-background/40 backdrop-blur-xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Lokasi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Alamat Lengkap</Label>
              {editing ? <Textarea value={formData.alamat || ""} onChange={e => setFormData({
                    ...formData,
                    alamat: e.target.value
                  })} rows={2} /> : <p className="text-lg mt-1">{profile.alamat || "-"}</p>}
            </div>

            <div>
              <Label>Domisili</Label>
              {editing ? <RadioGroup value={formData.domisili || "Indonesia"} onValueChange={value => setFormData({
                    ...formData,
                    domisili: value
                  })}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Indonesia" id="indonesia" />
                    <Label htmlFor="indonesia">Indonesia</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Luar Negeri" id="luar-negeri" />
                    <Label htmlFor="luar-negeri">Luar Negeri</Label>
                  </div>
                </RadioGroup> : <p className="text-lg mt-1">{profile.domisili || "-"}</p>}
            </div>

            {formData.domisili === "Indonesia" ? <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Provinsi</Label>
                  {editing ? <Select value={formData.provinsi || ""} onValueChange={value => setFormData({
                      ...formData,
                      provinsi: value,
                      kota: ""
                    })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih Provinsi" />
                      </SelectTrigger>
                      <SelectContent>
                        {provinsiList.map(prov => <SelectItem key={prov} value={prov}>
                            {prov}
                          </SelectItem>)}
                      </SelectContent>
                    </Select> : <p className="text-lg mt-1">{profile.provinsi || "-"}</p>}
                </div>
                <div>
                  <Label>Kota/Kabupaten</Label>
                  {editing ? <Select value={formData.kota || ""} onValueChange={value => setFormData({
                      ...formData,
                      kota: value
                    })} disabled={!formData.provinsi}>
                      <SelectTrigger>
                        <SelectValue placeholder={formData.provinsi ? "Pilih Kota/Kabupaten" : "Pilih Provinsi terlebih dahulu"} />
                      </SelectTrigger>
                      <SelectContent>
                        {formData.provinsi && citiesByProvince[formData.provinsi]?.map(city => <SelectItem key={city} value={city}>
                            {city}
                          </SelectItem>)}
                      </SelectContent>
                    </Select> : <p className="text-lg mt-1">{profile.kota || "-"}</p>}
                </div>
              </div> : <div>
                <Label>Negara</Label>
                {editing ? <Select value={formData.negara || ""} onValueChange={value => setFormData({
                    ...formData,
                    negara: value
                  })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih Negara" />
                    </SelectTrigger>
                    <SelectContent>
                      {negaraList.map(neg => <SelectItem key={neg} value={neg}>
                          {neg}
                        </SelectItem>)}
                    </SelectContent>
                  </Select> : <p className="text-lg mt-1">{profile.negara || "-"}</p>}
              </div>}
          </CardContent>
        </Card>
          </TabsContent>

          <TabsContent value="riwayat" className="mt-6">
            <PaymentHistoryTab userId={profile.id} />
          </TabsContent>

          <TabsContent value="event" className="mt-6">
            <EventList profile={profile} />
          </TabsContent>

          <TabsContent value="store" className="mt-6">
            <StoreManagementTab userId={profile.id} />
          </TabsContent>

          <TabsContent value="privacy" className="mt-6">
            <PrivacySettingsTab userId={profile.id} />
          </TabsContent>

          <TabsContent value="kta" className="mt-6">
            <Card className="bg-background/40 backdrop-blur-xl border-border/50">
              <CardHeader>
                <CardTitle>Download KTA</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Fitur download KTA akan segera hadir.</p>
              </CardContent>
            </Card>
          </TabsContent>


          <TabsContent value="chat" className="mt-6">
            <ChatTab currentUserId={profile.id} userAngkatan={profile.angkatan} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
    </>;
}