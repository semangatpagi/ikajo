import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Calendar, User, ArrowLeft, Share2, Facebook, Instagram, MessageCircle, Send } from "lucide-react";
import { FaTiktok, FaXTwitter } from "react-icons/fa6";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface NewsDetail {
  id: string;
  title: string;
  content: string;
  excerpt: string | null;
  created_at: string;
  image_url: string | null;
  category: string | null;
  author: {
    full_name: string;
  };
}

const NewsDetail = () => {
  const { permalink } = useParams<{ permalink: string }>();
  const [news, setNews] = useState<NewsDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (permalink) {
      fetchNews();
    }
  }, [permalink]);

  const fetchNews = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("news")
        .select(`
          *,
          author:profiles(full_name)
        `)
        .eq("permalink", permalink)
        .eq("published", true)
        .maybeSingle();

      if (error) throw error;
      
      if (!data) {
        toast({
          title: "Tidak Ditemukan",
          description: "Berita tidak ditemukan",
          variant: "destructive",
        });
        return;
      }

      setNews(data);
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

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareTitle = news?.title || '';
  const shareText = news?.excerpt || shareTitle;

  const handleShare = (platform: string) => {
    let url = '';
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(shareTitle);
    const encodedText = encodeURIComponent(shareText);

    switch (platform) {
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        break;
      case 'twitter':
        url = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;
        break;
      case 'whatsapp':
        url = `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`;
        break;
      case 'telegram':
        url = `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`;
        break;
      case 'instagram':
        // Instagram doesn't support direct sharing via URL, copy link instead
        navigator.clipboard.writeText(shareUrl);
        toast({
          title: "Link Tersalin",
          description: "Link telah disalin. Anda dapat membagikannya di Instagram.",
        });
        return;
      case 'tiktok':
        // TikTok doesn't support direct sharing via URL, copy link instead
        navigator.clipboard.writeText(shareUrl);
        toast({
          title: "Link Tersalin",
          description: "Link telah disalin. Anda dapat membagikannya di TikTok.",
        });
        return;
    }

    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer,width=600,height=400');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <p className="text-center text-muted-foreground">Memuat berita...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!news) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-muted-foreground mb-4">Berita tidak ditemukan</p>
            <Link to="/kabarIKA">
              <Button>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Kembali ke Kabar IKA
              </Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <Link to="/kabarIKA">
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali ke Kabar IKA
            </Button>
          </Link>

          {news.image_url && (
            <img
              src={news.image_url}
              alt={news.title}
              className="w-full h-96 object-cover rounded-lg mb-8"
            />
          )}

          <div className="mb-6">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              {news.title}
            </h1>
            
            <div className="flex items-center gap-6 text-sm text-muted-foreground mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(news.created_at)}</span>
              </div>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span>{news.author?.full_name || "Admin"}</span>
              </div>
              {news.category && (
                <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                  {news.category}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-border">
              <Share2 className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground mr-2">Bagikan:</span>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 hover:bg-[#1877F2]/10 hover:text-[#1877F2]"
                  onClick={() => handleShare('facebook')}
                  title="Bagikan ke Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 hover:bg-black/10 hover:text-black dark:hover:text-white"
                  onClick={() => handleShare('twitter')}
                  title="Bagikan ke X (Twitter)"
                >
                  <FaXTwitter className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 hover:bg-[#25D366]/10 hover:text-[#25D366]"
                  onClick={() => handleShare('whatsapp')}
                  title="Bagikan ke WhatsApp"
                >
                  <MessageCircle className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 hover:bg-[#0088cc]/10 hover:text-[#0088cc]"
                  onClick={() => handleShare('telegram')}
                  title="Bagikan ke Telegram"
                >
                  <Send className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 hover:bg-gradient-to-r hover:from-[#833AB4] hover:via-[#FD1D1D] hover:to-[#F77737]"
                  onClick={() => handleShare('instagram')}
                  title="Salin link untuk Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 hover:bg-black/10 hover:text-black dark:hover:text-white"
                  onClick={() => handleShare('tiktok')}
                  title="Salin link untuk TikTok"
                >
                  <FaTiktok className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {news.excerpt && (
            <p className="text-lg text-muted-foreground mb-8 italic">
              {news.excerpt}
            </p>
          )}

          <div 
            className="prose prose-lg max-w-none text-foreground"
            dangerouslySetInnerHTML={{ __html: news.content }}
          />
        </div>
      </main>
    </div>
  );
};

export default NewsDetail;
