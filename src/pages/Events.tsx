import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navigation from "@/components/Navigation";
import { Calendar, MapPin, Users, Clock, Search, Hash, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { useVerificationGuard } from "@/hooks/useVerificationGuard";

interface EventCategory {
  id: string;
  name: string;
  slug: string;
}

interface Event {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  start_date: string;
  end_date: string | null;
  event_type: "angkatan" | "pengurus" | "ikasmak";
  angkatan: number | null;
  max_participants: number | null;
  image_url: string | null;
  created_at: string;
  category_id: string | null;
  event_categories?: EventCategory | null;
}

export default function Events() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isLoading: isVerifying, isVerified } = useVerificationGuard();
  const [events, setEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<EventCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEventType, setSelectedEventType] = useState<string>("all");
  const [selectedAngkatan, setSelectedAngkatan] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get("category") || "all");

  useEffect(() => {
    fetchEvents();
    fetchCategories();
  }, []);

  useEffect(() => {
    // Update URL when category changes
    if (selectedCategory && selectedCategory !== "all") {
      setSearchParams({ category: selectedCategory });
    } else {
      setSearchParams({});
    }
  }, [selectedCategory, setSearchParams]);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from("event_categories")
        .select("*")
        .order("name");
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("events")
        .select("*, event_categories(*)")
        .eq("is_active", true)
        .order("start_date", { ascending: false });

      if (error) throw error;
      setEvents(data || []);
    } catch (error) {
      console.error("Error fetching events:", error);
      toast.error("Gagal memuat event");
    } finally {
      setLoading(false);
    }
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = 
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesEventType = selectedEventType === "all" || event.event_type === selectedEventType;
    const matchesAngkatan = selectedAngkatan === "all" || event.angkatan?.toString() === selectedAngkatan;
    const matchesCategory = selectedCategory === "all" || 
      (event.event_categories as EventCategory | null)?.slug === selectedCategory;

    return matchesSearch && matchesEventType && matchesAngkatan && matchesCategory;
  });

  // Get unique angkatan values for filter
  const angkatanList = Array.from(new Set(events.map(e => e.angkatan).filter(Boolean))).sort((a, b) => (b || 0) - (a || 0));

  const getEventTypeBadge = (type: string) => {
    const variants: Record<string, { label: string; className: string }> = {
      "angkatan": { 
        label: "Event Angkatan", 
        className: "bg-blue-500/10 text-blue-600 border-blue-500/20" 
      },
      "pengurus": { 
        label: "Event Pengurus", 
        className: "bg-green-500/10 text-green-600 border-green-500/20" 
      },
      "ikasmak": { 
        label: "Event IKASMAK", 
        className: "bg-purple-500/10 text-purple-600 border-purple-500/20" 
      },
    };
    const variant = variants[type];
    return (
      <Badge variant="outline" className={variant.className}>
        {variant.label}
      </Badge>
    );
  };

  const formatEventDate = (startDate: string, endDate: string | null) => {
    const start = new Date(startDate);
    const formattedStart = format(start, "dd MMM yyyy", { locale: id });
    
    if (endDate) {
      const end = new Date(endDate);
      const formattedEnd = format(end, "dd MMM yyyy", { locale: id });
      return `${formattedStart} - ${formattedEnd}`;
    }
    
    return formattedStart;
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
              Event IKASMAK
            </h1>
            <p className="text-muted-foreground text-lg">
              Jelajahi berbagai event dan kegiatan dari jaringan alumni IKASMAK
            </p>
          </div>

          {/* Filters */}
          <Card className="bg-background/40 backdrop-blur-xl border-border/50">
            <CardContent className="pt-6">
              <div className="grid md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Cari event..."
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
                      <SelectItem key={cat.id} value={cat.slug}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedEventType} onValueChange={setSelectedEventType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua Tipe Event" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Tipe Event</SelectItem>
                    <SelectItem value="angkatan">Event Angkatan</SelectItem>
                    <SelectItem value="pengurus">Event Pengurus</SelectItem>
                    <SelectItem value="ikasmak">Event IKASMAK</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedAngkatan} onValueChange={setSelectedAngkatan}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua Angkatan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Angkatan</SelectItem>
                    {angkatanList.map((angkatan) => (
                      <SelectItem key={angkatan} value={angkatan!.toString()}>
                        Angkatan {angkatan}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Event Listings */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Memuat event...</p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <Card className="bg-background/40 backdrop-blur-xl border-border/50">
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Tidak ada event yang ditemukan</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {filteredEvents.map((event) => (
                <Card 
                  key={event.id} 
                  className="bg-background/40 backdrop-blur-xl border-border/50 hover:shadow-lg transition-all hover:scale-[1.02] overflow-hidden"
                >
                  {event.image_url && (
                    <div className="w-full h-48 overflow-hidden">
                      <img 
                        src={event.image_url} 
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <CardTitle className="text-xl flex-1">{event.title}</CardTitle>
                        {getEventTypeBadge(event.event_type)}
                      </div>
                      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>{formatEventDate(event.start_date, event.end_date)}</span>
                        </div>
                        {event.location && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{event.location}</span>
                          </div>
                        )}
                        {event.angkatan && (
                          <div className="flex items-center gap-1">
                            <Hash className="h-4 w-4" />
                            <span>Angkatan {event.angkatan}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {event.description && (
                      <p className="text-muted-foreground line-clamp-3">{event.description}</p>
                    )}
                    {event.max_participants && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>Max. {event.max_participants} peserta</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t">
                      <Clock className="h-3 w-3" />
                      <span>Dibuat {format(new Date(event.created_at), "dd MMM yyyy", { locale: id })}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
