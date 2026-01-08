import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UserPlus, LogIn, Users, Calendar, Briefcase, Gift } from "lucide-react";
import logoIKASMAK from "@/assets/logoIKASMAK.png";
import { supabase } from "@/integrations/supabase/client";

const WelcomeAlumni = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        navigate("/alumni/list");
      }
    };

    checkAuth();
  }, [navigate]);
  const features = [
    {
      icon: Users,
      title: "Jaringan Alumni",
      description: "Terhubung dengan ribuan alumni di seluruh Indonesia"
    },
    {
      icon: Calendar,
      title: "Event Eksklusif",
      description: "Akses ke reuni, workshop, dan acara networking"
    },
    {
      icon: Briefcase,
      title: "Info Karir",
      description: "Lowongan kerja eksklusif untuk alumni"
    },
    {
      icon: Gift,
      title: "Benefit Member",
      description: "Diskon produk alumni dan berbagai keuntungan lainnya"
    }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-primary-glow">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-white/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }}></div>
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-12 min-h-screen flex items-center">
        <div className="w-full max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left column - Welcome message */}
            <div className="space-y-8 animate-fade-up">
              <Link to="/" className="inline-block">
                <img src={logoIKASMAK} alt="IKA SMAK" className="h-24 w-auto" />
              </Link>
              
              <div className="space-y-4">
                <h1 className="text-5xl lg:text-6xl font-bold text-white leading-tight">
                  Selamat Datang di
                  <span className="block mt-2">
                    Member Area
                  </span>
                </h1>
                <p className="text-xl text-white/80 leading-relaxed">
                  Bergabunglah dengan komunitas alumni IKA SMAK dan nikmati berbagai 
                  keuntungan eksklusif untuk mengembangkan karir dan memperluas jaringan profesional Anda.
                </p>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register" className="flex-1">
                  <Button 
                    size="lg" 
                    className="w-full bg-white text-primary hover:bg-white/90 font-semibold py-6 text-lg transition-all hover:scale-105 group"
                  >
                    <UserPlus className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
                    Daftar Alumni
                  </Button>
                </Link>
                <Link to="/login" className="flex-1">
                  <Button 
                    size="lg" 
                    variant="outline"
                    className="w-full bg-white/10 text-white border-white/30 hover:bg-white/20 font-semibold py-6 text-lg transition-all hover:scale-105 group backdrop-blur-sm"
                  >
                    <LogIn className="w-5 h-5 mr-2 group-hover:translate-x-1 transition-transform" />
                    Masuk
                  </Button>
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 pt-8">
                <div className="glass-card p-4 text-center">
                  <div className="text-3xl font-bold text-white">2000+</div>
                  <div className="text-sm text-white/70 mt-1">Alumni</div>
                </div>
                <div className="glass-card p-4 text-center">
                  <div className="text-3xl font-bold text-white">50+</div>
                  <div className="text-sm text-white/70 mt-1">Events/Tahun</div>
                </div>
                <div className="glass-card p-4 text-center">
                  <div className="text-3xl font-bold text-white">100+</div>
                  <div className="text-sm text-white/70 mt-1">Lowongan</div>
                </div>
              </div>
            </div>

            {/* Right column - Features */}
            <div className="space-y-6 animate-fade-up" style={{ animationDelay: '0.2s' }}>
              <div className="glass-card p-8">
                <h2 className="text-2xl font-bold text-white mb-6">Keuntungan Menjadi Member</h2>
                <div className="space-y-4">
                  {features.map((feature, index) => (
                    <Card 
                      key={index} 
                      className="bg-white/10 border-white/20 backdrop-blur-sm hover:bg-white/20 transition-all hover:scale-105 cursor-pointer"
                    >
                      <CardContent className="p-4 flex items-start gap-4">
                        <div className="bg-white/20 p-3 rounded-lg">
                          <feature.icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-white mb-1">{feature.title}</h3>
                          <p className="text-sm text-white/70">{feature.description}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Testimonial */}
              <div className="glass-card p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white font-bold">
                    A
                  </div>
                  <div className="flex-1">
                    <p className="text-white/90 italic mb-2">
                      "Bergabung dengan IKA SMAK membuka banyak peluang karir dan networking yang luar biasa!"
                    </p>
                    <p className="text-sm text-white/70">— Ahmad, Alumni 2015</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeAlumni;
