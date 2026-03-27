"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";
import { useYawpStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import { THEMES } from "@/lib/themes";
import { formatDistanceToNowStrict } from "date-fns";
import type { Profile } from "@/lib/database.types";

interface YawpCardProps {
  yawp: {
    id: string;
    content: string;
    created_at: string;
    author: Profile;
    like_count: number;
    echo_count: number;
    reply_count: number;
    flag_count: number;
    liked_by_me: boolean;
  };
  currentUserId: string;
  onBlock?: (userId: string) => void;
}

export default function YawpCard({ yawp, currentUserId, onBlock }: YawpCardProps) {
  const { theme, showToast } = useYawpStore();
  const t = THEMES[theme];
  const supabase = createClient();
  const router = useRouter();
  const [liked, setLiked] = useState(yawp.liked_by_me);
  const [likeCount, setLikeCount] = useState(yawp.like_count);
  const isLowRep = yawp.author.reputation < 30;
  const isFlagged = yawp.flag_count >= 3;

  const timeAgo = formatDistanceToNowStrict(new Date(yawp.created_at), {
    addSuffix: false,
  });

  const handleLike = async () => {
    if (liked) {
      setLiked(false);
      setLikeCount((c) => c - 1);
      await supabase
        .from("likes")
        .delete()
        .eq("user_id", currentUserId)
        .eq("yawp_id", yawp.id);
    } else {
      setLiked(true);
      setLikeCount((c) => c + 1);
      await supabase.from("likes").insert({
        user_id: currentUserId,
        yawp_id: yawp.id,
      });
    }
  };

  const handleEcho = async () => {
    await supabase.from("echoes").insert({
      user_id: currentUserId,
      yawp_id: yawp.id,
    });
    showToast("🔁 Echoed!");
    router.refresh();
  };

  const handleFlag = async () => {
    const { error } = await supabase.from("flags").insert({
      reporter_id: currentUserId,
      yawp_id: yawp.id,
    });
    if (!error) {
      showToast("🚩 Flagged for review.");
    } else {
      showToast("Already flagged.");
    }
  };

  return (
    <div
      style={{
        padding: "14px 20px",
        borderBottom: `1px solid ${t.border}`,
        transition: "background 0.15s",
        position: "relative",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = t.card)}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      {isFlagged && (
        <div
          style={{
            position: "absolute",
            top: 6,
            right: 12,
            fontSize: 9,
            color: "#ef4444",
            background: "rgba(239,68,68,0.1)",
            padding: "2px 6px",
            borderRadius: 3,
            border: "1px solid rgba(239,68,68,0.2)",
          }}
        >
          🚩 flagged ({yawp.flag_count})
        </div>
      )}

      <div style={{ display: "flex", gap: 12 }}>
        <div
          style={{ fontSize: 24, cursor: "pointer", flexShrink: 0 }}
          onClick={() => router.push(`/profile/${yawp.author.handle.replace("@", "")}`)}
        >
          {yawp.author.avatar_emoji}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Author info */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span
              style={{ fontWeight: 600, fontSize: 13, cursor: "pointer", color: t.text }}
              onClick={() => router.push(`/profile/${yawp.author.handle.replace("@", "")}`)}
            >
              {yawp.author.display_name}
            </span>
            <span style={{ color: t.muted, fontSize: 12 }}>{yawp.author.handle}</span>
            <RepBadge score={yawp.author.reputation} />
            <span style={{ color: t.border, fontSize: 11 }}>· {timeAgo}</span>
          </div>

          {/* Content */}
          <div
            style={{
              fontSize: 14,
              lineHeight: 1.6,
              marginTop: 6,
              color: isLowRep ? t.muted : t.text,
              fontStyle: isLowRep ? "italic" : "normal",
            }}
          >
            {isLowRep && (
              <span style={{ fontSize: 10, color: "#ef4444", display: "block", marginBottom: 4 }}>
                ⚠️ Low reputation user
              </span>
            )}
            {yawp.content}
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 20, marginTop: 10 }}>
            <ActionBtn
              icon="💬"
              count={yawp.reply_count}
              onClick={() => router.push(`/yawp/${yawp.id}`)}
              t={t}
            />
            <ActionBtn icon="🔁" count={yawp.echo_count} onClick={handleEcho} t={t} />
            <ActionBtn
              icon={liked ? "❤️" : "🤍"}
              count={likeCount}
              active={liked}
              onClick={handleLike}
              t={t}
            />
            <ActionBtn icon="🚩" label="flag" onClick={handleFlag} t={t} />
            {yawp.author.id !== currentUserId && onBlock && (
              <ActionBtn
                icon="🚫"
                label="block"
                onClick={() => onBlock(yawp.author.id)}
                danger
                t={t}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function RepBadge({ score }: { score: number }) {
  const color = score >= 80 ? "#4ade80" : score >= 50 ? "#facc15" : "#ef4444";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        fontSize: 11,
        fontFamily: "'IBM Plex Mono', monospace",
        color,
        border: `1px solid ${color}`,
        borderRadius: 3,
        padding: "1px 6px",
        letterSpacing: 0.5,
      }}
    >
      REP {score}
    </span>
  );
}

function ActionBtn({
  icon,
  count,
  label,
  active,
  onClick,
  danger,
  t,
}: {
  icon: string;
  count?: number;
  label?: string;
  active?: boolean;
  onClick?: () => void;
  danger?: boolean;
  t: any;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "transparent",
        border: "none",
        color: danger ? "#ef4444" : active ? "#ef4444" : t.muted,
        cursor: "pointer",
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: 12,
        display: "flex",
        alignItems: "center",
        gap: 4,
        padding: "2px 6px",
        borderRadius: 3,
        transition: "background 0.1s",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.background = danger
          ? "rgba(239,68,68,0.1)"
          : "rgba(255,255,255,0.05)")
      }
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      {icon}
      {count !== undefined && <span>{count}</span>}
      {label && <span style={{ fontSize: 10, letterSpacing: 0.5 }}>{label}</span>}
    </button>
  );
}
