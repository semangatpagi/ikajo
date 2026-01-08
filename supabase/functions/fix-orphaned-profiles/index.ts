import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface FixResult {
  email: string;
  success: boolean;
  error?: string;
  action?: string;
  profileId?: string;
  authUserId?: string;
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { dryRun = true } = await req.json();

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Get all profiles
    const { data: profiles, error: profilesError } = await supabaseAdmin
      .from("profiles")
      .select("*");

    if (profilesError) {
      throw profilesError;
    }

    console.log(`Total profiles: ${profiles.length}`);

    // Get ALL auth users with pagination
    let allAuthUsers: any[] = [];
    let page = 1;
    const perPage = 1000;
    
    while (true) {
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.listUsers({
        page,
        perPage
      });
      
      if (authError) {
        throw authError;
      }
      
      allAuthUsers = [...allAuthUsers, ...authData.users];
      console.log(`Fetched page ${page}: ${authData.users.length} users (total: ${allAuthUsers.length})`);
      
      if (authData.users.length < perPage) {
        break;
      }
      page++;
    }

    console.log(`Total auth users: ${allAuthUsers.length}`);

    // Create maps for quick lookup
    const authUsersByEmail = new Map(allAuthUsers.map(u => [u.email?.toLowerCase(), u]));
    const authUserIds = new Set(allAuthUsers.map(u => u.id));
    
    // Find:
    // 1. Profiles with ID mismatch (profile.id !== auth.id but emails match)
    // 2. True orphans (email not in auth at all)
    const mismatchedProfiles: any[] = [];
    const trueOrphans: any[] = [];
    
    for (const profile of profiles) {
      const profileIdExistsInAuth = authUserIds.has(profile.id);
      const authUser = authUsersByEmail.get(profile.email?.toLowerCase());
      
      if (!profileIdExistsInAuth) {
        if (authUser) {
          // Profile ID doesn't match auth ID, but email exists
          mismatchedProfiles.push({
            profile,
            authUser,
            correctId: authUser.id
          });
        } else {
          // Email doesn't exist in auth at all - true orphan
          trueOrphans.push(profile);
        }
      }
    }

    console.log(`Mismatched profiles: ${mismatchedProfiles.length}`);
    console.log(`True orphans (no auth user): ${trueOrphans.length}`);

    if (dryRun) {
      return new Response(
        JSON.stringify({
          dryRun: true,
          totalProfiles: profiles.length,
          totalAuthUsers: allAuthUsers.length,
          mismatchedCount: mismatchedProfiles.length,
          trueOrphansCount: trueOrphans.length,
          mismatchedProfiles: mismatchedProfiles.slice(0, 20).map(m => ({
            email: m.profile.email,
            full_name: m.profile.full_name,
            currentProfileId: m.profile.id,
            correctAuthUserId: m.correctId
          })),
          trueOrphans: trueOrphans.slice(0, 20).map(p => ({
            email: p.email,
            full_name: p.full_name,
            profileId: p.id
          }))
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const results: FixResult[] = [];
    const tempPassword = "TempPass123!@#";

    // Fix mismatched profiles first
    for (const { profile, authUser, correctId } of mismatchedProfiles) {
      try {
        console.log(`Fixing mismatched profile: ${profile.email} (${profile.id} -> ${correctId})`);

        const { data: existingProfile } = await supabaseAdmin
          .from("profiles")
          .select("id")
          .eq("id", correctId)
          .maybeSingle();

        if (existingProfile) {
          await supabaseAdmin.from("profiles").delete().eq("id", profile.id);
          await supabaseAdmin.from("user_roles").delete().eq("user_id", profile.id);
          await supabaseAdmin.from("privacy_settings").delete().eq("user_id", profile.id);
          
          results.push({
            email: profile.email,
            success: true,
            action: "deleted_duplicate",
            profileId: profile.id,
            authUserId: correctId
          });
        } else {
          const { id: _oldId, created_at: _ca, updated_at: _ua, ...profileData } = profile;
          
          await supabaseAdmin.from("profiles").delete().eq("id", profile.id);
          await supabaseAdmin.from("user_roles").delete().eq("user_id", profile.id);
          await supabaseAdmin.from("privacy_settings").delete().eq("user_id", profile.id);
          
          await supabaseAdmin.from("profiles").insert({
            ...profileData,
            id: correctId
          });

          await supabaseAdmin.from("user_roles").upsert({
            user_id: correctId,
            role: "alumni"
          }, { onConflict: "user_id,role" });

          await supabaseAdmin.from("privacy_settings").upsert({
            user_id: correctId
          }, { onConflict: "user_id" });

          results.push({
            email: profile.email,
            success: true,
            action: "migrated_to_correct_id",
            profileId: correctId,
            authUserId: correctId
          });
        }
      } catch (error: any) {
        console.error(`Failed to fix mismatched ${profile.email}:`, error);
        results.push({
          email: profile.email,
          success: false,
          error: error.message
        });
      }
    }

    // Fix true orphans by creating auth users
    for (const profile of trueOrphans) {
      try {
        console.log(`Creating auth user for orphan: ${profile.email}`);

        const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
          email: profile.email,
          password: tempPassword,
          email_confirm: true,
          user_metadata: {
            full_name: profile.full_name,
            needs_reactivation: true
          }
        });

        if (createError) {
          throw createError;
        }

        // Migrate profile to new auth user ID
        const { id: _oldId, created_at: _ca, updated_at: _ua, ...profileData } = profile;
        
        await supabaseAdmin.from("profiles").delete().eq("id", profile.id);
        await supabaseAdmin.from("user_roles").delete().eq("user_id", profile.id);
        await supabaseAdmin.from("privacy_settings").delete().eq("user_id", profile.id);
        
        await supabaseAdmin.from("profiles").insert({
          ...profileData,
          id: newUser.user.id
        });

        await supabaseAdmin.from("user_roles").insert({
          user_id: newUser.user.id,
          role: "alumni"
        });

        await supabaseAdmin.from("privacy_settings").insert({
          user_id: newUser.user.id
        });

        results.push({
          email: profile.email,
          success: true,
          action: "created_auth_user",
          profileId: newUser.user.id,
          authUserId: newUser.user.id
        });
      } catch (error: any) {
        console.error(`Failed to fix orphan ${profile.email}:`, error);
        results.push({
          email: profile.email,
          success: false,
          error: error.message
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;

    return new Response(
      JSON.stringify({
        dryRun: false,
        totalMismatched: mismatchedProfiles.length,
        totalTrueOrphans: trueOrphans.length,
        fixed: successCount,
        failed: failCount,
        results
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Error in fix-orphaned-profiles:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
