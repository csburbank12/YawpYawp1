"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase";
import { useYawpStore } from "@/lib/store";
import { THEMES } from "@/lib/themes";
import { useRouter } from "next/navigation";
import YawpCard from "@/components/YawpCard";
import type { Profile, Hashtag } from "@/lib/database.types";

export default function SearchPage() {
  const { theme, currentUser } = useYawpStore();
  const t = THEMES[theme];
  const supabase = createClient();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"users" | "yawps" | "hashtags">("users");
  const [users, setUsers] = useState<Profile[]>([]);
  const [yawps, setYawps] = useState<any[]>([]);
  const [hashtags, setHashtags] = useState<Hashtag[]>([]);
  const [trending, setTrending] = useState<Hashtag[]>([]);
  const [suggested, setSuggested] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);

  // Load trending and suggested on mount
  useEffect(() => {
    loadTrending();
    loadSuggested();
  }, [currentUser]);

  const loadTrending = async () => {
    const { data } = await supabase
      .from("hashtags")
      .select("*")
      .order("usage_count", { ascending: false })
      .limit(10);
    setTrending(data || []);
  };

  const loadSuggested = async () => {
    if (!currentUser) return;
    const { data } = await supabase.rpc("suggested_follows", {
      user_id: currentUser.id,
      limit_count: 5,
    });
    setSuggested(data || []);
  };

  const handleSearch = async (searchQuery?: string) => {
    const q = (searchQuery || query).trim();
    if (!q) return;
    setLoading(true);

    if (tab === "users") {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .or(`display_name.ilike.%${q}%,handle.ilike.%${q}%,bio.ilike.%${q}%`)
        .limit(20);
      setUsers(data || []);
    } else if (tab === "yawps") {
      const { data } = await supabase
        .from("yawps")
        .select("*, author:profiles!author_id(*), likes(count), echoes(count), flags(count)")
        .textSearch("search_vector", q)
        .order("created_at", { ascending: false })
        .limit(20);
      setYawps(data || []);
    } else {
      const { data } = await supabase
        .from("hashtags")
        .select("*")
        .ilike("tag", `%${q}%`)
        .order("usage_count", { ascending: false })
        .limit(20);
      setHashtags(data || []);
    }
    setLoading(false);
  };

  const searchHashtag = (tag: string) => {
    setQuery(tag);
    setTab("yawps");
    setTimeout(() => handleSearch(`#${tag}`), 0);
  };

  const repColor = (r: number) => r >= 80 ? "#4ade80" : r >= 50 ? "#facc15" : "#ef4444";

  return (
    <div style={{ padding: 20 }}>
      <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Space Mono', monospace", color: t.accent, marginBottom: 16 }}>🔍 Search</div>

      {/* Search bar */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input value={query} onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="search users, yawps, hashtags..."
          style={{ flex: 1, background: t.bg, border: `1px solid ${t.border}`, color: t.text, padding: "8px 12px", borderRadius: 6, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, outline: "none" }} />
        <button onClick={() => handleSearch()} style={{ background: t.accent, color: t.bg, border: "none", padding: "8px 16px", borderRadius: 6, fontFamily: "'Space Mono', monospace", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>SEARCH</button>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 16 }}>
        {(["users", "yawps", "hashtags"] as const).map((t2) => (
          <button key={t2} onClick={() => { setTab(t2); if (query) handleSearch(); }}
            style={{ background: tab === t2 ? `${t.accent}1a` : "transparent", color: tab === t2 ? t.accent : t.muted, border: `1px solid ${t.border}`, padding: "5px 14px", borderRadius: 4, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: 0.5, textTransform: "uppercase" }}>
            {t2}
          </button>
        ))}
      </div>

      {loading && <div style={{ textAlign: "center", padding: 30, color: t.muted }}>Searching...</div>}

      {/* Results */}
      {!loading && query && tab === "users" && (
        <div>
          {users.length === 0 && <div style={{ color: t.muted, fontSize: 12, padding: 20, textAlign: "center" }}>No users found.</div>}
          {users.map((u) => (
            <div key={u.id} onClick={() => router.push(`/profile/${u.handle.replace("@", "")}`)}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 6, cursor: "pointer", border: `1px solid ${t.border}`, marginBottom: 6, transition: "background 0.15s" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = t.card)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
              <span style={{ fontSize: 24 }}>{u.avatar_emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{u.display_name}</div>
                <div style={{ fontSize: 11, color: t.muted }}>{u.handle}</div>
                {u.bio && <div style={{ fontSize: 11, color: t.muted, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.bio}</div>}
              </div>
              <span style={{ fontSize: 10, color: repColor(u.reputation), border: `1px solid ${repColor(u.reputation)}`, borderRadius: 3, padding: "1px 6px", fontFamily: "'IBM Plex Mono', monospace" }}>REP {u.reputation}</span>
            </div>
          ))}
        </div>
      )}

      {!loading && query && tab === "yawps" && (
        <div>
          {yawps.length === 0 && <div style={{ color: t.muted, fontSize: 12, padding: 20, textAlign: "center" }}>No yawps found.</div>}
          {yawps.map((y: any) => (
            <YawpCard key={y.id} yawp={{
              id: y.id, content: y.content, created_at: y.created_at, author: y.author,
              like_count: y.likes?.[0]?.count || 0, echo_count: y.echoes?.[0]?.count || 0,
              reply_count: 0, flag_count: y.flags?.[0]?.count || 0, liked_by_me: false,
            }} currentUserId={currentUser?.id || ""} />
          ))}
        </div>
      )}

      {!loading && query && tab === "hashtags" && (
        <div>
          {hashtags.length === 0 && <div style={{ color: t.muted, fontSize: 12, padding: 20, textAlign: "center" }}>No hashtags found.</div>}
          {hashtags.map((h) => (
            <div key={h.id} onClick={() => searchHashtag(h.tag)}
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", borderRadius: 6, cursor: "pointer", border: `1px solid ${t.border}`, marginBottom: 6 }}
              onMouseEnter={(e) => (e.currentTarget.style.background = t.card)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
              <span style={{ fontSize: 14, color: t.accent, fontWeight: 600 }}>#{h.tag}</span>
              <span style={{ fontSize: 11, color: t.muted }}>{h.usage_count} yawps</span>
            </div>
          ))}
        </div>
      )}

      {/* Default view (no search) */}
      {!query && (
        <>
          {/* Trending */}
          {trending.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 9, color: t.muted, letterSpacing: 1, marginBottom: 8 }}>🔥 TRENDING</div>
              {trending.map((h) => (
                <div key={h.id} onClick={() => searchHashtag(h.tag)}
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", borderRadius: 4, cursor: "pointer", marginBottom: 4 }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = t.card)}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                  <span style={{ fontSize: 13, color: t.accent }}>#{h.tag}</span>
                  <span style={{ fontSize: 10, color: t.muted }}>{h.usage_count} yawps</span>
                </div>
              ))}
            </div>
          )}

          {/* Suggested follows */}
          {suggested.length > 0 && (
            <div>
              <div style={{ fontSize: 9, color: t.muted, letterSpacing: 1, marginBottom: 8 }}>👥 WHO TO FOLLOW</div>
              {suggested.map((u) => (
                <div key={u.id} onClick={() => router.push(`/profile/${u.handle.replace("@", "")}`)}
                  style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 6, cursor: "pointer", border: `1px solid ${t.border}`, marginBottom: 6 }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = t.card)}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                  <span style={{ fontSize: 22 }}>{u.avatar_emoji}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: t.text }}>{u.display_name}</div>
                    <div style={{ fontSize: 10, color: t.muted }}>{u.handle}</div>
                  </div>
                  <span style={{ fontSize: 10, color: repColor(u.reputation), border: `1px solid ${repColor(u.reputation)}`, borderRadius: 3, padding: "1px 6px" }}>REP {u.reputation}</span>
                </div>
              ))}
            </div>
          )}

          {trending.length === 0 && suggested.length === 0 && (
            <div style={{ textAlign: "center", padding: 40, color: t.muted, fontSize: 13 }}>
              <div style={{ fontSize: 32, marginBottom: 10 }}>🔍</div>
              Search for users, yawps, or hashtags above.
            </div>
          )}
        </>
      )}
    </div>
  );
}
