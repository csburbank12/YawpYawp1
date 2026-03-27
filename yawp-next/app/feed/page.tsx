import { createServerSupabase } from "@/lib/supabase";
import YawpComposer from "@/components/YawpComposer";
import YawpFeed from "@/components/YawpFeed";

export default async function FeedPage() {
  const supabase = createServerSupabase();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Fetch yawps with author profiles, counts, and user interactions
  // Chronological — no algorithm, just time
  const { data: yawps } = await supabase
    .from("yawps")
    .select(
      `
      *,
      author:profiles!author_id(*),
      likes(count),
      echoes(count),
      replies:yawps!reply_to_id(count),
      flags(count)
    `
    )
    .is("reply_to_id", null) // Top-level yawps only
    .order("created_at", { ascending: false })
    .limit(50);

  // Get user's blocks to filter client-side
  const { data: blocks } = await supabase
    .from("blocks")
    .select("blocked_id")
    .eq("blocker_id", session!.user.id);

  const blockedIds = blocks?.map((b) => b.blocked_id) || [];

  return (
    <div>
      <YawpComposer />
      <YawpFeed
        initialYawps={yawps || []}
        blockedIds={blockedIds}
        currentUserId={session!.user.id}
      />
    </div>
  );
}
