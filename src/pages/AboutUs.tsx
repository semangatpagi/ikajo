import { useEffect, useState } from "react";
import PublicHeader from "@/components/PublicHeader";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Building2,
  Target,
  Users,
  Database,
  TrendingUp,
  Handshake,
  GraduationCap,
  Heart,
  UserPlus,
} from "lucide-react";

interface BoardMember {
  id: string;
  user_id: string | null;
  name: string;
  position: string;
  avatar_url: string | null;
  period_start: number;
  period_end: number;
}

const missions = [
  {
    icon: Building2,
    title: "Modern Structure",
    description: "Membentuk struktur organisasi pengurus yang sesuai kebutuhan masa kini.",
  },
  {
    icon: Database,
    title: "Database Alumni",
    description:
      "Menjalin kolaborasi dengan SMAK Makassar untuk membuat sistem database alumni berbasis teknologi digital.",
  },
  {
    icon: TrendingUp,
    title: "Economic Independence",
    description: "Mewujudkan kemandirian ekonomi IKA SAKMA/ SMAK Makassar dengan semangat Entrepeneurship.",
  },
  {
    icon: Handshake,
    title: "Strategic Partnership",
    description:
      "Membangun kemitraan yang baik dengan pihak SMAK Makassar, instansi pemerintahan, pihak swasta dan industri kreatif untuk penyerapan alumni.",
  },
  {
    icon: GraduationCap,
    title: "Enhancing Soft Skills Training",
    description:
      "Menyiapkan kelas pelatihan soft skill untuk alumni SMAK Makassar dan menjadi pusat penyaluran tenaga analis kimia yang kompeten.",
  },
  {
    icon: Heart,
    title: "Social Impact Concern",
    description: "Membuat program sosial yang bermanfaat untuk alumni dan siswa SMAK Makassar.",
  },
  {
    icon: UserPlus,
    title: "Strong Alumni Engagement",
    description: "Mengadakan event reuni dan kemah alumni untuk meningkatkan keakraban alumni.",
  },
];

const AboutUs = () => {
  const [boardMembers, setBoardMembers] = useState<BoardMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBoardMembers = async () => {
      const { data } = await supabase
        .from("board_members")
        .select("id, user_id, name, position, avatar_url, period_start, period_end")
        .eq("is_active", true)
        .order("position_order");

      setBoardMembers(data || []);
      setLoading(false);
    };

    fetchBoardMembers();
  }, []);

  const currentPeriod =
    boardMembers.length > 0 ? `${boardMembers[0].period_start} - ${boardMembers[0].period_end}` : "2024 - 2028";

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader className="my-0 py-1" />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-8 text-center">
            Tentang IKA SAKMA/SMAK Makassar
          </h1>

          {/* Introduction */}
          <section className="mb-16">
            <div className="prose max-w-none">
              <p className="text-lg text-muted-foreground leading-relaxed text-center max-w-4xl mx-auto">
                Organisasi IKA SAKMA/SMAK MAKASSAR adalah tempat yang dinamis bagi alumni untuk berkumpul, berbagi ide,
                dan mengeksplorasi kreativitas. Untuk menjaga keberlanjutan dan relevansi kami, kerjasama yang solid
                serta kemampuan beradaptasi dengan perubahan yang ada sangatlah penting. Dengan semangat kolaborasi,
                kita dapat mengembangkan program-program inovatif yang akan memperkaya pengalaman anggota dan memajukan
                organisasi kita ke arah yang lebih baik.
              </p>
            </div>
          </section>

          {/* Vision */}
          <section className="mb-16">
            <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-8 md:p-12 rounded-2xl border border-primary/20 shadow-lg">
              <div className="flex items-center justify-center mb-6">
                <Target className="w-12 h-12 text-primary mr-4" />
                <h2 className="text-3xl font-bold text-foreground">Visi</h2>
              </div>
              <p className="text-lg text-foreground text-center leading-relaxed">
                Menjadi organisasi alumni yang penuh keakraban, terorganisir, kreatif dan melek teknologi untuk
                mewujudkan cita-cita warga SAKMA/SMAK Makassar yang{" "}
                <span className="font-bold text-primary">BERSATU</span> untuk{" "}
                <span className="font-bold text-primary">SEJAHTERA</span>
              </p>
            </div>
          </section>

          {/* Mission */}
          <section className="mb-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">Misi</h2>
              <p className="text-muted-foreground">Program strategis untuk mencapai visi organisasi</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {missions.map((mission, index) => {
                const Icon = mission.icon;
                return (
                  <div
                    key={index}
                    className="bg-card p-6 rounded-xl border border-border hover:shadow-lg transition-shadow"
                  >
                    <Icon className="w-10 h-10 text-primary mb-4" />
                    <h3 className="text-xl font-semibold mb-3 text-foreground">{mission.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{mission.description}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* SK Kepengurusan */}
          <section className="mb-16">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-4">SK Kepengurusan</h2>
              <p className="text-muted-foreground">Surat Keputusan Kepengurusan IKA SAKMA/SMAK Makassar</p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-card p-4 rounded-xl border border-border">
                <img
                  src="https://xmzydscfhbyufbnzzjfk.supabase.co/storage/v1/object/public/public-image//SK_2.png"
                  alt="SK Kepengurusan Page 1"
                  className="w-full h-auto rounded-lg"
                />
              </div>
              <div className="bg-card p-4 rounded-xl border border-border">
                <img
                  src="https://xmzydscfhbyufbnzzjfk.supabase.co/storage/v1/object/public/public-image//SK_3.png"
                  alt="SK Kepengurusan Page 2"
                  className="w-full h-auto rounded-lg"
                />
              </div>
            </div>
          </section>

          {/* Board Members */}
          <section className="mb-16">
            <div className="text-center mb-12">
              <Users className="w-12 h-12 text-primary mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-foreground mb-4">Pengurus IKA SAKMA/SMAK Makassar</h2>
              <p className="text-muted-foreground">Periode {currentPeriod}</p>
            </div>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : boardMembers.length === 0 ? (
              <p className="text-center text-muted-foreground">Data pengurus belum tersedia</p>
            ) : (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {boardMembers.map((member) => (
                  <div
                    key={member.id}
                    className="bg-card p-6 rounded-xl border border-border text-center hover:shadow-lg transition-shadow"
                  >
                    <Avatar className="w-24 h-24 mx-auto mb-4">
                      <AvatarImage src={member.avatar_url || undefined} />
                      <AvatarFallback className="text-2xl bg-primary/10">
                        {member.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-semibold text-foreground mb-2">{member.name}</h3>
                    <p className="text-sm text-primary font-medium">{member.position}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AboutUs;
