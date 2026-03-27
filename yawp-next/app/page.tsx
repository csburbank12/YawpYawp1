import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase";

export default async function Home() {
  const supabase = createServerSupabase();
  const { data: { session } } = await supabase.auth.getSession();

  if (session) {
    // Check if user has completed onboarding
    const { data: profile } = await supabase
      .from("profiles")
      .select("bio")
      .eq("id", session.user.id)
      .single();

    // If no bio set, send to onboarding
    const onboarded = profile?.bio !== null;
    redirect(onboarded ? "/feed" : "/onboarding");
  } else {
    redirect("/landing");
  }
}
