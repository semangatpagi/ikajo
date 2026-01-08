import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Mail, Lock, User, Calendar, ArrowLeft, MapPin, Globe } from "lucide-react";
import logoIKASMAK from "@/assets/logoIKASMAK.png";

// Angkatan data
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

const indonesiaProvinces = [
  "Aceh", "Sumatera Utara", "Sumatera Barat", "Riau", "Kepulauan Riau", "Jambi",
  "Sumatera Selatan", "Bangka Belitung", "Bengkulu", "Lampung", "DKI Jakarta",
  "Jawa Barat", "Banten", "Jawa Tengah", "DI Yogyakarta", "Jawa Timur", "Bali",
  "Nusa Tenggara Barat", "Nusa Tenggara Timur", "Kalimantan Barat", "Kalimantan Tengah",
  "Kalimantan Selatan", "Kalimantan Timur", "Kalimantan Utara", "Sulawesi Utara",
  "Gorontalo", "Sulawesi Tengah", "Sulawesi Barat", "Sulawesi Selatan", "Sulawesi Tenggara",
  "Maluku", "Maluku Utara", "Papua", "Papua Barat", "Papua Tengah", "Papua Pegunungan",
  "Papua Selatan", "Papua Barat Daya"
];

const citiesByProvince: Record<string, string[]> = {
  "Aceh": ["Banda Aceh", "Langsa", "Lhokseumawe", "Sabang", "Subulussalam", "Aceh Barat", "Aceh Barat Daya", "Aceh Besar", "Aceh Jaya", "Aceh Selatan", "Aceh Singkil", "Aceh Tamiang", "Aceh Tengah", "Aceh Tenggara", "Aceh Timur", "Aceh Utara", "Bener Meriah", "Bireuen", "Gayo Lues", "Nagan Raya", "Pidie", "Pidie Jaya", "Simeulue"],
  "Sumatera Utara": ["Medan", "Binjai", "Padang Sidempuan", "Pematang Siantar", "Sibolga", "Tanjung Balai", "Tebing Tinggi", "Asahan", "Batubara", "Dairi", "Deli Serdang", "Humbang Hasundutan", "Karo", "Labuhanbatu", "Labuhanbatu Selatan", "Labuhanbatu Utara", "Langkat", "Mandailing Natal", "Nias", "Nias Barat", "Nias Selatan", "Nias Utara", "Padang Lawas", "Padang Lawas Utara", "Pakpak Bharat", "Samosir", "Serdang Bedagai", "Simalungun", "Tapanuli Selatan", "Tapanuli Tengah", "Tapanuli Utara", "Toba"],
  "Sumatera Barat": ["Padang", "Bukittinggi", "Padang Panjang", "Pariaman", "Payakumbuh", "Sawahlunto", "Solok", "Agam", "Dharmasraya", "Kepulauan Mentawai", "Lima Puluh Kota", "Padang Pariaman", "Pasaman", "Pasaman Barat", "Pesisir Selatan", "Sijunjung", "Solok", "Solok Selatan", "Tanah Datar"],
  "Riau": ["Pekanbaru", "Dumai", "Bengkalis", "Indragiri Hilir", "Indragiri Hulu", "Kampar", "Kepulauan Meranti", "Kuantan Singingi", "Pelalawan", "Rokan Hilir", "Rokan Hulu", "Siak"],
  "Kepulauan Riau": ["Batam", "Tanjung Pinang", "Bintan", "Karimun", "Kepulauan Anambas", "Lingga", "Natuna"],
  "Jambi": ["Jambi", "Sungai Penuh", "Batang Hari", "Bungo", "Kerinci", "Merangin", "Muaro Jambi", "Sarolangun", "Tanjung Jabung Barat", "Tanjung Jabung Timur", "Tebo"],
  "Sumatera Selatan": ["Palembang", "Lubuklinggau", "Pagar Alam", "Prabumulih", "Banyuasin", "Empat Lawang", "Lahat", "Muara Enim", "Musi Banyuasin", "Musi Rawas", "Musi Rawas Utara", "Ogan Ilir", "Ogan Komering Ilir", "Ogan Komering Ulu", "Ogan Komering Ulu Selatan", "Ogan Komering Ulu Timur", "Penukal Abab Lematang Ilir"],
  "Bangka Belitung": ["Pangkal Pinang", "Bangka", "Bangka Barat", "Bangka Selatan", "Bangka Tengah", "Belitung", "Belitung Timur"],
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

const countries = [
  "Amerika Serikat", "Australia", "Jepang", "Korea Selatan", "Singapura", "Malaysia",
  "Thailand", "Vietnam", "Filipina", "Inggris", "Jerman", "Prancis", "Belanda",
  "Italia", "Spanyol", "Kanada", "Selandia Baru", "China", "Hong Kong", "Taiwan",
  "Arab Saudi", "Uni Emirat Arab", "Qatar", "Lainnya"
];

const Register = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    angkatan: "",
    tahunMasuk: "",
    tahunKeluar: "",
    alamat: "",
    domisili: "Indonesia",
    provinsi: "",
    kota: "",
    negara: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Auto-fill tahunMasuk when angkatan changes
  useEffect(() => {
    if (formData.angkatan) {
      const selected = angkatanData.find(a => a.angkatan.toString() === formData.angkatan);
      if (selected) {
        setFormData(prev => ({ ...prev, tahunMasuk: selected.year.toString() }));
      }
    }
  }, [formData.angkatan]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const getGraduationYears = () => {
    if (!formData.tahunMasuk) return [];
    const yearMasuk = parseInt(formData.tahunMasuk);
    return [yearMasuk + 4, yearMasuk + 5, yearMasuk + 6];
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Password tidak cocok",
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: `https://ikasakmasmakma.or.id/login?confirmed=true`,
          data: {
            full_name: formData.fullName,
            graduation_year: formData.tahunKeluar,
            angkatan: formData.angkatan,
            tahun_masuk: formData.tahunMasuk,
            alamat: formData.alamat,
            domisili: formData.domisili,
            provinsi: formData.domisili === "Indonesia" ? formData.provinsi : null,
            kota: formData.domisili === "Indonesia" ? formData.kota : null,
            negara: formData.domisili === "Luar Negeri" ? formData.negara : null,
          },
        },
      });

      if (error) throw error;

      toast({
        title: "Registrasi Berhasil!",
        description: "Silakan cek email Anda untuk konfirmasi pendaftaran. Link berlaku selama 24 jam.",
      });

      navigate("/login");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Registrasi Gagal",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-primary-glow">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }}></div>
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-8 min-h-screen flex items-center justify-center">
        <div className="w-full max-w-md">
          {/* Back button */}
          <Link to="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>

          {/* Register card */}
          <div className="glass-card p-8 space-y-6 animate-scale-in">
            {/* Logo and title */}
            <div className="text-center space-y-4">
              <img src={logoIKASMAK} alt="IKA SMAK" className="h-20 w-auto mx-auto" />
              <div>
                <h1 className="text-3xl font-bold text-white text-center">
                  Daftar Alumni
                </h1>
                <p className="text-white/70 mt-2">Bergabung dengan komunitas alumni IKA SMAK</p>
              </div>
            </div>

            {/* Register form */}
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-white/90">Nama Lengkap</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                  <Input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Nama Lengkap Anda"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:bg-white/20 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-white/90">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="nama@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:bg-white/20 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="angkatan" className="text-white/90">Angkatan</Label>
                <Select value={formData.angkatan} onValueChange={(value) => setFormData({ ...formData, angkatan: value })}>
                  <SelectTrigger className="bg-white/10 border-white/20 text-white focus:bg-white/20">
                    <SelectValue placeholder="Pilih Angkatan" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px] bg-popover/95 backdrop-blur-xl">
                    {angkatanData.map((item) => (
                      <SelectItem key={item.angkatan} value={item.angkatan.toString()}>
                        Angkatan {item.angkatan} - {item.year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tahunMasuk" className="text-white/90">Tahun Masuk</Label>
                <Input
                  id="tahunMasuk"
                  name="tahunMasuk"
                  type="text"
                  value={formData.tahunMasuk}
                  disabled
                  className="bg-white/5 border-white/20 text-white/70 cursor-not-allowed"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tahunKeluar" className="text-white/90">Tahun Lulus</Label>
                <Select 
                  value={formData.tahunKeluar} 
                  onValueChange={(value) => setFormData({ ...formData, tahunKeluar: value })}
                  disabled={!formData.tahunMasuk}
                >
                  <SelectTrigger className="bg-white/10 border-white/20 text-white focus:bg-white/20">
                    <SelectValue placeholder="Pilih Tahun Lulus" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover/95 backdrop-blur-xl">
                    {getGraduationYears().map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="alamat" className="text-white/90">Alamat</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-white/50" />
                  <Input
                    id="alamat"
                    name="alamat"
                    type="text"
                    placeholder="Alamat lengkap"
                    value={formData.alamat}
                    onChange={handleChange}
                    required
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:bg-white/20 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-white/90">Domisili</Label>
                <RadioGroup 
                  value={formData.domisili} 
                  onValueChange={(value) => setFormData({ ...formData, domisili: value, provinsi: "", kota: "", negara: "" })}
                  className="flex gap-6"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Indonesia" id="indonesia" className="border-white/40" />
                    <Label htmlFor="indonesia" className="text-white/90 cursor-pointer">Indonesia</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Luar Negeri" id="luar-negeri" className="border-white/40" />
                    <Label htmlFor="luar-negeri" className="text-white/90 cursor-pointer">Luar Negeri</Label>
                  </div>
                </RadioGroup>
              </div>

              {formData.domisili === "Indonesia" ? (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="provinsi" className="text-white/90">Provinsi</Label>
                    <Select 
                      value={formData.provinsi} 
                      onValueChange={(value) => setFormData({ ...formData, provinsi: value, kota: "" })}
                    >
                      <SelectTrigger className="bg-white/10 border-white/20 text-white focus:bg-white/20">
                        <SelectValue placeholder="Pilih Provinsi" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px] bg-popover/95 backdrop-blur-xl">
                        {indonesiaProvinces.map((prov) => (
                          <SelectItem key={prov} value={prov}>
                            {prov}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="kota" className="text-white/90">Kota/Kabupaten</Label>
                    <Select 
                      value={formData.kota} 
                      onValueChange={(value) => setFormData({ ...formData, kota: value })}
                      disabled={!formData.provinsi}
                    >
                      <SelectTrigger className="bg-white/10 border-white/20 text-white focus:bg-white/20">
                        <SelectValue placeholder="Pilih Kota/Kabupaten" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px] bg-popover/95 backdrop-blur-xl">
                        {formData.provinsi && citiesByProvince[formData.provinsi]?.map((city) => (
                          <SelectItem key={city} value={city}>
                            {city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="negara" className="text-white/90">Negara</Label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50 z-10" />
                    <Select value={formData.negara} onValueChange={(value) => setFormData({ ...formData, negara: value })}>
                      <SelectTrigger className="pl-10 bg-white/10 border-white/20 text-white focus:bg-white/20">
                        <SelectValue placeholder="Pilih Negara" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px] bg-popover/95 backdrop-blur-xl">
                        {countries.map((country) => (
                          <SelectItem key={country} value={country}>
                            {country}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="password" className="text-white/90">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:bg-white/20 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-white/90">Konfirmasi Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:bg-white/20 transition-all"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-white text-primary hover:bg-white/90 font-semibold py-6 text-lg transition-all hover:scale-105"
              >
                {loading ? "Memproses..." : "Daftar Sekarang"}
              </Button>
            </form>

            {/* Login link */}
            <div className="text-center pt-4 border-t border-white/10">
              <p className="text-white/70">
                Sudah punya akun?{" "}
                <Link to="/login" className="text-white font-semibold hover:underline">
                  Masuk di sini
                </Link>
              </p>
            </div>
          </div>

          {/* Additional info */}
          <p className="text-white/60 text-center mt-6 text-sm">
            Dengan mendaftar, Anda menyetujui syarat dan ketentuan IKA SMAK
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
