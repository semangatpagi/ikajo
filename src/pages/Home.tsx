import PublicHeader from "../components/PublicHeader";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import {
  Users,
  Rss,
  Calendar,
  ShoppingCart,
  Briefcase,
  MapPin,
  Phone,
  Mail,
  Facebook,
  Twitter,
  Instagram,
  ArrowRight,
  Quote,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import logoIKASMAK from "@/assets/logoIKASMAK.png";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { AspectRatio } from "@/components/ui/aspect-ratio";
interface News {
  id: string;
  title: string;
  excerpt: string;
  image_url: string;
  permalink: string;
  created_at: string;
  featured: boolean;
}
interface Sponsor {
  id: string;
  slot_number: number;
  logo_url: string;
  link_url: string | null;
}

const PLACEHOLDER_IMAGE = "https://xmzydscfhbyufbnzzjfk.supabase.co/storage/v1/object/public/public-image//SPACE_AVAILABLE.png";

const Home = () => {
  const [featuredNews, setFeaturedNews] = useState<News[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);

  useEffect(() => {
    fetchFeaturedNews();
    fetchUpcomingEvents();
    fetchSponsors();
  }, []);

  const fetchFeaturedNews = async () => {
    const { data, error } = await supabase
      .from("news")
      .select("*")
      .eq("published", true)
      .eq("featured", true)
      .order("created_at", {
        ascending: false,
      })
      .limit(3);
    if (error) {
      console.error("Error fetching featured news:", error);
      return;
    }
    if (data) {
      setFeaturedNews(data);
    }
  };

  const fetchUpcomingEvents = async () => {
    try {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("is_active", true)
        .gte("start_date", new Date().toISOString())
        .order("start_date", {
          ascending: true,
        })
        .limit(3);
      if (error) throw error;
      setUpcomingEvents(data || []);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoadingEvents(false);
    }
  };

  const fetchSponsors = async () => {
    try {
      const { data, error } = await supabase
        .from("sponsors")
        .select("id, slot_number, logo_url, link_url")
        .eq("is_active", true)
        .order("slot_number", { ascending: true });
      
      if (error) throw error;
      setSponsors(data || []);
    } catch (error) {
      console.error("Error fetching sponsors:", error);
    }
  };

  const getSponsorForSlot = (slotNumber: number) => {
    return sponsors.find((s) => s.slot_number === slotNumber);
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-background">
      <PublicHeader className="my-0 py-1" />

      {/* Hero Section with Glass Effect */}
      <section
        className="relative min-h-[90vh] flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage: "url('https://iris.smk-smakmakassar.sch.id/assets/dist/img/background-smak.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Animated Background Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-dark/80 via-primary/70 to-primary-glow/60"></div>
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-float"></div>
          <div
            className="absolute bottom-20 right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-float"
            style={{
              animationDelay: "2s",
            }}
          ></div>
          <div
            className="absolute top-1/2 left-1/2 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-float"
            style={{
              animationDelay: "4s",
            }}
          ></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Glass Card Content */}
            <div className="glass-card p-6 sm:p-8 lg:p-12 animate-scale-in backdrop-blur-xl">
              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-white leading-tight">
                  Selamat Datang di Official Website
                  <br />
                  <span className="text-navy">IKA SAKMA/SMAK</span>
                  <br />
                  MAKASSAR
                </h1>
              </div>
              <p className="text-white/90 text-sm sm:text-base lg:text-lg mb-6 lg:mb-8 leading-relaxed">
                Website ini adalah wadah untuk mempererat silaturahmi dengan almamater SAKMA/SMAKMA, memperluas koneksi,
                mulai dari rangkaian acara pertemuan, program volunteer, hingga update informasi terkini seputar
                almamater dan berbagai kegiatan lainnya.
              </p>
              <Link to="/register">
                <Button className="bg-white text-primary hover:bg-white/90 hover:scale-105 font-semibold px-6 sm:px-8 py-4 sm:py-6 text-base sm:text-lg rounded-full transition-all shadow-lg w-full sm:w-auto">
                  Registrasi
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>

            {/* Logo Circle - Hidden on mobile */}
            <div className="hidden lg:flex justify-center items-center animate-float">
              <div className="glass-card w-72 h-72 xl:w-80 xl:h-80 rounded-full flex items-center justify-center shadow-2xl">
                <img src={logoIKASMAK} alt="IKA SMAK Logo" className="w-48 h-48 xl:w-56 xl:h-56 object-contain" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section with Glass Cards */}
      <section className="py-12 lg:py-16 -mt-12 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-6">
            {[
              {
                icon: Users,
                label: "Temukan Jaringan Alumni",
                link: "/alumni/list",
              },
              {
                icon: Rss,
                label: "Update Info Terbaru",
                link: "/kabarIKA",
              },
              {
                icon: Calendar,
                label: "Event Terdekat Alumni",
                link: "#events",
              },
              {
                icon: ShoppingCart,
                label: "Jelajahi Produk & Jasa Alumni",
                link: "/products",
              },
              {
                icon: Briefcase,
                label: "Talent Profesional Alumni",
                link: "/industrial-relation",
              },
            ].map((item, i) => (
              <Link to={item.link} key={i}>
                <div className="glass-card p-4 lg:p-6 flex flex-col items-center text-center group cursor-pointer hover:scale-105 transition-all h-full">
                  <div className="w-14 h-14 lg:w-20 lg:h-20 bg-gradient-to-br from-primary to-primary-glow rounded-full flex items-center justify-center mb-3 lg:mb-4 group-hover:shadow-lg transition-all">
                    <item.icon className="w-7 h-7 lg:w-10 lg:h-10 text-white" />
                  </div>
                  <p className="text-xs lg:text-sm text-foreground font-semibold leading-tight">{item.label}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sponsor Section with Glass Effect */}
      <section className="py-12 lg:py-16 bg-gradient-to-r from-primary/5 via-background to-primary-glow/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl lg:text-3xl font-bold text-primary mb-6 lg:mb-8">Sponsor Kami</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {[1, 2, 3, 4].map((slotNumber) => {
              const sponsor = getSponsorForSlot(slotNumber);
              
              const content = (
                <div className="glass-card overflow-hidden hover:scale-105 transition-all cursor-pointer group">
                  <AspectRatio ratio={4 / 5}>
                    <div className="w-full h-full flex items-center justify-center p-6 lg:p-8">
                      <img
                        src={sponsor?.logo_url || PLACEHOLDER_IMAGE}
                        alt={sponsor ? `Sponsor ${slotNumber}` : "Space Available"}
                        className="w-full h-full object-contain opacity-60 group-hover:opacity-100 transition-opacity"
                      />
                    </div>
                  </AspectRatio>
                </div>
              );

              if (sponsor?.link_url) {
                return (
                  <a 
                    key={slotNumber} 
                    href={sponsor.link_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    {content}
                  </a>
                );
              }

              return <div key={slotNumber}>{content}</div>;
            })}
          </div>
          <div className="text-right mt-6">
            <Link
              to="/contactus"
              className="text-primary font-semibold text-sm lg:text-base hover:text-primary-glow transition-colors inline-flex items-center gap-2"
            >
              Mulai Sponsorship
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Alumni Network Section with Glass */}
      <section className="py-12 lg:py-20 bg-background relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="order-2 md:order-1">
              <img
                src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=800"
                alt="Alumni Network"
                className="rounded-2xl shadow-2xl w-full h-64 lg:h-96 object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="order-1 md:order-2">
              <h2 className="text-2xl lg:text-4xl font-bold text-primary mb-4 lg:mb-6">
                Jaringan Alumni di Seluruh Indonesia
              </h2>
              <p className="text-foreground/80 text-sm lg:text-base mb-6 lg:mb-8 leading-relaxed">
                Jelajahi jaringan alumni IKA SMAK di wilayah Anda, terhubung melalui minat atau latar belakang yang
                sama, dan temukan profesional untuk industri Anda.
              </p>
              <Link to="/alumni">
                <Button className="bg-gradient-to-r from-primary to-primary-glow hover:scale-105 text-white rounded-full font-semibold px-6 lg:px-8 py-4 lg:py-6 text-sm lg:text-base transition-all shadow-lg">
                  Terhubung dengan Alumni
                  <ArrowRight className="ml-2 w-4 h-4 lg:w-5 lg:h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Events Section with Glass Design */}
      <section
        id="events"
        className="py-12 lg:py-20 bg-gradient-to-br from-primary/10 via-background to-primary-glow/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Events List */}
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-primary mb-6 lg:mb-8 flex items-center gap-2">
                <Calendar className="w-6 h-6 lg:w-8 lg:h-8 text-primary-glow" />
                Event Terdekat
              </h2>
              <div className="space-y-4">
                {loadingEvents ? (
                  <div className="text-center py-8">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                  </div>
                ) : upcomingEvents.length > 0 ? (
                  upcomingEvents.map((event) => {
                    const eventDate = new Date(event.start_date);
                    return (
                      <div
                        key={event.id}
                        className="glass-card p-4 lg:p-6 flex gap-4 hover:scale-105 transition-all cursor-pointer group"
                      >
                        <div className="bg-gradient-to-br from-primary to-primary-glow text-white rounded-xl p-3 lg:p-4 flex flex-col items-center justify-center min-w-[70px] lg:min-w-[80px] group-hover:shadow-lg transition-shadow">
                          <div className="text-2xl lg:text-3xl font-bold">{format(eventDate, "dd")}</div>
                          <div className="text-xs">{format(eventDate, "MMM").toUpperCase()}</div>
                          <div className="text-xs opacity-80">{format(eventDate, "yyyy")}</div>
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground text-sm lg:text-base mb-2">{event.title}</h3>
                          <p className="text-xs lg:text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-3 h-3 lg:w-4 lg:h-4" />
                            {event.location || "Location TBA"}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-8 text-muted-foreground">Belum ada event yang akan datang</div>
                )}
              </div>
              <Button className="mt-6 bg-primary hover:bg-primary-glow text-white rounded-full w-full py-5 lg:py-6 font-semibold hover:scale-105 transition-all">
                Lihat Semua Event
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>

            {/* Featured Reuni Banner */}
            <div className="space-y-4 lg:space-y-6">
              <div className="glass-card p-6 lg:p-8 bg-gradient-to-br from-primary/20 to-primary-glow/20 hover:scale-105 transition-all">
                <div className="text-center">
                  <Calendar className="w-12 h-12 lg:w-16 lg:h-16 text-primary mx-auto mb-4" />
                  <h3 className="text-xl lg:text-2xl font-bold text-primary mb-2">Rayakan & Bersilaturahmi</h3>
                  <p className="text-lg lg:text-xl text-foreground mb-4">di Reuni</p>
                  <Link to="/events?category=reuni">
                    <Button className="bg-gradient-to-r from-primary to-primary-glow hover:scale-105 text-white rounded-full font-semibold px-6 py-3 transition-all">
                      Cek Jadwal Reuni
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* News Section with Glass Cards */}
      <section className="py-12 lg:py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-6 lg:mb-10">
            <h2 className="text-2xl lg:text-3xl font-bold text-primary flex items-center gap-2">
              <Rss className="w-6 h-6 lg:w-8 lg:h-8 text-primary-glow" />
              Berita IKA SMAK
            </h2>
            <Link to="/kabarIKA">
              <Button
                variant="link"
                className="text-primary font-semibold hover:text-primary-glow text-sm lg:text-base"
              >
                Lihat Semua
                <ArrowRight className="ml-1 w-4 h-4" />
              </Button>
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {featuredNews.length > 0 ? (
              featuredNews.map((news) => (
                <Link to={`/kabarIKA/${news.permalink}`} key={news.id}>
                  <div className="glass-card overflow-hidden hover:scale-105 transition-all group cursor-pointer">
                    <div className="relative h-48 lg:h-56 overflow-hidden">
                      <img
                        src={news.image_url || "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=500"}
                        alt={news.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-primary/50 to-transparent"></div>
                    </div>
                    <div className="p-4 lg:p-6">
                      <p className="text-xs text-muted-foreground mb-2">
                        {format(new Date(news.created_at), "dd MMM yyyy")}
                      </p>
                      <h3 className="font-semibold text-foreground text-sm lg:text-base mb-2 line-clamp-2">
                        {news.title}
                      </h3>
                      <p className="text-xs lg:text-sm text-muted-foreground mb-4 line-clamp-2">{news.excerpt}</p>
                      <Button variant="link" className="text-primary p-0 font-semibold text-sm hover:text-primary-glow">
                        Baca selengkapnya
                        <ArrowRight className="ml-1 w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center text-muted-foreground py-8">Belum ada berita unggulan</div>
            )}
          </div>
        </div>
      </section>

      {/* Testimonials Section with Glass */}
      <section className="py-12 lg:py-20 bg-gradient-to-br from-primary/5 via-primary-glow/5 to-background relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden opacity-20">
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-glow/30 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <h2 className="text-2xl lg:text-3xl font-bold text-primary mb-8 lg:mb-12 text-center flex items-center justify-center gap-2">
            <Quote className="w-6 h-6 lg:w-8 lg:h-8 text-primary-glow" />
            Alumni Experience
          </h2>
          <div className="grid sm:grid-cols-2 gap-6 lg:gap-8">
            {[
              {
                text: "Adanya web IKA ini sangat memudahkan kita mendapatkan info alumni dari semua angkatan dimana pun berada. Sangat terasa manfaatnya. Yang lama yang baru semua bersatu",
                name: "Amran Otto",
                role: "Alumni, Angkatan 37",
              },
              {
                text: "Platform yang luar biasa untuk networking dan berbagi pengalaman dengan sesama alumni SMAK Makassar.",
                name: "Aimalia Achmad",
                role: "Alumni, Angkatan 24",
              },
            ].map((testimonial, i) => (
              <div key={i} className="glass-card p-6 lg:p-8 hover:scale-105 transition-all">
                <Quote className="w-10 h-10 lg:w-12 lg:h-12 text-primary-glow/30 mb-4" />
                <p className="text-foreground/80 text-sm lg:text-base mb-6 leading-relaxed italic">
                  {testimonial.text}
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center text-white font-bold text-sm lg:text-base">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm lg:text-base">{testimonial.name}</p>
                    <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Section with Glass */}
      <section id="products" className="py-12 lg:py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-6 lg:mb-10">
            <h2 className="text-2xl lg:text-3xl font-bold text-primary flex items-center gap-2">
              <ShoppingCart className="w-6 h-6 lg:w-8 lg:h-8 text-primary-glow" />
              Produk Alumni
            </h2>
            <Link to="/products">
              <Button
                variant="link"
                className="text-primary font-semibold hover:text-primary-glow text-sm lg:text-base"
              >
                Lihat Semua
                <ArrowRight className="ml-1 w-4 h-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {[
              {
                img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
                category: "Teknologi",
                name: "Headphone Premium",
                price: "Rp 450.000",
              },
              {
                img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
                category: "Fashion",
                name: "Jam Tangan Elegan",
                price: "Rp 850.000",
              },
              {
                img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=500",
                category: "Fashion",
                name: "Sneakers Casual",
                price: "Rp 650.000",
              },
              {
                img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500",
                category: "Lifestyle",
                name: "Backpack Travel",
                price: "Rp 350.000",
              },
            ].map((product, i) => (
              <div key={i} className="glass-card overflow-hidden hover:scale-105 transition-all group cursor-pointer">
                <div className="relative h-40 lg:h-48 overflow-hidden">
                  <img
                    src={product.img}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-2 right-2">
                    <span className="bg-primary-glow/90 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full">
                      {product.category}
                    </span>
                  </div>
                </div>
                <div className="p-3 lg:p-4">
                  <h3 className="font-semibold text-foreground text-sm lg:text-base mb-2">{product.name}</h3>
                  <p className="text-xs lg:text-sm text-muted-foreground mb-2">Produk berkualitas dari alumni</p>
                  <p className="font-bold text-primary text-sm lg:text-base">{product.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section with Glass */}
      <section className="py-16 lg:py-24 relative overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-primary-glow">
        {/* Animated background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-float"></div>
          <div
            className="absolute bottom-20 right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-float"
            style={{
              animationDelay: "2s",
            }}
          ></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="glass-card p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
              <div>
                <h2 className="text-2xl lg:text-4xl font-bold text-white mb-4 lg:mb-6">
                  The Power of Alumni Connections
                </h2>
                <p className="text-white/90 text-sm lg:text-base mb-6 lg:mb-8 leading-relaxed">
                  Menjalin hubungan dengan para alumni merupakan langkah penting dalam membangun komunitas yang dinamis
                  dan memberikan manfaat timbal balik, baik bagi alumni maupun sekolah. Jejaring alumni membuka berbagai
                  peluang untuk program mentoring, pengembangan karir, dan menjalin persahabatan seumur hidup.
                </p>
                <Link to="/alumni">
                  <Button className="bg-white text-primary hover:bg-white/90 hover:scale-105 rounded-full font-semibold px-6 lg:px-8 py-4 lg:py-6 text-sm lg:text-base transition-all shadow-lg">
                    Alumni IKASMAK
                    <ArrowRight className="ml-2 w-4 h-4 lg:w-5 lg:h-5" />
                  </Button>
                </Link>
              </div>
              <div className="text-white/90">
                <p className="text-sm lg:text-base leading-relaxed mb-6">
                  Bagi sekolah, keaktifan para alumni dapat memberikan wawasan berharga, dukungan, dan sumber daya yang
                  memperkuat program pendidikan dan fasilitas. Dengan tetap terhubung, alumni turut melestarikan warisan
                  sekolah sekaligus berkontribusi dalam pertumbuhan dan kesuksesannya.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="glass-card p-4 text-center">
                    <p className="text-2xl lg:text-3xl font-bold text-white mb-1">5000+</p>
                    <p className="text-xs lg:text-sm text-white/80">Alumni Terdaftar</p>
                  </div>
                  <div className="glass-card p-4 text-center">
                    <p className="text-2xl lg:text-3xl font-bold text-white mb-1">50+</p>
                    <p className="text-xs lg:text-sm text-white/80">Event Tahunan</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
export default Home;
