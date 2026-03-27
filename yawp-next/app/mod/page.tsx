"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useYawpStore } from "@/lib/store";
import { THEMES } from "@/lib/themes";
import { useRouter } from "next/navigation";
import { formatDistanceToNowStrict } from "date-fns";
import type { Profile } from "@/lib/database.types";

type FlaggedYawp = {
  id: string;
  content: string;
  created_at: string;
  author: Profile;
  flag_count: number;
};

export default function ModPage() {
  const { theme, currentUser, showToast } = useYawpStore();
  const t = THEMES[theme];
  const supabase = createClient();
  const router = useRouter();

  const [flaggedYawps, setFlaggedYawps] = useState<FlaggedYawp[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<Profile[]>([]);
  const [bannedUsers, setBannedUsers] = useState<Profile[]>([]);
  const [banVotes, setBanVotes] = useState<Record<string, { ban: number; keep: number; voted: boolean }>>({});
  const [loading, setLoading] = useState(true);

  const isMod = currentUser && (currentUser.role === "moderator" || currentUser.role === "admin");

  useEffect(() => { loadModData(); }, [currentUser]);

  const loadModData = async () => {
    if (!currentUser) return;

    // Get flagged yawps (3+ flags)
    const { data: flags } = await supabase
      .from("flags")
      .select("yawp_id")
      .order("created_at", { ascending: false });

    if (flags) {
      // Count flags per yawp
      const flagCounts: Record<string, number> = {};
      for (const f of flags) {
        flagCounts[f.yawp_id] = (flagCounts[f.yawp_id] || 0) + 1;
      }
      const flaggedIds = Object.entries(flagCounts).filter(([, c]) => c >= 3).map(([id]) => id);

      if (flaggedIds.length > 0) {
        const { data: yawps } = await supabase
          .from("yawps")
          .select("*, author:profiles!author_id(*)")
          .in("id", flaggedIds);
        setFlaggedYawps(
          (yawps || []).map((y: any) => ({ ...y, flag_count: flagCounts[y.id] || 0 }))
        );
      }
    }

    // Get user's blocks
    const { data: blocks } = await supabase
      .from("blocks")
      .select("blocked:profiles!blocked_id(*)")
      .eq("blocker_id", currentUser.id);
    setBlockedUsers((blocks || []).map((b: any) => b.blocked));

    // Get bans
    const { data: bans } = await supabase
      .from("bans")
      .select("user:profiles!user_id(*)");
    setBannedUsers((bans || []).map((b: any) => b.user));

    // Get ban vote counts
    const { data: votes } = await supabase.from("ban_votes").select("*");
    const voteCounts: Record<string, { ban: number; keep: number; voted: boolean }> = {};
    for (const v of votes || []) {
      if (!voteCounts[v.target_user_id]) voteCounts[v.target_user_id] = { ban: 0, keep: 0, voted: false };
      voteCounts[v.target_user_id][v.vote as "ban" | "keep"]++;
      if (v.voter_id === currentUser.id) voteCounts[v.target_user_id].voted = true;
    }
    setBanVotes(voteCounts);

    setLoading(false);
  };

  const handleBanVote = async (userId: string, vote: "ban" | "keep") => {
    if (!currentUser || banVotes[userId]?.voted) return;
    await supabase.from("ban_votes").insert({ voter_id: currentUser.id, target_user_id: userId, vote });
    showToast(vote === "ban" ? "🗳️ Voted to ban." : "🗳️ Voted to keep.");
    loadModData();
  };

  const handleModBan = async (userId: string) => {
    if (!currentUser || !isMod) return;
    await supabase.from("bans").insert({ user_id: userId, banned_by: currentUser.id, reason: "Moderator ban" });
    showToast("🔨 User banned.");
    loadModData();
  };

  const handleRemoveYawp = async (yawpId: string) => {
    await supabase.from("yawps").delete().eq("id", yawpId);
    setFlaggedYawps(flaggedYawps.filter((y) => y.id !== yawpId));
    showToast("🗑️ Yawp removed.");
  };

  const handleDismiss = async (yawpId: string) => {
    await supabase.from("flags").delete().eq("yawp_id", yawpId);
    setFlaggedYawps(flaggedYawps.filter((y) => y.id !== yawpId));
    showToast("✅ Cleared.");
  };

  const handleUnblock = async (userId: string) => {
    if (!currentUser) return;
    await supabase.from("blocks").delete().eq("blocker_id", currentUser.id).eq("blocked_id", userId);
    setBlockedUsers(blockedUsers.filter((u) => u.id !== userId));
    showToast("Unblocked.");
  };

  if (loading) return <div style={{ textAlign: "center", padding: 60, color: t.muted }}>Loading...</div>;

  return (
    <div style={{ padding: 20 }}>
      <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Space Mono', monospace", color: "#facc15", marginBottom: 4 }}>🔨 Moderation Panel</div>
      <div style={{ fontSize: 12, color: t.muted, marginBottom: 4 }}>
        Community-driven moderation with democratic ban voting.
      </div>
      {isMod && (
        <div style={{ fontSize: 10, color: "#facc15", background: "rgba(250,204,21,0.1)", border: "1px solid rgba(250,204,21,0.2)", borderRadius: 4, padding: "4px 8px", display: "inline-block", marginBottom: 16 }}>
          🛡️ You have {currentUser?.role} privileges
        </div>
      )}

      {/* Flagged Yawps */}
      <div style={{ fontSize: 9, color: t.muted, letterSpacing: 1, marginBottom: 8, marginTop: 12, borderBottom: `1px solid ${t.border}`, paddingBottom: 6 }}>
        FLAGGED YAWPS ({flaggedYawps.length})
      </div>
      {flaggedYawps.length === 0 && (
        <div style={{ textAlign: "center", padding: 20, color: t.muted, fontSize: 13 }}>🎉 No flagged yawps! The community is clean.</div>
      )}
      {flaggedYawps.map((post) => (
        <div key={post.id} style={{ background: t.card, border: "1px solid rgba(239,68,68,0.2)", borderRadius: 6, padding: 14, marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, flexWrap: "wrap", gap: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 18 }}>{post.author.avatar_emoji}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: t.text, cursor: "pointer" }} onClick={() => router.push(`/profile/${post.author.handle.replace("@", "")}`)}>{post.author.display_name}</span>
              <span style={{ fontSize: 11, color: t.muted }}>{post.author.handle}</span>
            </div>
            <span style={{ fontSize: 9, color: "#ef4444", background: "rgba(239,68,68,0.1)", padding: "2px 6px", borderRadius: 3, border: "1px solid rgba(239,68,68,0.2)" }}>🚩 {post.flag_count} flags</span>
          </div>
          <div style={{ fontSize: 13, color: t.text, lineHeight: 1.5, marginBottom: 12, padding: "8px 10px", background: t.bg, borderRadius: 4, borderLeft: "3px solid #ef4444", opacity: 0.85 }}>{post.content}</div>

          {/* Ban Vote */}
          <div style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 6, padding: 10, marginBottom: 10 }}>
            <div style={{ fontSize: 10, color: t.accent, fontWeight: 600, marginBottom: 6 }}>🗳️ COMMUNITY BAN VOTE</div>
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              <button onClick={() => handleBanVote(post.author.id, "ban")} disabled={banVotes[post.author.id]?.voted}
                style={{ background: banVotes[post.author.id]?.voted ? t.card : "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)", padding: "4px 12px", borderRadius: 3, cursor: banVotes[post.author.id]?.voted ? "default" : "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, opacity: banVotes[post.author.id]?.voted ? 0.5 : 1 }}>
                👎 BAN ({banVotes[post.author.id]?.ban || 0})
              </button>
              <button onClick={() => handleBanVote(post.author.id, "keep")} disabled={banVotes[post.author.id]?.voted}
                style={{ background: banVotes[post.author.id]?.voted ? t.card : `${t.accent}15`, color: t.accent, border: `1px solid ${t.accent}44`, padding: "4px 12px", borderRadius: 3, cursor: banVotes[post.author.id]?.voted ? "default" : "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, opacity: banVotes[post.author.id]?.voted ? 0.5 : 1 }}>
                👍 KEEP ({banVotes[post.author.id]?.keep || 0})
              </button>
              {banVotes[post.author.id]?.voted && <span style={{ fontSize: 9, color: t.muted }}>✓ voted</span>}
              <span style={{ fontSize: 9, color: t.muted, marginLeft: "auto" }}>5 votes to ban</span>
            </div>
          </div>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button onClick={() => handleRemoveYawp(post.id)} style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)", padding: "4px 10px", borderRadius: 3, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10 }}>🗑️ Remove</button>
            {isMod && (
              <button onClick={() => handleModBan(post.author.id)} style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)", padding: "4px 10px", borderRadius: 3, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10 }}>🔨 Mod Ban</button>
            )}
            <button onClick={() => handleDismiss(post.id)} style={{ background: `${t.accent}15`, color: t.accent, border: `1px solid ${t.accent}33`, padding: "4px 10px", borderRadius: 3, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10 }}>✅ Dismiss</button>
          </div>
        </div>
      ))}

      {/* Blocked Users */}
      {blockedUsers.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <div style={{ fontSize: 9, color: t.muted, letterSpacing: 1, marginBottom: 8, borderBottom: `1px solid ${t.border}`, paddingBottom: 6 }}>YOUR BLOCKED USERS ({blockedUsers.length})</div>
          {blockedUsers.map((u) => (
            <div key={u.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 10px", background: t.card, borderRadius: 4, marginBottom: 4 }}>
              <span style={{ fontSize: 11, color: t.text, cursor: "pointer" }} onClick={() => router.push(`/profile/${u.handle.replace("@", "")}`)}>{u.avatar_emoji} {u.handle}</span>
              <button onClick={() => handleUnblock(u.id)} style={{ background: "transparent", color: t.muted, border: `1px solid ${t.border}`, padding: "2px 8px", borderRadius: 3, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 9 }}>UNBLOCK</button>
            </div>
          ))}
        </div>
      )}

      {/* Banned Users */}
      {bannedUsers.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <div style={{ fontSize: 9, color: t.muted, letterSpacing: 1, marginBottom: 8, borderBottom: `1px solid ${t.border}`, paddingBottom: 6 }}>BANNED USERS ({bannedUsers.length})</div>
          {bannedUsers.map((u) => (
            <div key={u.id} style={{ padding: "6px 10px", background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.15)", borderRadius: 4, marginBottom: 4, fontSize: 11, color: "#ef4444" }}>
              🔨 {u.avatar_emoji} {u.handle} — banned
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
