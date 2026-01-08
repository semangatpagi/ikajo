import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navigation from "@/components/Navigation";
import { StatisticsTab } from "@/components/profile/StatisticsTab";
import { Loader2 } from "lucide-react";
import { useVerificationGuard } from "@/hooks/useVerificationGuard";

export default function Statistics() {
  const navigate = useNavigate();
  const { isLoading: isVerifying, isVerified } = useVerificationGuard();
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/login");
        return;
      }
      setUserId(user.id);
      setLoading(false);
    };
    fetchUser();
  }, [navigate]);

  if (isVerifying || loading) {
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
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Statistik IKASMAK
            </h1>
            <p className="text-muted-foreground text-lg">
              Informasi statistik keuangan dan keanggotaan alumni
            </p>
          </div>

          {userId && <StatisticsTab userId={userId} />}
        </div>
      </div>
    </>
  );
}
