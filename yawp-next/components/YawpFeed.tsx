"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useYawpStore } from "@/lib/store";
import { THEMES } from "@/lib/themes";
import YawpCard from "./YawpCard";

interface YawpFeedProps {
  initialYawps: any[];
  blockedIds: string[];
  currentUserId: string;
}

export default function YawpFeed({
  initialYawps,
  blockedIds: initialBlockedIds,
  currentUserId,
}: YawpFeedProps) {
  const [yawps, setYawps] = useState(initialYawps);
  const [blockedIds, setBlockedIds] = useState(initialBlockedIds);
  const { theme, showToast } = useYawpStore();
  const t = THEMES[theme];
  const supabase = createClient();

  // Realtime: listen for new yawps
  useEffect(() => {
    const channel = supabase
      .channel("yawps-feed")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "yawps" },
        async (payload) => {
          // Fetch the full yawp with author
          const { data } = await supabase
            .from("yawps")
            .select("*, author:profiles!author_id(*)")
            .eq("id", payload.new.id)
            .single();

          if (data && !blockedIds.includes(data.author_id)) {
            setYawps((prev) => [
              {
                ...data,
                like_count: 0,
                echo_count: 0,
                reply_count: 0,
                flag_count: 0,
                liked_by_me: false,
              },
              ...prev,
            ]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [blockedIds]);

  const handleBlock = async (userId: string) => {
    const { error } = await supabase.from("blocks").insert({
      blocker_id: currentUserId,
      blocked_id: userId,
    });

    if (!error) {
      setBlockedIds([...blockedIds, userId]);
      showToast("🚫 User blocked.");
    }
  };

  const visibleYawps = yawps.filter(
    (y: any) => !blockedIds.includes(y.author?.id || y.author_id)
  );

  if (visibleYawps.length === 0) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "40px 20px",
          color: t.muted,
          fontSize: 13,
        }}
      >
        <div style={{ fontSize: 32, marginBottom: 10 }}>🦗</div>
        Nothing here yet. Be the first to yawp.
      </div>
    );
  }

  return (
    <div>
      {visibleYawps.map((yawp: any) => (
        <YawpCard
          key={yawp.id}
          yawp={{
            id: yawp.id,
            content: yawp.content,
            created_at: yawp.created_at,
            author: yawp.author,
            like_count: yawp.likes?.[0]?.count || yawp.like_count || 0,
            echo_count: yawp.echoes?.[0]?.count || yawp.echo_count || 0,
            reply_count: yawp.replies?.[0]?.count || yawp.reply_count || 0,
            flag_count: yawp.flags?.[0]?.count || yawp.flag_count || 0,
            liked_by_me: yawp.liked_by_me || false,
          }}
          currentUserId={currentUserId}
          onBlock={handleBlock}
        />
      ))}
    </div>
  );
}
