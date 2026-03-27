"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useYawpStore } from "@/lib/store";
import { THEMES } from "@/lib/themes";
import { useParams, useRouter } from "next/navigation";
import YawpCard from "@/components/YawpCard";
import type { Profile } from "@/lib/database.types";

export default function ProfilePage() {
  const params = useParams();
  const handle = params.handle as string;
  const router = useRouter();
  const { theme, currentUser, showToast } = useYawpStore();
  const t = THEMES[theme];
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [yawps, setYawps] = useState<any[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [yawpCount, setYawpCount] = useState(0);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [song, setSong] = useState("");
  const [interests, setInterests] = useState("");
  const [avatarEmoji, setAvatarEmoji] = useState("");
  const [loading, setLoading] = useState(true);

  const isOwnProfile = currentUser && profile && currentUser.id === profile.id;

  useEffect(() => { loadProfile(); }, [handle]);

  const loadProfile = async () => {
    setLoading(true);
    const { data: p } = await supabase
      .from("profiles")
      .select("*")
      .eq("handle", `@${handle}`)
      .single();

    if (!p) { setLoading(false); return; }
    setProfile(p);
    setBio(p.bio || "");
    setSong(p.profile_song || "");
    setInterests((p.interests || []).join(", "));
    setAvatarEmoji(p.avatar_emoji);

    // Counts
    const [{ count: fc }, { count: fgc }, { count: yc }] = await Promise.all([
      supabase.from("follows").select("*", { count: "exact", head: true }).eq("following_id", p.id),
      supabase.from("follows").select("*", { count: "exact", head: true }).eq("follower_id", p.id),
      supabase.from("yawps").select("*", { count: "exact", head: true }).eq("author_id", p.id),
    ]);
    setFollowerCount(fc || 0);
    setFollowingCount(fgc || 0);
    setYawpCount(yc || 0);

    // Check if following
    if (currentUser) {
      const { data: follow } = await supabase
        .from("follows")
        .select("id")
        .eq("follower_id", currentUser.id)
        .eq("following_id", p.id)
        .single();
      setIsFollowing(!!follow);
    }

    // Load yawps
    const { data: userYawps } = await supabase
      .from("yawps")
      .select("*, author:profiles!author_id(*), likes(count), echoes(count), flags(count)")
      .eq("author_id", p.id)
      .is("reply_to_id", null)
      .order("created_at", { ascending: false })
      .limit(30);
    setYawps(userYawps || []);
    setLoading(false);
  };

  const handleFollow = async () => {
    if (!currentUser || !profile) return;
    if (isFollowing) {
      await supabase.from("follows").delete().eq("follower_id", currentUser.id).eq("following_id", profile.id);
      setIsFollowing(false);
      setFollowerCount((c) => c - 1);
      showToast("Unfollowed " + profile.handle);
    } else {
      await supabase.from("follows").insert({ follower_id: currentUser.id, following_id: profile.id });
      setIsFollowing(true);
      setFollowerCount((c) => c + 1);
      showToast("Following " + profile.handle + " 🎉");
    }
  };

  const handleBlock = async () => {
    if (!currentUser || !profile) return;
    await supabase.from("blocks").insert({ blocker_id: currentUser.id, blocked_id: profile.id });
    showToast("🚫 Blocked " + profile.handle);
    router.push("/feed");
  };

  const handleSaveProfile = async () => {
    if (!currentUser) return;
    await supabase.from("profiles").update({
      bio,
      profile_song: song || null,
      avatar_emoji: avatarEmoji,
      interests: interests.split(",").map((s) => s.trim()).filter(Boolean),
    }).eq("id", currentUser.id);
    setEditing(false);
    showToast("✨ Profile updated!");
    loadProfile();
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;
    const ext = file.name.split(".").pop();
    const path = `${currentUser.id}/avatar.${ext}`;

    const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (error) { showToast("❌ Upload failed"); return; }

    const { data: { publicUrl } } = supabase.storage.from("avatars").getPublicUrl(path);
    await supabase.from("profiles").update({ avatar_url: publicUrl }).eq("id", currentUser.id);
    showToast("📸 Avatar updated!");
    loadProfile();
  };

  if (loading) return <div style={{ textAlign: "center", padding: 60, color: t.muted }}>Loading...</div>;
  if (!profile) return <div style={{ textAlign: "center", padding: 60, color: t.muted }}>User not found.</div>;

  const repColor = profile.reputation >= 80 ? "#4ade80" : profile.reputation >= 50 ? "#facc15" : "#ef4444";

  return (
    <div>
      {/* Header */}
      <div style={{ height: 100, background: `linear-gradient(135deg, ${profile.header_color}, ${t.bg})`, borderBottom: `1px solid ${t.border}`, position: "relative" }}>
        {!isOwnProfile && (
          <button onClick={() => router.back()} style={{ position: "absolute", top: 8, left: 8, background: "rgba(0,0,0,0.5)", color: t.muted, border: "none", padding: "3px 8px", borderRadius: 3, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10 }}>← back</button>
        )}
      </div>

      <div style={{ padding: "0 20px 20px" }}>
        {/* Avatar */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 12, marginTop: -28 }}>
          <div style={{ fontSize: 44, background: t.card, borderRadius: 10, padding: "3px 7px", border: `2px solid ${t.border}`, position: "relative" }}>
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="" style={{ width: 48, height: 48, borderRadius: 8, objectFit: "cover" }} />
            ) : profile.avatar_emoji}
            {isOwnProfile && (
              <label style={{ position: "absolute", bottom: -4, right: -4, background: t.accent, color: t.bg, fontSize: 10, borderRadius: "50%", width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                📸
                <input type="file" accept="image/*" onChange={handleAvatarUpload} style={{ display: "none" }} />
              </label>
            )}
          </div>
        </div>

        {/* Name & rep */}
        <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: t.text }}>{profile.display_name}</span>
          <span style={{ fontSize: 11, color: repColor, border: `1px solid ${repColor}`, borderRadius: 3, padding: "1px 6px", fontFamily: "'IBM Plex Mono', monospace" }}>REP {profile.reputation}</span>
          {profile.role !== "user" && (
            <span style={{ fontSize: 9, color: "#facc15", background: "rgba(250,204,21,0.1)", border: "1px solid rgba(250,204,21,0.3)", borderRadius: 3, padding: "2px 6px", textTransform: "uppercase", letterSpacing: 0.5, fontFamily: "'IBM Plex Mono', monospace" }}>{profile.role}</span>
          )}
        </div>
        <div style={{ color: t.muted, fontSize: 12, marginTop: 2 }}>{profile.handle} · joined {new Date(profile.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })}</div>

        {/* Editable fields */}
        {isOwnProfile && editing ? (
          <div style={{ marginTop: 10 }}>
            <div style={{ fontSize: 10, color: t.muted, marginBottom: 4 }}>Emoji avatar</div>
            <input value={avatarEmoji} onChange={(e) => setAvatarEmoji(e.target.value)} maxLength={4}
              style={{ width: 60, background: t.bg, border: `1px solid ${t.border}`, color: t.text, padding: 6, borderRadius: 4, fontFamily: "'IBM Plex Mono', monospace", fontSize: 20, textAlign: "center", outline: "none", marginBottom: 8 }} />
            <div style={{ fontSize: 10, color: t.muted, marginBottom: 4 }}>Bio</div>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={280}
              style={{ width: "100%", background: t.bg, border: `1px solid ${t.border}`, color: t.text, padding: 8, borderRadius: 4, fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, resize: "none", minHeight: 50, outline: "none", marginBottom: 8 }} />
            <div style={{ fontSize: 10, color: t.muted, marginBottom: 4 }}>Profile song</div>
            <input value={song} onChange={(e) => setSong(e.target.value)} placeholder="🎵 Artist — Song"
              style={{ width: "100%", background: t.bg, border: `1px solid ${t.border}`, color: t.text, padding: 8, borderRadius: 4, fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, outline: "none", marginBottom: 8 }} />
            <div style={{ fontSize: 10, color: t.muted, marginBottom: 4 }}>Interests (comma-separated)</div>
            <input value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="coding, music, coffee"
              style={{ width: "100%", background: t.bg, border: `1px solid ${t.border}`, color: t.text, padding: 8, borderRadius: 4, fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, outline: "none", marginBottom: 8 }} />
            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={handleSaveProfile} style={{ background: t.accent, color: t.bg, border: "none", padding: "5px 14px", borderRadius: 4, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, fontWeight: 600 }}>SAVE</button>
              <button onClick={() => setEditing(false)} style={{ background: "transparent", color: t.muted, border: `1px solid ${t.border}`, padding: "5px 14px", borderRadius: 4, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>CANCEL</button>
            </div>
          </div>
        ) : (
          <>
            <div style={{ color: t.text, fontSize: 13, marginTop: 8, lineHeight: 1.5, opacity: 0.85 }}>{profile.bio}</div>
            {profile.profile_song && <div style={{ fontSize: 11, color: t.accent, marginTop: 6, padding: "4px 8px", background: `${t.accent}10`, borderRadius: 4, display: "inline-block", border: `1px solid ${t.accent}22` }}>{profile.profile_song}</div>}
            {isOwnProfile && <button onClick={() => setEditing(true)} style={{ display: "block", background: "transparent", color: t.accent, border: `1px solid ${t.accent}44`, padding: "3px 10px", borderRadius: 4, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, marginTop: 8 }}>✏️ EDIT PROFILE</button>}
          </>
        )}

        {/* Interests */}
        {profile.interests?.length > 0 && (
          <div style={{ display: "flex", gap: 5, marginTop: 8, flexWrap: "wrap" }}>
            {profile.interests.map((i) => (
              <span key={i} style={{ fontSize: 9, color: t.accent, background: `${t.accent}10`, border: `1px solid ${t.accent}22`, borderRadius: 10, padding: "2px 7px" }}>{i}</span>
            ))}
          </div>
        )}

        {/* Stats */}
        <div style={{ display: "flex", gap: 16, marginTop: 12, fontSize: 12, color: t.muted }}>
          <span><strong style={{ color: t.text }}>{yawpCount}</strong> yawps</span>
          <span><strong style={{ color: t.text }}>{followerCount}</strong> followers</span>
          <span><strong style={{ color: t.text }}>{followingCount}</strong> following</span>
        </div>

        {/* Actions */}
        {!isOwnProfile && currentUser && (
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button onClick={handleFollow} style={{
              background: isFollowing ? "transparent" : t.accent,
              color: isFollowing ? t.accent : t.bg,
              border: isFollowing ? `1px solid ${t.accent}44` : "none",
              padding: "5px 16px", borderRadius: 4, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, fontWeight: 600, cursor: "pointer"
            }}>{isFollowing ? "UNFOLLOW" : "FOLLOW"}</button>
            <button onClick={() => router.push("/dms")} style={{ background: "transparent", color: t.accent, border: `1px solid ${t.accent}44`, padding: "5px 16px", borderRadius: 4, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, cursor: "pointer" }}>✉️ MESSAGE</button>
            <button onClick={handleBlock} style={{ background: "transparent", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)", padding: "5px 16px", borderRadius: 4, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, cursor: "pointer" }}>🚫 BLOCK</button>
          </div>
        )}
      </div>

      {/* Yawps */}
      <div style={{ borderTop: `1px solid ${t.border}`, padding: "12px 0" }}>
        <div style={{ fontSize: 9, color: t.muted, letterSpacing: 1, marginBottom: 10, padding: "0 20px" }}>RECENT YAWPS</div>
        {yawps.length === 0 && <div style={{ textAlign: "center", padding: 30, color: t.muted, fontSize: 12 }}>No yawps yet.</div>}
        {yawps.map((y: any) => (
          <YawpCard key={y.id} yawp={{
            id: y.id, content: y.content, created_at: y.created_at, author: y.author,
            like_count: y.likes?.[0]?.count || 0, echo_count: y.echoes?.[0]?.count || 0,
            reply_count: 0, flag_count: y.flags?.[0]?.count || 0, liked_by_me: false,
          }} currentUserId={currentUser?.id || ""} />
        ))}
      </div>
    </div>
  );
}
