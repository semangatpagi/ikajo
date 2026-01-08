import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MapPin, Briefcase, Mail, Phone, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Navigation from "@/components/Navigation";
import { useVerificationGuard } from "@/hooks/useVerificationGuard";

interface AlumniProfile {
  id: string;
  full_name: string;
  nickname: string | null;
  email: string;
  phone: string | null;
  angkatan: number | null;
  tahun_keluar: number | null;
  provinsi: string | null;
  kota: string | null;
  domisili: string | null;
  avatar_url: string | null;
  professional_info: any;
}

interface PrivacySettings {
  show_email: boolean;
  show_phone: boolean;
  show_address: boolean;
  show_professional_info: boolean;
}

const AlumniList = () => {
  const navigate = useNavigate();
  const { isLoading: isVerifying, isVerified } = useVerificationGuard();
  const [alumni, setAlumni] = useState<AlumniProfile[]>([]);
  const [filteredAlumni, setFilteredAlumni] = useState<AlumniProfile[]>([]);
  const [privacySettings, setPrivacySettings] = useState<Record<string, PrivacySettings>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAngkatan, setSelectedAngkatan] = useState<string>("all");
  const [selectedKota, setSelectedKota] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Angkatan data from Register page
  const angkatanData = [
    { angkatan: 1, year: 1964 }, { angkatan: 2, year: 1965 }, { angkatan: 3, year: 1966 },
    { angkatan: 4, year: 1967 }, { angkatan: 5, year: 1968 }, { angkatan: 6, year: 1969 },
    { angkatan: 7, year: 1970 }, { angkatan: 8, year: 1971 }, { angkatan: 9, year: 1972 },
    { angkatan: 10, year: 1973 }, { angkatan: 11, year: 1974 }, { angkatan: 12, year: 1975 },
    { angkatan: 13, year: 1976 }, { angkatan: 14, year: 1977 }, { angkatan: 15, year: 1979 },
    { angkatan: 16, year: 1980 }, { angkatan: 17, year: 1981 }, { angkatan: 18, year: 1982 },
    { angkatan: 19, year: 1983 }, { angkatan: 20, year: 1984 }, { angkatan: 21, year: 1985 },
    { angkatan: 22, year: 1986 }, { angkatan: 23, year: 1987 }, { angkatan: 24, year: 1988 },
    { angkatan: 25, year: 1989 }, { angkatan: 26, year: 1990 }, { angkatan: 27, year: 1991 },
    { angkatan: 28, year: 1992 }, { angkatan: 29, year: 1993 }, { angkatan: 30, year: 1994 },
    { angkatan: 31, year: 1995 }, { angkatan: 32, year: 1996 }, { angkatan: 33, year: 1997 },
    { angkatan: 34, year: 1998 }, { angkatan: 35, year: 1999 }, { angkatan: 36, year: 2000 },
    { angkatan: 37, year: 2001 }, { angkatan: 38, year: 2002 }, { angkatan: 39, year: 2003 },
    { angkatan: 40, year: 2004 }, { angkatan: 41, year: 2005 }, { angkatan: 42, year: 2006 },
    { angkatan: 43, year: 2007 }, { angkatan: 44, year: 2008 }, { angkatan: 45, year: 2009 },
    { angkatan: 46, year: 2010 }, { angkatan: 47, year: 2011 }, { angkatan: 48, year: 2012 },
    { angkatan: 49, year: 2013 }, { angkatan: 50, year: 2014 }, { angkatan: 51, year: 2015 },
    { angkatan: 52, year: 2016 }, { angkatan: 53, year: 2017 }, { angkatan: 54, year: 2018 },
    { angkatan: 55, year: 2019 }, { angkatan: 56, year: 2020 }, { angkatan: 57, year: 2021 },
    { angkatan: 58, year: 2022 }, { angkatan: 59, year: 2023 }, { angkatan: 60, year: 2024 },
    { angkatan: 61, year: 2025 },
  ];

  useEffect(() => {
    fetchAlumni();
  }, []);

  useEffect(() => {
    filterAlumni();
  }, [alumni, searchTerm, selectedAngkatan, selectedKota, currentPage]);

  const fetchAlumni = async () => {
    try {
      setIsLoading(true);
      
      // Fetch all verified alumni profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from("profiles")
        .select("*")
        .eq("is_verified", true)
        .order("full_name");

      if (profilesError) throw profilesError;

      // Fetch privacy settings for all users
      const { data: privacyData, error: privacyError } = await supabase
        .from("privacy_settings")
        .select("*");

      if (privacyError) throw privacyError;

      // Map privacy settings by user_id
      const privacyMap: Record<string, PrivacySettings> = {};
      privacyData?.forEach(setting => {
        privacyMap[setting.user_id] = {
          show_email: setting.show_email ?? false,
          show_phone: setting.show_phone ?? false,
          show_address: setting.show_address ?? false,
          show_professional_info: setting.show_professional_info ?? true,
        };
      });

      setPrivacySettings(privacyMap);
      setAlumni(profilesData || []);
    } catch (error) {
      console.error("Error fetching alumni:", error);
      toast.error("Gagal memuat data alumni");
    } finally {
      setIsLoading(false);
    }
  };

  const filterAlumni = () => {
    let filtered = [...alumni];

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (a) =>
          a.full_name.toLowerCase().includes(searchLower) ||
          a.nickname?.toLowerCase().includes(searchLower) ||
          a.kota?.toLowerCase().includes(searchLower) ||
          a.domisili?.toLowerCase().includes(searchLower) ||
          getProfession(a.professional_info).toLowerCase().includes(searchLower)
      );
    }

    // Angkatan filter
    if (selectedAngkatan !== "all") {
      filtered = filtered.filter((a) => a.angkatan === parseInt(selectedAngkatan));
    }

    // Kota filter
    if (selectedKota !== "all") {
      filtered = filtered.filter((a) => a.kota === selectedKota);
    }

    setFilteredAlumni(filtered);
  };

  const getProfession = (professionalInfo: any): string => {
    if (!professionalInfo || typeof professionalInfo !== 'object') return "Alumni";
    return professionalInfo.current_position || professionalInfo.title || "Alumni";
  };

  const getPrivacySetting = (userId: string): PrivacySettings => {
    return privacySettings[userId] || {
      show_email: false,
      show_phone: false,
      show_address: false,
      show_professional_info: true,
    };
  };

  // Get unique kota for filter
  const uniqueKota = Array.from(
    new Set(
      alumni
        .map((a) => a.kota)
        .filter((k): k is string => k !== null && k !== undefined && k !== "")
    )
  ).sort();

  // Pagination
  const totalPages = Math.ceil(filteredAlumni.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedAlumni = filteredAlumni.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (isVerifying || isLoading) {
    return (
      <>
        <Navigation />
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </>
    );
  }

  if (!isVerified) {
    return null;
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Alumni IKA SMAK Makassar
            </h1>
            <p className="text-muted-foreground">
              Terhubung dengan alumni di seluruh Indonesia
            </p>
          </div>

          {/* Filters */}
          <Card className="mb-6 bg-background/40 backdrop-blur-xl border-border/50">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="search">Cari Alumni</Label>
                  <Input
                    id="search"
                    placeholder="Nama, kota, atau domisili..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="bg-background/60"
                  />
                </div>
                
                <div>
                  <Label htmlFor="angkatan">Angkatan</Label>
                  <Select
                    value={selectedAngkatan}
                    onValueChange={(value) => {
                      setSelectedAngkatan(value);
                      setCurrentPage(1);
                    }}
                  >
                    <SelectTrigger id="angkatan" className="bg-background/60">
                      <SelectValue placeholder="Semua Angkatan" />
                    </SelectTrigger>
                    <SelectContent className="bg-background border-border max-h-[300px]">
                      <SelectItem value="all">Semua Angkatan</SelectItem>
                      {angkatanData.map((item) => (
                        <SelectItem key={item.angkatan} value={item.angkatan.toString()}>
                          Angkatan {item.angkatan} ({item.year})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="kota">Kota</Label>
                  <Select
                    value={selectedKota}
                    onValueChange={(value) => {
                      setSelectedKota(value);
                      setCurrentPage(1);
                    }}
                  >
                    <SelectTrigger id="kota" className="bg-background/60">
                      <SelectValue placeholder="Semua Kota" />
                    </SelectTrigger>
                    <SelectContent className="bg-background border-border max-h-[300px]">
                      <SelectItem value="all">Semua Kota</SelectItem>
                      {uniqueKota.map((kota) => (
                        <SelectItem key={kota} value={kota}>
                          {kota}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results count */}
          <div className="mb-4 text-sm text-muted-foreground">
            Menampilkan {paginatedAlumni.length} dari {filteredAlumni.length} alumni
          </div>

          {/* Alumni grid */}
          {paginatedAlumni.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {paginatedAlumni.map((alumnus) => {
                const privacy = getPrivacySetting(alumnus.id);
                const profession = getProfession(alumnus.professional_info);

                return (
                  <Card 
                    key={alumnus.id} 
                    className="bg-background/40 backdrop-blur-xl border-border/50 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 overflow-hidden cursor-pointer group"
                    onClick={() => navigate(`/alumni/${alumnus.id}`)}
                  >
                    <div className="relative h-32 bg-gradient-to-br from-primary/20 to-primary/5 group-hover:from-primary/30 group-hover:to-primary/10 transition-colors duration-300">
                      <Avatar className="absolute -bottom-8 left-1/2 -translate-x-1/2 h-24 w-24 border-4 border-background ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all duration-300">
                        <AvatarImage src={alumnus.avatar_url || undefined} />
                        <AvatarFallback className="text-lg font-semibold bg-primary/10 group-hover:bg-primary/20 transition-colors duration-300">
                          {alumnus.full_name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                    
                    <CardContent className="pt-12 pb-6 text-center space-y-3">
                      <div>
                        <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors duration-300">
                          {alumnus.full_name}
                        </h3>
                        {alumnus.nickname && (
                          <p className="text-sm text-muted-foreground">
                            ({alumnus.nickname})
                          </p>
                        )}
                      </div>

                      {alumnus.angkatan && (
                        <Badge variant="outline" className="bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors duration-300">
                          Angkatan {alumnus.angkatan}
                        </Badge>
                      )}

                      {privacy.show_professional_info && profession && (
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                          <Briefcase className="h-4 w-4" />
                          <span className="line-clamp-1">{profession}</span>
                        </div>
                      )}

                      {privacy.show_address && (alumnus.kota || alumnus.domisili) && (
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span className="line-clamp-1">{alumnus.kota || alumnus.domisili}</span>
                        </div>
                      )}

                      <div className="pt-3 space-y-2">
                        {privacy.show_email && alumnus.email && (
                          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                            <Mail className="h-3 w-3" />
                            <span className="truncate">{alumnus.email}</span>
                          </div>
                        )}
                        
                        {privacy.show_phone && alumnus.phone && (
                          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                            <Phone className="h-3 w-3" />
                            <span>{alumnus.phone}</span>
                          </div>
                        )}
                      </div>

                      <div className="pt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <p className="text-xs text-primary font-medium">
                          Klik untuk lihat profil lengkap →
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="bg-background/40 backdrop-blur-xl border-border/50">
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">
                  Tidak ada alumni yang ditemukan
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedAngkatan("all");
                    setSelectedKota("all");
                    setCurrentPage(1);
                  }}
                  className="mt-4"
                >
                  Reset Filter
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Sebelumnya
              </Button>
              
              <div className="flex items-center gap-2">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      onClick={() => handlePageChange(pageNum)}
                      className="w-10"
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Selanjutnya
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AlumniList;
