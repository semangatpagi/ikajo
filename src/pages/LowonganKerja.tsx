import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Navigation from "@/components/Navigation";
import { Briefcase, MapPin, Building2, Clock, Search, DollarSign, Mail, Phone, Globe, ChevronDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useVerificationGuard } from "@/hooks/useVerificationGuard";

interface JobVacancy {
  id: string;
  title: string;
  company_name: string;
  description: string | null;
  requirements: string | null;
  location: string | null;
  salary_range: string | null;
  job_type: string | null;
  category: string | null;
  contact_info: any;
  image_url: string | null;
  featured: boolean;
  created_at: string;
  expires_at: string | null;
}

interface JobCategory {
  id: string;
  name: string;
  slug: string;
}

export default function LowonganKerja() {
  const { isLoading: isVerifying, isVerified } = useVerificationGuard();
  const [jobs, setJobs] = useState<JobVacancy[]>([]);
  const [categories, setCategories] = useState<JobCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedJobType, setSelectedJobType] = useState<string>("all");

  useEffect(() => {
    fetchJobs();
    fetchCategories();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("job_vacancies")
        .select("*")
        .eq("is_active", true)
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) throw error;
      setJobs(data || []);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      toast.error("Gagal memuat lowongan kerja");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from("job_categories")
        .select("*")
        .order("name");

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = 
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === "all" || job.category === selectedCategory;
    const matchesJobType = selectedJobType === "all" || job.job_type === selectedJobType;

    return matchesSearch && matchesCategory && matchesJobType;
  });

  const getJobTypeBadge = (type: string | null) => {
    if (!type) return null;
    const variants: Record<string, string> = {
      "full-time": "bg-green-500/10 text-green-600 border-green-500/20",
      "part-time": "bg-blue-500/10 text-blue-600 border-blue-500/20",
      "contract": "bg-purple-500/10 text-purple-600 border-purple-500/20",
      "internship": "bg-orange-500/10 text-orange-600 border-orange-500/20",
      "freelance": "bg-pink-500/10 text-pink-600 border-pink-500/20",
    };
    return (
      <Badge variant="outline" className={variants[type]}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </Badge>
    );
  };

  if (isVerifying) {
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
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Lowongan Kerja
            </h1>
            <p className="text-muted-foreground text-lg">
              Temukan peluang karir terbaik dari jaringan alumni IKASMAK
            </p>
          </div>

          {/* Filters */}
          <Card className="bg-background/40 backdrop-blur-xl border-border/50">
            <CardContent className="pt-6">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Cari posisi atau perusahaan..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua Kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Kategori</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.name}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedJobType} onValueChange={setSelectedJobType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua Tipe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Tipe</SelectItem>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="internship">Internship</SelectItem>
                    <SelectItem value="freelance">Freelance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Job Listings */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Memuat lowongan kerja...</p>
            </div>
          ) : filteredJobs.length === 0 ? (
            <Card className="bg-background/40 backdrop-blur-xl border-border/50">
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Tidak ada lowongan kerja yang ditemukan</p>
              </CardContent>
            </Card>
          ) : (
            <Accordion type="multiple" className="space-y-4">
              {filteredJobs.map((job) => (
                <AccordionItem
                  key={job.id}
                  value={job.id}
                  className={`bg-background/40 backdrop-blur-xl border border-border/50 rounded-lg overflow-hidden hover:shadow-lg transition-all ${
                    job.featured ? "border-primary/50 shadow-primary/10" : ""
                  }`}
                >
                  <AccordionTrigger className="hover:no-underline px-6 py-4 [&[data-state=open]]:pb-2">
                    <div className="flex items-start justify-between gap-4 w-full text-left">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-xl font-semibold">{job.title}</h3>
                          {job.featured && (
                            <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20">
                              Featured
                            </Badge>
                          )}
                          {getJobTypeBadge(job.job_type)}
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Building2 className="h-4 w-4" />
                            <span>{job.company_name}</span>
                          </div>
                          {job.location && (
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              <span>{job.location}</span>
                            </div>
                          )}
                          {job.salary_range && (
                            <div className="flex items-center gap-1">
                              <DollarSign className="h-4 w-4" />
                              <span>{job.salary_range}</span>
                            </div>
                          )}
                          {job.category && (
                            <Badge variant="outline">{job.category}</Badge>
                          )}
                        </div>
                      </div>
                      {job.image_url && (
                        <img 
                          src={job.image_url} 
                          alt={job.company_name}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                      )}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-4 space-y-4">
                    {job.description && (
                      <div>
                        <h4 className="font-semibold mb-2">Deskripsi Pekerjaan</h4>
                        <p className="text-muted-foreground whitespace-pre-line">{job.description}</p>
                      </div>
                    )}
                    {job.requirements && (
                      <div>
                        <h4 className="font-semibold mb-2">Persyaratan</h4>
                        <p className="text-muted-foreground whitespace-pre-line">{job.requirements}</p>
                      </div>
                    )}
                    {job.contact_info && Object.keys(job.contact_info).length > 0 && (
                      <div className="pt-4 border-t">
                        <h4 className="font-semibold mb-3">Informasi Kontak</h4>
                        <div className="flex flex-wrap gap-4">
                          {job.contact_info.email && (
                            <a 
                              href={`mailto:${job.contact_info.email}`}
                              className="flex items-center gap-2 text-sm text-primary hover:underline"
                            >
                              <Mail className="h-4 w-4" />
                              {job.contact_info.email}
                            </a>
                          )}
                          {job.contact_info.phone && (
                            <a 
                              href={`tel:${job.contact_info.phone}`}
                              className="flex items-center gap-2 text-sm text-primary hover:underline"
                            >
                              <Phone className="h-4 w-4" />
                              {job.contact_info.phone}
                            </a>
                          )}
                          {job.contact_info.website && (
                            <a 
                              href={job.contact_info.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-sm text-primary hover:underline"
                            >
                              <Globe className="h-4 w-4" />
                              Website
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
                      <Clock className="h-3 w-3" />
                      <span>Diposting {new Date(job.created_at).toLocaleDateString("id-ID")}</span>
                      {job.expires_at && (
                        <span>• Berlaku hingga {new Date(job.expires_at).toLocaleDateString("id-ID")}</span>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>
      </div>
    </>
  );
}
