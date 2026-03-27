"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";
import { useYawpStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import { THEMES } from "@/lib/themes";

const MAX_CHARS = 280;

export default function YawpComposer() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const { currentUser, theme, showToast } = useYawpStore();
  const t = THEMES[theme];
  const supabase = createClient();
  const router = useRouter();

  const handleSubmit = async () => {
    if (!text.trim() || text.length > MAX_CHARS || !currentUser) return;
    setLoading(true);

    const { error } = await supabase.from("yawps").insert({
      author_id: currentUser.id,
      content: text.trim(),
    });

    if (error) {
      showToast("❌ Failed to yawp. Try again.");
    } else {
      setText("");
      showToast("📢 Yawped into the void!");
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <div
      style={{
        padding: 14,
        borderBottom: `2px solid ${t.border}`,
        background: t.card,
      }}
    >
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
        <div style={{ fontSize: 26 }}>{currentUser?.avatar_emoji || "🧑"}</div>
        <div style={{ flex: 1 }}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="sound your barbaric yawp..."
            maxLength={MAX_CHARS}
            disabled={loading}
            style={{
              width: "100%",
              background: "transparent",
              border: "none",
              color: t.text,
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 14,
              resize: "none",
              outline: "none",
              minHeight: 55,
              lineHeight: 1.5,
              opacity: loading ? 0.5 : 1,
            }}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 6,
            }}
          >
            <span
              style={{
                fontSize: 11,
                color: text.length > MAX_CHARS - 20 ? "#ef4444" : t.border,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {text.length}/{MAX_CHARS}
            </span>
            <button
              onClick={handleSubmit}
              disabled={!text.trim() || text.length > MAX_CHARS || loading}
              style={{
                background:
                  text.trim() && text.length <= MAX_CHARS && !loading
                    ? t.accent
                    : t.border,
                color:
                  text.trim() && text.length <= MAX_CHARS && !loading
                    ? t.bg
                    : t.muted,
                border: "none",
                padding: "7px 20px",
                borderRadius: 4,
                fontFamily: "'Space Mono', monospace",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: 1,
                cursor:
                  text.trim() && text.length <= MAX_CHARS && !loading
                    ? "pointer"
                    : "not-allowed",
              }}
            >
              {loading ? "..." : "🗣️ YAWP"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
