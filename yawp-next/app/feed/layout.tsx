import { createServerSupabase } from "@/lib/supabase";
import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";

export default async function FeedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createServerSupabase();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/auth");
  }

  // Fetch current user's profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", session.user.id)
    .single();

  return <AppShell profile={profile}>{children}</AppShell>;
}
