import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Mail, Lock, ArrowLeft, Loader2, CheckCircle, Send, KeyRound } from "lucide-react";
import logoIKASMAK from "@/assets/logoIKASMAK.png";

type LoginStep = "email" | "password" | "reactivation" | "set-password";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<LoginStep>("email");
  const [countdown, setCountdown] = useState(0);
  const navigate = useNavigate();

  // Track if we're in recovery flow to prevent race condition
  const [isRecoveryFlow, setIsRecoveryFlow] = useState(false);

  // Check for recovery event on mount
  useEffect(() => {
    // Check URL hash FIRST before setting up listener
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const accessToken = hashParams.get("access_token");
    const type = hashParams.get("type");
    
    // If recovery token is in URL, set flag immediately
    if (accessToken && type === "recovery") {
      console.log("Recovery token detected in URL - setting recovery flow");
      setIsRecoveryFlow(true);
      setStep("set-password");
    }

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("Auth event:", event, "session:", session?.user?.email, "isRecoveryFlow:", isRecoveryFlow);
      
      if (event === "PASSWORD_RECOVERY") {
        // User clicked recovery link - show set password form
        console.log("PASSWORD_RECOVERY event received");
        if (session?.user?.email) {
          setEmail(session.user.email);
        }
        setIsRecoveryFlow(true);
        setStep("set-password");
        toast({
          title: "Aktivasi Akun",
          description: "Silakan buat password baru untuk akun Anda",
        });
      } else if (event === "SIGNED_IN" && session) {
        // Only redirect if NOT in recovery flow
        // Check both state and URL to be safe
        const currentHashParams = new URLSearchParams(window.location.hash.substring(1));
        const currentType = currentHashParams.get("type");
        
        if (currentType === "recovery" || isRecoveryFlow) {
          console.log("SIGNED_IN during recovery flow - staying on set-password");
          // Extract email from session and show set-password form
          if (session.user?.email) {
            setEmail(session.user.email);
          }
          setStep("set-password");
          return;
        }
        
        console.log("SIGNED_IN - navigating to profile");
        navigate("/profile");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate, isRecoveryFlow]);

  // Countdown timer for resend button
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const checkEmailStatus = async () => {
    if (!email) {
      toast({
        variant: "destructive",
        title: "Email Diperlukan",
        description: "Silakan masukkan alamat email Anda",
      });
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("check-reactivation", {
        body: { email, sendEmail: false },
      });

      if (error) throw error;

      if (!data.exists) {
        toast({
          variant: "destructive",
          title: "Email Tidak Terdaftar",
          description: "Email ini tidak terdaftar dalam sistem. Silakan daftar terlebih dahulu.",
        });
        return;
      }

      if (data.needsReactivation) {
        // Send reactivation email
        await sendReactivationEmail();
      } else {
        // User is already activated, show password input
        setStep("password");
      }
    } catch (error: any) {
      console.error("Error checking email:", error);
      toast({
        variant: "destructive",
        title: "Terjadi Kesalahan",
        description: error.message || "Gagal memeriksa status email",
      });
    } finally {
      setLoading(false);
    }
  };

  const sendReactivationEmail = async () => {
    setLoading(true);

    try {
      // Always use custom domain for redirect
      const customDomain = "https://ikasakmasmakma.or.id";
      const redirectUrl = `${customDomain}/login`;
      
      const { data, error } = await supabase.functions.invoke("check-reactivation", {
        body: { email, sendEmail: true, redirectUrl },
      });

      if (error) throw error;

      if (data.emailSent) {
        setStep("reactivation");
        setCountdown(60); // 1 minute countdown
        toast({
          title: "Email Terkirim",
          description: "Link aktivasi telah dikirim ke email Anda",
        });
      }
    } catch (error: any) {
      console.error("Error sending reactivation email:", error);
      toast({
        variant: "destructive",
        title: "Gagal Mengirim Email",
        description: error.message || "Silakan coba lagi nanti",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Password Tidak Cocok",
        description: "Pastikan password dan konfirmasi password sama",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        variant: "destructive",
        title: "Password Terlalu Pendek",
        description: "Password minimal 6 karakter",
      });
      return;
    }

    setLoading(true);

    try {
      // Update password
      const { error } = await supabase.auth.updateUser({
        password: password,
        data: {
          needs_reactivation: false // Clear the reactivation flag
        }
      });

      if (error) throw error;

      toast({
        title: "Password Berhasil Dibuat!",
        description: "Akun Anda telah aktif. Selamat datang di IKA SMAK!",
      });

      // Navigate to profile after successful password set
      navigate("/profile");
    } catch (error: any) {
      console.error("Error setting password:", error);
      toast({
        variant: "destructive",
        title: "Gagal Membuat Password",
        description: error.message || "Silakan coba lagi",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      toast({
        title: "Login Berhasil!",
        description: "Selamat datang kembali di IKA SMAK",
      });

      navigate("/profile");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Login Gagal",
        description: error.message === "Invalid login credentials" 
          ? "Email atau password salah" 
          : error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    checkEmailStatus();
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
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

          {/* Login card */}
          <div className="glass-card p-8 space-y-6 animate-scale-in">
            {/* Logo and title */}
            <div className="text-center space-y-4">
              <img src={logoIKASMAK} alt="IKA SMAK" className="h-20 w-auto mx-auto" />
              <div>
                <h1 className="text-3xl font-bold text-white text-center">
                  {step === "set-password" ? "Aktivasi Akun" : "Member Area"}
                </h1>
                <p className="text-white/70 mt-2">
                  {step === "email" && "Masukkan email untuk melanjutkan"}
                  {step === "password" && "Masukkan password Anda"}
                  {step === "reactivation" && "Cek email untuk aktivasi"}
                  {step === "set-password" && "Buat password baru untuk akun Anda"}
                </p>
              </div>
            </div>

            {/* Step: Email Input */}
            {step === "email" && (
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-white/90">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="nama@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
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
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Memeriksa...
                    </>
                  ) : (
                    "Lanjutkan"
                  )}
                </Button>
              </form>
            )}

            {/* Step: Password Input */}
            {step === "password" && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-display" className="text-white/90">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                    <Input
                      id="email-display"
                      type="email"
                      value={email}
                      disabled
                      className="pl-10 bg-white/5 border-white/10 text-white/70"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep("email")}
                    className="text-sm text-white/60 hover:text-white underline"
                  >
                    Ubah email
                  </button>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-white/90">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoFocus
                      className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:bg-white/20 transition-all"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-white text-primary hover:bg-white/90 font-semibold py-6 text-lg transition-all hover:scale-105"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    "Masuk"
                  )}
                </Button>
              </form>
            )}

            {/* Step: Set New Password (After clicking activation link) */}
            {step === "set-password" && (
              <form onSubmit={handleSetPassword} className="space-y-4">
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <KeyRound className="w-8 h-8 text-white" />
                  </div>
                  {email && (
                    <p className="text-white/70 text-sm">
                      Akun: <strong className="text-white">{email}</strong>
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new-password" className="text-white/90">Password Baru</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                    <Input
                      id="new-password"
                      type="password"
                      placeholder="Minimal 6 karakter"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoFocus
                      className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:bg-white/20 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-password" className="text-white/90">Konfirmasi Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                    <Input
                      id="confirm-password"
                      type="password"
                      placeholder="Ulangi password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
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
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    "Aktifkan Akun"
                  )}
                </Button>
              </form>
            )}

            {/* Step: Reactivation Message */}
            {step === "reactivation" && (
              <div className="space-y-6">
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle className="w-8 h-8 text-green-400" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-white text-lg font-medium">
                      Email Aktivasi Terkirim!
                    </p>
                    <p className="text-white/70 text-sm">
                      Kami telah mengirim link konfirmasi aktivasi ulang ke email <strong className="text-white">{email}</strong>. Cek inbox atau folder spam Anda.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {countdown > 0 && (
                    <p className="text-white/60 text-center text-sm">
                      Kirim ulang dalam {formatCountdown(countdown)}
                    </p>
                  )}
                  
                  <Button
                    type="button"
                    onClick={sendReactivationEmail}
                    disabled={loading || countdown > 0}
                    variant="outline"
                    className="w-full border-white/20 text-white hover:bg-white/10 py-6 disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Mengirim...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-5 w-5" />
                        Kirim Ulang Link
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    onClick={() => {
                      setStep("email");
                      setCountdown(0);
                    }}
                    variant="ghost"
                    className="w-full text-white/70 hover:text-white hover:bg-white/5"
                  >
                    Gunakan Email Lain
                  </Button>
                </div>
              </div>
            )}

            {/* Register link */}
            {(step === "email" || step === "password") && (
              <div className="text-center pt-4 border-t border-white/10">
                <p className="text-white/70">
                  Belum punya akun?{" "}
                  <Link to="/register" className="text-white font-semibold hover:underline">
                    Daftar Sekarang
                  </Link>
                </p>
              </div>
            )}
          </div>

          {/* Additional info */}
          <p className="text-white/60 text-center mt-6 text-sm">
            Dengan masuk, Anda menyetujui syarat dan ketentuan IKA SMAK
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
