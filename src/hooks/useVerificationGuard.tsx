import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface VerificationState {
  isLoading: boolean;
  isVerified: boolean;
  isAuthenticated: boolean;
}

export const useVerificationGuard = (): VerificationState => {
  const navigate = useNavigate();
  const [state, setState] = useState<VerificationState>({
    isLoading: true,
    isVerified: false,
    isAuthenticated: false,
  });

  useEffect(() => {
    const checkVerification = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          navigate("/login");
          return;
        }

        const { data: profile, error } = await supabase
          .from("profiles")
          .select("is_verified, email_confirmed, verification_status")
          .eq("id", user.id)
          .single();

        if (error) {
          console.error("Error fetching profile:", error);
          navigate("/login");
          return;
        }

        // Check verification_status (preferred) or fallback to is_verified
        const isVerified = profile?.verification_status === 'verified' || profile?.is_verified;
        
        if (!isVerified) {
          toast.error("Akun Anda belum diverifikasi oleh admin. Silakan tunggu proses verifikasi.");
          navigate("/profile");
          return;
        }

        setState({
          isLoading: false,
          isVerified: true,
          isAuthenticated: true,
        });
      } catch (error) {
        console.error("Error checking verification:", error);
        navigate("/login");
      }
    };

    checkVerification();
  }, [navigate]);

  return state;
};
