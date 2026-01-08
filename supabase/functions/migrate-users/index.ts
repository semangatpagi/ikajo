import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UserToMigrate {
  email: string;
  full_name: string;
  nickname?: string;
  tempat_lahir?: string;
  tanggal_lahir?: string;
  angkatan?: number;
  tahun_masuk?: number;
  tahun_keluar?: number;
  alamat?: string;
  provinsi?: string;
  kota?: string;
  negara?: string;
  domisili?: string;
  phone?: string;
  pekerjaan?: string;
  perusahaan?: string;
  alamat_kantor?: string;
  nama_usaha?: string;
  bidang_usaha?: string;
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  avatar_url?: string;
  role?: string;
  is_verified?: boolean;
  created_at?: string;
}

interface MigrationResult {
  email: string;
  success: boolean;
  error?: string;
  user_id?: string;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { users, temporary_password = 'IKASMAK2025!' } = await req.json() as { 
      users: UserToMigrate[]; 
      temporary_password?: string;
    };

    if (!users || !Array.isArray(users)) {
      return new Response(
        JSON.stringify({ error: 'Invalid request: users array required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Starting migration for ${users.length} users`);

    const results: MigrationResult[] = [];
    let successCount = 0;
    let failedCount = 0;

    for (const userData of users) {
      try {
        // Validate required fields
        if (!userData.email || !userData.full_name) {
          results.push({
            email: userData.email || 'unknown',
            success: false,
            error: 'Missing required fields: email and full_name'
          });
          failedCount++;
          continue;
        }

        console.log(`Processing user: ${userData.email}`);

        // 1. Create auth user with needs_reactivation flag
        const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
          email: userData.email,
          password: temporary_password,
          email_confirm: true, // Auto-confirm email
          user_metadata: {
            full_name: userData.full_name,
            angkatan: userData.angkatan,
            tahun_masuk: userData.tahun_masuk,
            tahun_keluar: userData.tahun_keluar,
            alamat: userData.alamat,
            domisili: userData.domisili,
            provinsi: userData.provinsi,
            kota: userData.kota,
            negara: userData.negara,
            needs_reactivation: true // Flag untuk memaksa aktivasi ulang
          }
        });

        if (authError) {
          console.error(`Auth error for ${userData.email}:`, authError.message);
          results.push({
            email: userData.email,
            success: false,
            error: `Auth creation failed: ${authError.message}`
          });
          failedCount++;
          continue;
        }

        const userId = authUser.user.id;

        // 2. Build professional_info JSON
        const professionalInfo: Record<string, string> = {};
        if (userData.pekerjaan) professionalInfo.profession = userData.pekerjaan;
        if (userData.perusahaan) professionalInfo.company = userData.perusahaan;
        if (userData.alamat_kantor) professionalInfo.office_address = userData.alamat_kantor;

        // 3. Build social_media JSON
        const socialMedia: Record<string, string> = {};
        if (userData.facebook) socialMedia.facebook = userData.facebook;
        if (userData.instagram) socialMedia.instagram = userData.instagram;
        if (userData.linkedin) socialMedia.linkedin = userData.linkedin;

        // 4. Update profile with additional data
        const { error: profileError } = await supabaseAdmin
          .from('profiles')
          .update({
            nickname: userData.nickname,
            tempat_lahir: userData.tempat_lahir,
            tanggal_lahir: userData.tanggal_lahir,
            phone: userData.phone,
            professional_info: Object.keys(professionalInfo).length > 0 ? professionalInfo : null,
            social_media: Object.keys(socialMedia).length > 0 ? socialMedia : null,
            avatar_url: userData.avatar_url,
            is_verified: userData.is_verified ?? false
          })
          .eq('id', userId);

        if (profileError) {
          console.error(`Profile update error for ${userData.email}:`, profileError.message);
          // Don't fail completely, auth user was created
        }

        // 5. Assign additional roles based on Laravel role
        if (userData.role) {
          const rolesToAssign: string[] = [];
          
          switch (userData.role) {
            case 'superadmin':
              rolesToAssign.push('superadmin');
              break;
            case 'admin_membership':
              rolesToAssign.push('admin_membership');
              break;
            case 'admin_content':
              rolesToAssign.push('admin_content');
              break;
            case 'admin_finance':
              rolesToAssign.push('finance');
              break;
            case 'member_plus':
            case 'member_sponsor':
              rolesToAssign.push('alumni_plus');
              break;
            // 'member' and 'unverified' already get 'alumni' role from trigger
          }

          // Insert additional roles
          for (const role of rolesToAssign) {
            const { error: roleError } = await supabaseAdmin
              .from('user_roles')
              .insert({ user_id: userId, role });
            
            if (roleError && !roleError.message.includes('duplicate')) {
              console.error(`Role assignment error for ${userData.email}:`, roleError.message);
            }
          }

          // If member_plus, create alumni_stores entry
          if ((userData.role === 'member_plus' || userData.role === 'member_sponsor') && 
              (userData.nama_usaha || userData.bidang_usaha)) {
            const { error: storeError } = await supabaseAdmin
              .from('alumni_stores')
              .insert({
                user_id: userId,
                store_name: userData.nama_usaha || `Toko ${userData.full_name}`,
                store_type: userData.bidang_usaha,
                is_active: true
              });

            if (storeError) {
              console.error(`Store creation error for ${userData.email}:`, storeError.message);
            }
          }
        }

        // 6. Create default privacy settings
        const { error: privacyError } = await supabaseAdmin
          .from('privacy_settings')
          .insert({
            user_id: userId,
            show_email: false,
            show_phone: false,
            show_address: false,
            show_professional_info: true,
            show_education: true,
            show_work_history: true,
            show_skills: true,
            show_social_media: true
          });

        if (privacyError && !privacyError.message.includes('duplicate')) {
          console.error(`Privacy settings error for ${userData.email}:`, privacyError.message);
        }

        results.push({
          email: userData.email,
          success: true,
          user_id: userId
        });
        successCount++;
        console.log(`Successfully migrated: ${userData.email}`);

      } catch (userError) {
        console.error(`Unexpected error for ${userData.email}:`, userError);
        results.push({
          email: userData.email,
          success: false,
          error: `Unexpected error: ${userError.message}`
        });
        failedCount++;
      }
    }

    const summary = {
      total: users.length,
      success: successCount,
      failed: failedCount,
      results
    };

    console.log(`Migration completed: ${successCount} success, ${failedCount} failed`);

    return new Response(
      JSON.stringify(summary),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Migration error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
