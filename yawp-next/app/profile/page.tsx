import { createServerSupabase } from "@/lib/supabase";
import { redirect } from "next/navigation";

export default async function ProfileRedirect() {
  const supabase = createServerSupabase();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect("/auth");
  const { data: profile } = await supabase.from("profiles").select("handle").eq("id", session.user.id).single();
  if (profile) redirect(`/profile/${profile.handle.replace("@", "")}`);
  redirect("/feed");
}
