import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CheckReactivationRequest {
  email: string;
  sendEmail?: boolean;
  redirectUrl?: string;
}

// Helper function to get all auth users with pagination
async function getAllAuthUsers(supabaseAdmin: any) {
  let allUsers: any[] = [];
  let page = 1;
  const perPage = 1000;

  while (true) {
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.listUsers({
      page,
      perPage,
    });

    if (authError) {
      throw authError;
    }

    allUsers = [...allUsers, ...authData.users];

    if (authData.users.length < perPage) {
      break;
    }
    page++;
  }

  return allUsers;
}

serve(async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, sendEmail = false, redirectUrl } = (await req.json()) as CheckReactivationRequest;

    if (!email) {
      return new Response(JSON.stringify({ error: "Email is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { autoRefreshToken: false, persistSession: false } },
    );

    // Get all auth users with pagination
    const allUsers = await getAllAuthUsers(supabaseAdmin);
    console.log(`Total auth users found: ${allUsers.length}`);

    const user = allUsers.find((u) => u.email?.toLowerCase() === email.toLowerCase());

    if (!user) {
      console.log(`User not found for email: ${email}`);
      return new Response(
        JSON.stringify({
          exists: false,
          needsReactivation: false,
          message: "Email tidak terdaftar dalam sistem",
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Check if user needs reactivation:
    // Only check needs_reactivation flag in metadata (migrated users)
    // Do NOT check last_sign_in_at to avoid loop after clicking activation link
    const userMetadata = user.user_metadata || {};
    const needsReactivation = userMetadata.needs_reactivation === true;

    console.log(
      `User ${email} - last_sign_in: ${user.last_sign_in_at}, metadata.needs_reactivation: ${userMetadata.needs_reactivation}, needs_reactivation: ${needsReactivation}`,
    );

    // Custom domain for redirect (without www)
    const customDomain = "https://ikasakmasmakma.or.id";

    // If user needs reactivation and sendEmail is true, send reactivation email
    if (needsReactivation && sendEmail) {
      // Generate password reset link for reactivation
      const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
        type: "recovery",
        email: email,
        options: {
          redirectTo: redirectUrl || `${customDomain}/login`,
        },
      });

      if (linkError) {
        console.error("Error generating recovery link:", linkError);
        throw linkError;
      }

      const recoveryLink = linkData.properties?.action_link;
      console.log(`Generated recovery link for ${email}`);

      // Send email via Resend
      const { error: emailError } = await resend.emails.send({
        from: "IKA SMAK Makassar <noreply@email.ikasakmasmakma.or.id>",
        to: [email],
        subject: "Aktivasi Ulang Akun IKA SMAK Makassar",
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
              <tr>
                <td align="center">
                  <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                    <!-- Header -->
                    <tr>
                      <td style="background: linear-gradient(135deg, #0d72c3 0%, #1e88e5 100%); padding: 40px 40px 30px; text-align: center;">
                        <img src="https://xmzydscfhbyufbnzzjfk.supabase.co/storage/v1/object/public/public-image//logoIKASMAK.png" alt="IKA SMAK" style="height: 80px; margin-bottom: 20px;">
                        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600;">Selamat Datang Kembali!</h1>
                      </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                      <td style="padding: 40px;">
                        <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px;">
                          Halo Alumni IKA SMAK Makassar,
                        </p>
                        <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px;">
                          Kami telah memperbarui sistem keanggotaan IKA SMAK Makassar untuk memberikan pengalaman yang lebih baik. Untuk melanjutkan menggunakan akun Anda, silakan aktivasi ulang dengan mengatur password baru.
                        </p>
                        
                        <div style="text-align: center; margin: 35px 0;">
                          <a href="${recoveryLink}" style="display: inline-block; background: linear-gradient(135deg, #0d72c3 0%, #1e88e5 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 14px rgba(13, 114, 195, 0.4);">
                            Aktivasi Akun Saya
                          </a>
                        </div>
                        
                        <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 0 0 10px;">
                          Atau salin link berikut ke browser Anda:
                        </p>
                        <p style="color: #0d72c3; font-size: 12px; word-break: break-all; background-color: #f3f4f6; padding: 12px; border-radius: 6px; margin: 0 0 25px;">
                          ${recoveryLink}
                        </p>
                        
                        <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 0 8px 8px 0; margin-bottom: 25px;">
                          <p style="color: #92400e; font-size: 14px; margin: 0;">
                            <strong>Catatan:</strong> Link ini akan kedaluwarsa dalam 24 jam. Jika Anda tidak meminta aktivasi ini, abaikan email ini.
                          </p>
                        </div>
                        
                        <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0;">
                          Salam hangat,<br>
                          <strong>Tim IKA SMAK Makassar</strong>
                        </p>
                      </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                      <td style="background-color: #f9fafb; padding: 25px 40px; border-top: 1px solid #e5e7eb;">
                        <p style="color: #6b7280; font-size: 12px; text-align: center; margin: 0 0 10px;">
                          Ikatan Alumni Sekolah Analisis Kimia Makassar
                        </p>
                        <p style="color: #9ca3af; font-size: 11px; text-align: center; margin: 0;">
                          Email ini dikirim secara otomatis. Jika ada pertanyaan, hubungi kami di admin@ikasakmasmakma.or.id
                        </p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
          </html>
        `,
      });

      if (emailError) {
        console.error("Error sending email:", emailError);
        throw emailError;
      }

      console.log(`Reactivation email sent successfully to ${email}`);

      return new Response(
        JSON.stringify({
          exists: true,
          needsReactivation: true,
          emailSent: true,
          message: "Email aktivasi telah dikirim",
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({
        exists: true,
        needsReactivation,
        emailSent: false,
        message: needsReactivation ? "Akun perlu diaktivasi ulang" : "Akun sudah aktif, silakan login dengan password",
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error: any) {
    console.error("Error in check-reactivation function:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
