"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useYawpStore } from "@/lib/store";
import { THEMES } from "@/lib/themes";
import { useRouter } from "next/navigation";
import { formatDistanceToNowStrict } from "date-fns";
import type { Notification, Profile } from "@/lib/database.types";

type NotifWithActor = Notification & { actor: Profile };

const ICONS: Record<string, string> = { like: "❤️", echo: "🔁", follow: "👤", reply: "💬", mention: "📢", ban_vote: "🗳️" };

export default function NotificationsPage() {
  const { theme, currentUser, setUnreadNotifs, showToast } = useYawpStore();
  const t = THEMES[theme];
  const supabase = createClient();
  const router = useRouter();
  const [notifs, setNotifs] = useState<NotifWithActor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    loadNotifications();

    const channel = supabase
      .channel("notifs-realtime")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${currentUser.id}` }, () => {
        loadNotifications();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [currentUser]);

  const loadNotifications = async () => {
    if (!currentUser) return;
    const { data } = await supabase
      .from("notifications")
      .select("*, actor:profiles!actor_id(*)")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false })
      .limit(50);
    setNotifs((data as NotifWithActor[]) || []);
    const unread = (data || []).filter((n: any) => !n.read).length;
    setUnreadNotifs(unread);
    setLoading(false);
  };

  const markAllRead = async () => {
    if (!currentUser) return;
    await supabase.from("notifications").update({ read: true }).eq("user_id", currentUser.id).eq("read", false);
    setNotifs(notifs.map((n) => ({ ...n, read: true })));
    setUnreadNotifs(0);
    showToast("✅ All read.");
  };

  const handleClick = async (n: NotifWithActor) => {
    if (!n.read) {
      await supabase.from("notifications").update({ read: true }).eq("id", n.id);
      setNotifs(notifs.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
      setUnreadNotifs(Math.max(0, notifs.filter((x) => !x.read).length - 1));
    }
    if (n.type === "follow") {
      router.push(`/profile/${n.actor.handle.replace("@", "")}`);
    } else if (n.yawp_id) {
      router.push(`/yawp/${n.yawp_id}`);
    }
  };

  const LABELS: Record<string, string> = {
    like: "liked your yawp",
    echo: "echoed your yawp",
    follow: "followed you",
    reply: "replied to your yawp",
    mention: "mentioned you",
    ban_vote: "Community ban vote update",
  };

  const unreadCount = notifs.filter((n) => !n.read).length;

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
        <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Space Mono', monospace", color: t.accent }}>🔔 Notifications</div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} style={{ background: "transparent", color: t.muted, border: `1px solid ${t.border}`, padding: "4px 10px", borderRadius: 3, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10 }}>MARK ALL READ</button>
        )}
      </div>
      <div style={{ fontSize: 12, color: t.muted, marginBottom: 20 }}>{unreadCount} unread</div>

      {loading && <div style={{ textAlign: "center", padding: 40, color: t.muted }}>Loading...</div>}

      {!loading && notifs.length === 0 && (
        <div style={{ textAlign: "center", padding: 40, color: t.muted, fontSize: 13 }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>🔕</div>
          No notifications yet. Start yawping and they'll come.
        </div>
      )}

      {notifs.map((n) => (
        <div key={n.id} onClick={() => handleClick(n)}
          style={{ display: "flex", gap: 12, padding: "10px 12px", borderRadius: 6, marginBottom: 4, background: n.read ? "transparent" : `${t.accent}08`, borderLeft: n.read ? "3px solid transparent" : `3px solid ${t.accent}`, cursor: "pointer", transition: "background 0.15s" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = t.card)}
          onMouseLeave={(e) => (e.currentTarget.style.background = n.read ? "transparent" : `${t.accent}08`)}>
          <span style={{ fontSize: 18 }}>{ICONS[n.type] || "📢"}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, color: t.text, lineHeight: 1.5 }}>
              <strong>{n.actor?.display_name}</strong>{" "}
              <span style={{ color: t.muted }}>{LABELS[n.type] || n.type}</span>
            </div>
            <div style={{ fontSize: 10, color: t.border, marginTop: 4 }}>
              {formatDistanceToNowStrict(new Date(n.created_at), { addSuffix: true })}
            </div>
          </div>
          {!n.read && <div style={{ width: 8, height: 8, borderRadius: "50%", background: t.accent, flexShrink: 0, marginTop: 6 }} />}
        </div>
      ))}
    </div>
  );
}
