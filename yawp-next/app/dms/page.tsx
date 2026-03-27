"use client";

import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase";
import { useYawpStore } from "@/lib/store";
import { THEMES } from "@/lib/themes";
import { formatDistanceToNowStrict } from "date-fns";
import type { Profile, DirectMessage } from "@/lib/database.types";

type Conversation = {
  user: Profile;
  lastMessage: DirectMessage;
  unreadCount: number;
};

export default function DMsPage() {
  const { theme, currentUser, showToast } = useYawpStore();
  const t = THEMES[theme];
  const supabase = createClient();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeChat, setActiveChat] = useState<Profile | null>(null);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [msgText, setMsgText] = useState("");
  const [loading, setLoading] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);

  // Load conversations
  useEffect(() => {
    if (!currentUser) return;
    loadConversations();

    const channel = supabase
      .channel("dm-realtime")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "direct_messages" }, (payload) => {
        const msg = payload.new as DirectMessage;
        if (msg.sender_id === currentUser.id || msg.receiver_id === currentUser.id) {
          if (activeChat && (msg.sender_id === activeChat.id || msg.receiver_id === activeChat.id)) {
            setMessages((prev) => [...prev, msg]);
          }
          loadConversations();
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [currentUser, activeChat]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const loadConversations = async () => {
    if (!currentUser) return;
    // Get all DMs involving this user, grouped by conversation partner
    const { data: allDMs } = await supabase
      .from("direct_messages")
      .select("*, sender:profiles!sender_id(*), receiver:profiles!receiver_id(*)")
      .or(`sender_id.eq.${currentUser.id},receiver_id.eq.${currentUser.id}`)
      .order("created_at", { ascending: false });

    if (!allDMs) { setLoading(false); return; }

    const convMap = new Map<string, Conversation>();
    for (const dm of allDMs) {
      const otherUser = dm.sender_id === currentUser.id ? (dm as any).receiver : (dm as any).sender;
      if (!convMap.has(otherUser.id)) {
        const unread = allDMs.filter(
          (m: any) => m.sender_id === otherUser.id && m.receiver_id === currentUser.id && !m.read
        ).length;
        convMap.set(otherUser.id, { user: otherUser, lastMessage: dm, unreadCount: unread });
      }
    }
    setConversations(Array.from(convMap.values()));
    setLoading(false);
  };

  const openChat = async (user: Profile) => {
    setActiveChat(user);
    if (!currentUser) return;
    const { data } = await supabase
      .from("direct_messages")
      .select("*")
      .or(`and(sender_id.eq.${currentUser.id},receiver_id.eq.${user.id}),and(sender_id.eq.${user.id},receiver_id.eq.${currentUser.id})`)
      .order("created_at", { ascending: true });
    setMessages(data || []);

    // Mark as read
    await supabase
      .from("direct_messages")
      .update({ read: true })
      .eq("sender_id", user.id)
      .eq("receiver_id", currentUser.id)
      .eq("read", false);
  };

  const sendMessage = async () => {
    if (!msgText.trim() || !activeChat || !currentUser) return;
    const { error } = await supabase.from("direct_messages").insert({
      sender_id: currentUser.id,
      receiver_id: activeChat.id,
      content: msgText.trim(),
    });
    if (!error) { setMsgText(""); } else { showToast("❌ Failed to send."); }
  };

  // ─── Chat View ───
  if (activeChat) return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 52px)" }}>
      <div style={{ padding: "12px 16px", borderBottom: `1px solid ${t.border}`, display: "flex", alignItems: "center", gap: 10, background: t.card }}>
        <button onClick={() => setActiveChat(null)} style={{ background: "transparent", border: "none", color: t.muted, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>← back</button>
        <span style={{ fontSize: 20 }}>{activeChat.avatar_emoji}</span>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{activeChat.display_name}</div>
          <div style={{ fontSize: 10, color: t.muted }}>{activeChat.handle}</div>
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
        {messages.length === 0 && (
          <div style={{ textAlign: "center", color: t.muted, fontSize: 12, padding: 40 }}>
            Start of your conversation with {activeChat.display_name}
          </div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} style={{ display: "flex", justifyContent: msg.sender_id === currentUser?.id ? "flex-end" : "flex-start" }}>
            <div style={{
              maxWidth: "75%", padding: "8px 14px",
              borderRadius: msg.sender_id === currentUser?.id ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
              background: msg.sender_id === currentUser?.id ? t.accent : t.card,
              color: msg.sender_id === currentUser?.id ? t.bg : t.text,
              fontSize: 13, lineHeight: 1.5,
              border: msg.sender_id === currentUser?.id ? "none" : `1px solid ${t.border}`,
            }}>
              <div>{msg.content}</div>
              <div style={{ fontSize: 9, marginTop: 4, opacity: 0.6 }}>
                {formatDistanceToNowStrict(new Date(msg.created_at), { addSuffix: true })}
              </div>
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div style={{ padding: 12, borderTop: `1px solid ${t.border}`, display: "flex", gap: 8, background: t.card }}>
        <input value={msgText} onChange={(e) => setMsgText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="type a message..." maxLength={2000}
          style={{ flex: 1, background: t.bg, border: `1px solid ${t.border}`, color: t.text, padding: "8px 12px", borderRadius: 6, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, outline: "none" }} />
        <button onClick={sendMessage} style={{ background: t.accent, color: t.bg, border: "none", padding: "8px 16px", borderRadius: 6, fontFamily: "'Space Mono', monospace", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>SEND</button>
      </div>
    </div>
  );

  // ─── Conversation List ───
  return (
    <div style={{ padding: 20 }}>
      <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Space Mono', monospace", color: t.accent, marginBottom: 4 }}>✉️ Direct Messages</div>
      <div style={{ fontSize: 12, color: t.muted, marginBottom: 20 }}>Private conversations — no algorithms, no ads.</div>

      {loading && <div style={{ color: t.muted, fontSize: 12, textAlign: "center", padding: 40 }}>Loading...</div>}

      {!loading && conversations.length === 0 && (
        <div style={{ textAlign: "center", padding: 40, color: t.muted, fontSize: 13 }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>✉️</div>
          No messages yet. Visit someone's profile to start a conversation.
        </div>
      )}

      {conversations.map((conv) => (
        <div key={conv.user.id} onClick={() => openChat(conv.user)}
          style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 6, cursor: "pointer", border: `1px solid ${t.border}`, marginBottom: 8, background: conv.unreadCount > 0 ? `${t.accent}11` : "transparent", transition: "background 0.15s" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = t.card)}
          onMouseLeave={(e) => (e.currentTarget.style.background = conv.unreadCount > 0 ? `${t.accent}11` : "transparent")}>
          <span style={{ fontSize: 28 }}>{conv.user.avatar_emoji}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{conv.user.display_name}</span>
              <span style={{ fontSize: 10, color: t.muted }}>
                {formatDistanceToNowStrict(new Date(conv.lastMessage.created_at), { addSuffix: false })}
              </span>
            </div>
            <div style={{ fontSize: 12, color: t.muted, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {conv.lastMessage.sender_id === currentUser?.id ? "You: " : ""}{conv.lastMessage.content}
            </div>
          </div>
          {conv.unreadCount > 0 && (
            <span style={{ background: t.accent, color: t.bg, fontSize: 10, fontWeight: 700, borderRadius: 10, padding: "2px 8px" }}>{conv.unreadCount}</span>
          )}
        </div>
      ))}
    </div>
  );
}
