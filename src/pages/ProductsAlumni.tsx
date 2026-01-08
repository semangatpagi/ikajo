import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import PublicHeader from "@/components/PublicHeader";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShoppingCart, MapPin, Phone, Mail, Search, ExternalLink, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface Store {
  id: string;
  store_name: string;
  store_type: string;
  description: string;
  image_url: string | null;
  location: string | null;
  contact_info: any;
  is_active: boolean;
  user_id: string;
  profiles: {
    full_name: string;
    avatar_url: string | null;
    email: string;
  };
}

const ProductsAlumni = () => {
  const [stores, setStores] = useState<Store[]>([]);
  const [filteredStores, setFilteredStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");

  useEffect(() => {
    fetchStores();
  }, []);

  useEffect(() => {
    filterStores();
  }, [searchTerm, selectedType, stores]);

  const fetchStores = async () => {
    try {
      const { data, error } = await supabase
        .from("alumni_stores")
        .select(`
          *,
          profiles!alumni_stores_user_id_fkey (
            full_name,
            avatar_url,
            email
          )
        `)
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setStores(data as any || []);
      setFilteredStores(data as any || []);
    } catch (error) {
      console.error("Error fetching stores:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterStores = () => {
    let filtered = stores;

    if (searchTerm) {
      filtered = filtered.filter(
        (store) =>
          store.store_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          store.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          store.location?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedType !== "all") {
      filtered = filtered.filter((store) => store.store_type === selectedType);
    }

    setFilteredStores(filtered);
  };

  const getWhatsAppLink = (contactInfo: any) => {
    const phone = contactInfo?.whatsapp || contactInfo?.phone;
    if (!phone) return null;
    const cleanPhone = phone.replace(/[^0-9]/g, "");
    return `https://wa.me/62${cleanPhone.startsWith("0") ? cleanPhone.slice(1) : cleanPhone}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-background">
      <PublicHeader />

      {/* Hero Section */}
      <section className="relative py-16 lg:py-24 bg-gradient-to-br from-primary-dark via-primary to-primary-glow overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }}></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <ShoppingCart className="w-16 h-16 text-white mx-auto mb-6 animate-float" />
          <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
            Produk & Jasa Alumni
          </h1>
          <p className="text-white/90 text-lg max-w-2xl mx-auto">
            Dukung bisnis sesama alumni SMAK Makassar. Temukan produk dan layanan berkualitas dari Alumni+.
          </p>
          <Badge className="mt-4 bg-white/20 text-white border-white/40 backdrop-blur-sm px-4 py-2">
            <Star className="w-4 h-4 mr-2" />
            Eksklusif untuk Alumni+
          </Badge>
        </div>
      </section>

      {/* Filter Section */}
      <section className="py-8 sticky top-0 z-20 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                placeholder="Cari produk, jasa, atau lokasi..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={selectedType === "all" ? "default" : "outline"}
                onClick={() => setSelectedType("all")}
                className="flex-1 md:flex-none"
              >
                Semua
              </Button>
              <Button
                variant={selectedType === "product" ? "default" : "outline"}
                onClick={() => setSelectedType("product")}
                className="flex-1 md:flex-none"
              >
                Produk
              </Button>
              <Button
                variant={selectedType === "service" ? "default" : "outline"}
                onClick={() => setSelectedType("service")}
                className="flex-1 md:flex-none"
              >
                Jasa
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-8 lg:py-12 bg-gradient-to-r from-primary/5 via-background to-primary-glow/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-primary mb-2">Produk Pilihan</h2>
              <p className="text-sm text-muted-foreground">Produk berkualitas dari alumni SMAK Makassar</p>
            </div>
            <Badge className="bg-primary/10 text-primary border-primary/20">
              Featured
            </Badge>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {[
              {
                img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
                category: "Teknologi",
                name: "Headphone Premium",
                price: "Rp 450.000",
                seller: "John Doe"
              },
              {
                img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
                category: "Fashion",
                name: "Jam Tangan Elegan",
                price: "Rp 850.000",
                seller: "Jane Smith"
              },
              {
                img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=500",
                category: "Fashion",
                name: "Sneakers Casual",
                price: "Rp 650.000",
                seller: "Bob Wilson"
              },
              {
                img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500",
                category: "Lifestyle",
                name: "Backpack Travel",
                price: "Rp 350.000",
                seller: "Alice Brown"
              }
            ].map((product, i) => (
              <Card key={i} className="group overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer">
                <div className="relative h-40 lg:h-48 overflow-hidden">
                  <img
                    src={product.img}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <Badge className="absolute top-2 right-2 bg-primary-glow/90 backdrop-blur-sm text-white text-xs border-none">
                    {product.category}
                  </Badge>
                </div>
                <CardContent className="p-3 lg:p-4">
                  <h3 className="font-semibold text-foreground text-sm lg:text-base mb-1 group-hover:text-primary transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-2">
                    By {product.seller}
                  </p>
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-primary text-sm lg:text-base">{product.price}</p>
                    <Button size="sm" variant="ghost" className="h-8 px-2 hover:bg-primary/10">
                      <ShoppingCart className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stores Grid */}
      <section className="py-12 lg:py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="text-2xl lg:text-3xl font-bold text-primary mb-2">Toko & Jasa Alumni+</h2>
            <p className="text-sm text-muted-foreground">Daftar lengkap produk dan jasa dari alumni SMAK Makassar</p>
          </div>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto" />
            </div>
          ) : filteredStores.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStores.map((store) => (
                <Card key={store.id} className="group overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border-border/50 bg-card/50 backdrop-blur-sm">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={store.image_url || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=500"}
                      alt={store.store_name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <Badge className="absolute top-3 right-3 bg-primary/90 backdrop-blur-sm text-white border-none">
                      {store.store_type === "product" ? "Produk" : "Jasa"}
                    </Badge>
                  </div>

                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                      {store.store_name}
                    </h3>
                    
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {store.description}
                    </p>

                    {store.location && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                        <MapPin className="w-4 h-4 text-primary" />
                        <span>{store.location}</span>
                      </div>
                    )}

                    {/* Alumni Owner Info */}
                    <div className="flex items-center gap-3 pt-4 border-t border-border/50 mb-4">
                      <Link to={`/alumni/${store.user_id}`} className="flex items-center gap-3 flex-1 hover:opacity-80 transition-opacity">
                        <Avatar className="w-10 h-10 border-2 border-primary/20">
                          <AvatarImage src={store.profiles?.avatar_url || ""} />
                          <AvatarFallback className="bg-gradient-to-br from-primary to-primary-glow text-white">
                            {store.profiles?.full_name?.charAt(0) || store.profiles?.email?.charAt(0) || "A"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">
                            {store.profiles?.full_name || store.profiles?.email}
                          </p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Star className="w-3 h-3 text-primary" />
                            Alumni+
                          </p>
                        </div>
                      </Link>
                    </div>

                    {/* Contact Buttons */}
                    <div className="flex gap-2">
                      {getWhatsAppLink(store.contact_info) && (
                        <Button
                          asChild
                          className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                        >
                          <a
                            href={getWhatsAppLink(store.contact_info)!}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Phone className="w-4 h-4 mr-2" />
                            WhatsApp
                          </a>
                        </Button>
                      )}
                      {store.contact_info?.email && (
                        <Button
                          asChild
                          variant="outline"
                          className="flex-1"
                        >
                          <a href={`mailto:${store.contact_info.email}`}>
                            <Mail className="w-4 h-4 mr-2" />
                            Email
                          </a>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <ShoppingCart className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground text-lg">
                Tidak ada produk atau jasa yang ditemukan
              </p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-br from-primary/10 via-primary-glow/10 to-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="glass-card p-8 lg:p-12">
            <Star className="w-12 h-12 text-primary mx-auto mb-4" />
            <h2 className="text-2xl lg:text-3xl font-bold text-foreground mb-4">
              Ingin Tampilkan Produk atau Jasa Anda?
            </h2>
            <p className="text-muted-foreground mb-6">
              Upgrade ke Alumni+ dan dapatkan akses eksklusif untuk menampilkan bisnis Anda di platform ini.
              Jangkau ribuan alumni SMAK Makassar!
            </p>
            <Button asChild size="lg" className="bg-gradient-to-r from-primary to-primary-glow hover:scale-105 transition-all">
              <Link to="/profile">
                Upgrade ke Alumni+
                <ExternalLink className="w-5 h-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ProductsAlumni;
