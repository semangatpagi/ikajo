import PublicHeader from "@/components/PublicHeader";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, User, ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface News {
  id: string;
  title: string;
  excerpt: string | null;
  created_at: string;
  image_url: string | null;
  category: string | null;
  permalink: string;
  author: {
    full_name: string;
  };
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

const KabarIKA = () => {
  const [news, setNews] = useState<News[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const { toast } = useToast();

  const categoryColors = [
    "bg-blue-500 hover:bg-blue-600 text-white border-blue-500",
    "bg-green-500 hover:bg-green-600 text-white border-green-500",
    "bg-purple-500 hover:bg-purple-600 text-white border-purple-500",
    "bg-orange-500 hover:bg-orange-600 text-white border-orange-500",
    "bg-pink-500 hover:bg-pink-600 text-white border-pink-500",
    "bg-teal-500 hover:bg-teal-600 text-white border-teal-500",
    "bg-indigo-500 hover:bg-indigo-600 text-white border-indigo-500",
    "bg-red-500 hover:bg-red-600 text-white border-red-500",
  ];

  const INITIAL_CATEGORY_LIMIT = 6;

  useEffect(() => {
    fetchCategories();
    fetchNews();
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from("news_categories")
        .select("*")
        .order("name");

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchNews = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from("news")
        .select(`
          *,
          author:profiles(full_name)
        `)
        .eq("published", true)
        .order("created_at", { ascending: false });

      if (selectedCategory) {
        query = query.eq("category", selectedCategory);
      }

      const { data, error } = await query;

      if (error) throw error;
      setNews(data || []);
    } catch (error) {
      console.error("Error fetching news:", error);
      toast({
        title: "Error",
        description: "Gagal memuat berita",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader className="my-0 py-1" />
      
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-8">Kabar IKA SMAK</h1>
          
          {/* Category Filter */}
          <div className="mb-8">
            <div className="flex flex-wrap gap-2 mb-3">
              <Button
                variant={selectedCategory === null ? "default" : "outline"}
                onClick={() => setSelectedCategory(null)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Semua
              </Button>
              {(showAllCategories ? categories : categories.slice(0, INITIAL_CATEGORY_LIMIT)).map((category, index) => {
                const colorClass = categoryColors[index % categoryColors.length];
                const isSelected = selectedCategory === category.slug;
                return (
                  <Button
                    key={category.id}
                    variant="outline"
                    onClick={() => setSelectedCategory(category.slug)}
                    className={isSelected ? colorClass : `hover:${colorClass.split(' ')[0]}`}
                  >
                    {category.name}
                  </Button>
                );
              })}
            </div>
            {categories.length > INITIAL_CATEGORY_LIMIT && (
              <Button
                variant="ghost"
                onClick={() => setShowAllCategories(!showAllCategories)}
                className="text-primary hover:text-primary-glow"
              >
                {showAllCategories ? (
                  <>
                    Show Less <ChevronUp className="ml-1 w-4 h-4" />
                  </>
                ) : (
                  <>
                    Show More ({categories.length - INITIAL_CATEGORY_LIMIT} more) <ChevronDown className="ml-1 w-4 h-4" />
                  </>
                )}
              </Button>
            )}
          </div>

          {/* News Grid */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Memuat berita...</p>
            </div>
          ) : news.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Belum ada berita</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {news.map((item) => (
                <Link key={item.id} to={`/kabarIKA/${item.permalink}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                    {item.image_url && (
                      <img 
                        src={item.image_url} 
                        alt={item.title}
                        className="w-full h-48 object-cover rounded-t-lg"
                      />
                    )}
                    <CardContent className="p-6">
                      <h3 className="text-xl font-semibold mb-3 line-clamp-2">{item.title}</h3>
                      <p className="text-muted-foreground mb-4 line-clamp-3">
                        {item.excerpt || ""}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(item.created_at)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          <span>{item.author?.full_name || "Admin"}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default KabarIKA;
