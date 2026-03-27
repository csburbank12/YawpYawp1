"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useYawpStore } from "@/lib/store";
import { THEMES, getThemeCSSVars } from "@/lib/themes";
import { createClient } from "@/lib/supabase";
import type { Profile } from "@/lib/database.types";
import type { ThemeKey } from "@/lib/themes";

interface AppShellProps {
  profile: Profile | null;
  children: ReactNode;
}

export default function AppShell({ profile, children }: AppShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme, toast, unreadDMs, unreadNotifs, setCurrentUser, setUnreadDMs, setUnreadNotifs } = useYawpStore();
  const supabase = createClient();
  const t = THEMES[theme];
  const cssVars = getThemeCSSVars(t);

  useEffect(() => {
    if (profile) {
      setCurrentUser(profile);
      const saved = localStorage.getItem("yawp-theme") as ThemeKey | null;
      if (saved && THEMES[saved]) setTheme(saved);
    }
  }, [profile]);

  // Apply CSS variables
  useEffect(() => {
    Object.entries(cssVars).forEach(([key, value]) => {
      document.documentElement.style.setProperty(key, value);
    });
  }, [theme]);

  // Realtime unread counts
  useEffect(() => {
    if (!profile) return;

    const loadCounts = async () => {
      const { count: dmCount } = await supabase.from("direct_messages").select("*", { count: "exact", head: true }).eq("receiver_id", profile.id).eq("read", false);
      const { count: notifCount } = await supabase.from("notifications").select("*", { count: "exact", head: true }).eq("user_id", profile.id).eq("read", false);
      setUnreadDMs(dmCount || 0);
      setUnreadNotifs(notifCount || 0);
    };
    loadCounts();

    const channel = supabase
      .channel("unread-counts")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "direct_messages", filter: `receiver_id=eq.${profile.id}` }, () => loadCounts())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${profile.id}` }, () => loadCounts())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [profile]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth");
    router.refresh();
  };

  const navItems = [
    { path: "/feed", label: "FEED", icon: "📡", badge: 0 },
    { path: "/search", label: "SEARCH", icon: "🔍", badge: 0 },
    { path: "/dms", label: "DMs", icon: "✉️", badge: unreadDMs },
    { path: "/notifications", label: "ALERTS", icon: "🔔", badge: unreadNotifs },
    { path: "/profile", label: "YOU", icon: "👤", badge: 0 },
    { path: "/mod", label: "MOD", icon: "🔨", badge: 0 },
  ];

  const isActive = (path: string) => pathname.startsWith(path);

  return (
    <div style={{ minHeight: "100vh", paddingBottom: 60, ...cssVars } as React.CSSProperties}>
      {/* ─── DESKTOP HEADER ─── */}
      <header className="yawp-header" style={{ borderBottom: `2px solid ${t.border}`, padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, background: t.bg, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => router.push("/feed")}>
          <div style={{ fontSize: 24, fontFamily: "'Space Mono', monospace", fontWeight: 700, color: t.accent, letterSpacing: -1 }}>🗣️ YAWP</div>
          <span className="yawp-tagline" style={{ fontSize: 8, color: t.muted, border: `1px solid ${t.border}`, padding: "2px 5px", borderRadius: 3, letterSpacing: 1 }}>I sound my barbaric yawp</span>
        </div>
        <nav className="yawp-desktop-nav" style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
          {navItems.map((item) => (
            <button key={item.path} onClick={() => router.push(item.path)}
              style={{ background: isActive(item.path) ? `${t.accent}1a` : "transparent", color: isActive(item.path) ? t.accent : t.muted, border: `1px solid ${t.border}`, padding: "5px 10px", borderRadius: 4, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, letterSpacing: 0.5, position: "relative" }}>
              {item.icon} {item.label}
              {item.badge > 0 && <span style={{ position: "absolute", top: -4, right: -4, background: t.accent, color: t.bg, fontSize: 8, fontWeight: 700, borderRadius: 10, padding: "1px 4px", minWidth: 14, textAlign: "center" }}>{item.badge}</span>}
            </button>
          ))}
          <button onClick={handleLogout} style={{ background: "transparent", color: t.muted, border: `1px solid ${t.border}`, padding: "5px 10px", borderRadius: 4, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, letterSpacing: 0.5 }}>
            🚪 OUT
          </button>
        </nav>
      </header>

      <div style={{ display: "flex", maxWidth: 920, margin: "0 auto" }}>
        {/* ─── DESKTOP SIDEBAR ─── */}
        <aside className="yawp-sidebar" style={{ width: 190, borderRight: `1px solid ${t.border}22`, padding: "16px 14px", display: "flex", flexDirection: "column", gap: 14, position: "sticky", top: 48, height: "calc(100vh - 48px)", overflowY: "auto", flexShrink: 0 }}>
          {profile && (
            <div>
              <div style={{ fontSize: 9, color: t.muted, letterSpacing: 1, marginBottom: 6 }}>YOUR STATS</div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 3 }}>
                <span style={{ color: t.muted }}>Rep</span>
                <span style={{ color: profile.reputation >= 80 ? "#4ade80" : profile.reputation >= 50 ? "#facc15" : "#ef4444" }}>{profile.reputation}</span>
              </div>
              <div style={{ height: 4, background: t.border, borderRadius: 2, overflow: "hidden", marginTop: 4 }}>
                <div style={{ width: `${profile.reputation}%`, height: "100%", background: `linear-gradient(90deg, ${t.accent}, #4ade80)`, borderRadius: 2 }} />
              </div>
            </div>
          )}

          <div>
            <div style={{ fontSize: 9, color: t.muted, letterSpacing: 1, marginBottom: 6 }}>🎨 THEME</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 3 }}>
              {(Object.entries(THEMES) as [ThemeKey, typeof t][]).map(([key, th]) => (
                <button key={key} onClick={() => setTheme(key)} style={{ background: th.bg, color: th.accent, border: theme === key ? `2px solid ${th.accent}` : `1px solid ${th.border}`, padding: "3px 5px", borderRadius: 3, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 8, letterSpacing: 0.3 }}>{th.name}</button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 9, color: t.muted, letterSpacing: 1, marginBottom: 6 }}>COMMUNITY CODE</div>
            <div style={{ fontSize: 10, color: t.muted, lineHeight: 1.6, background: t.card, padding: 8, borderRadius: 4, border: `1px solid ${t.border}` }}>
              <div>✓ Be a human</div><div>✓ No harassment</div><div>✓ No spam / bots</div><div>✓ Rep &lt; 20 = muted</div>
              <div style={{ color: "#ef4444", marginTop: 4 }}>✗ Assholes get banned</div>
            </div>
          </div>
        </aside>

        {/* ─── MAIN CONTENT ─── */}
        <main style={{ flex: 1, minWidth: 0 }}>{children}</main>
      </div>

      {/* ─── MOBILE BOTTOM NAV ─── */}
      <nav className="yawp-mobile-nav" style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: t.bg, borderTop: `2px solid ${t.border}`, display: "none", justifyContent: "space-around", padding: "6px 0 10px", zIndex: 100 }}>
        {navItems.filter((n) => n.path !== "/mod").map((item) => (
          <button key={item.path} onClick={() => router.push(item.path)}
            style={{ background: "transparent", border: "none", color: isActive(item.path) ? t.accent : t.muted, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "4px 8px", position: "relative", fontFamily: "'IBM Plex Mono', monospace" }}>
            <span style={{ fontSize: 20 }}>{item.icon}</span>
            <span style={{ fontSize: 8, letterSpacing: 0.5 }}>{item.label}</span>
            {item.badge > 0 && <span style={{ position: "absolute", top: 0, right: 2, background: t.accent, color: t.bg, fontSize: 8, fontWeight: 700, borderRadius: 10, padding: "0px 4px", minWidth: 14, textAlign: "center" }}>{item.badge}</span>}
          </button>
        ))}
      </nav>

      {/* TOAST */}
      {toast && (
        <div className="yawp-toast" style={{ position: "fixed", bottom: 70, left: "50%", transform: "translateX(-50%)", background: t.card, color: t.accent, border: `1px solid ${t.border}`, padding: "8px 20px", borderRadius: 6, fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, zIndex: 1000, boxShadow: "0 4px 20px rgba(0,0,0,0.5)" }}>{toast}</div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .yawp-sidebar { display: none !important; }
          .yawp-desktop-nav { display: none !important; }
          .yawp-mobile-nav { display: flex !important; }
          .yawp-tagline { display: none !important; }
        }
      `}</style>
    </div>
  );
}
