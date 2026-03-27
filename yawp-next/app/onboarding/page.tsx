"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { THEMES, type ThemeKey } from "@/lib/themes";

const INTEREST_OPTIONS = [
  "coding", "music", "art", "gaming", "sports", "cooking",
  "photography", "writing", "science", "politics", "fashion",
  "film", "books", "travel", "fitness", "design", "startups",
  "philosophy", "nature", "podcasts", "anime", "crypto",
];

const EMOJI_OPTIONS = ["🧑‍💻", "👩‍🎤", "🧔", "🧙‍♀️", "👨‍🚀", "🧑‍🎨", "👩‍🔬", "🦊", "🐱", "🌙", "⚡", "🔥", "🌊", "🌿", "💀", "👾", "🤖", "🦉"];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [emoji, setEmoji] = useState("🧑‍💻");
  const [selectedTheme, setSelectedTheme] = useState<ThemeKey>("terminal");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [song, setSong] = useState("");
  const [saving, setSaving] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const t = THEMES[selectedTheme];

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const handleFinish = async () => {
    setSaving(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { router.push("/auth"); return; }

    await supabase.from("profiles").update({
      display_name: displayName || session.user.email?.split("@")[0] || "Human",
      bio: bio || null,
      avatar_emoji: emoji,
      theme: selectedTheme,
      interests: selectedInterests,
      profile_song: song || null,
    }).eq("id", session.user.id);

    if (typeof window !== "undefined") {
      localStorage.setItem("yawp-theme", selectedTheme);
      localStorage.setItem("yawp-onboarded", "true");
    }

    router.push("/feed");
    router.refresh();
  };

  const steps = [
    // Step 0: Welcome + name
    <div key="welcome" style={{ textAlign: "center" }}>
      <div style={{ fontSize: 64, marginBottom: 16, animation: "fadeUp 0.5s ease" }}>🗣️</div>
      <h1 style={{ fontSize: 28, fontFamily: "'Playfair Display', serif", fontWeight: 700, marginBottom: 8, animation: "fadeUp 0.6s ease" }}>
        Welcome to <span style={{ color: t.accent }}>Yawp</span>
      </h1>
      <p style={{ color: "#666", fontSize: 13, marginBottom: 32, lineHeight: 1.6, animation: "fadeUp 0.7s ease" }}>
        Let's set up your profile. This takes about 30 seconds.
      </p>
      <div style={{ maxWidth: 320, margin: "0 auto", animation: "fadeUp 0.8s ease" }}>
        <label style={{ fontSize: 10, color: "#555", letterSpacing: 1, display: "block", textAlign: "left", marginBottom: 6 }}>WHAT SHOULD WE CALL YOU?</label>
        <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name"
          style={{ width: "100%", background: "#111", border: `1px solid ${t.border}`, color: "#e8e6e1", padding: "12px 14px", borderRadius: 6, fontFamily: "'IBM Plex Mono', monospace", fontSize: 14, outline: "none", marginBottom: 16 }} />
        <label style={{ fontSize: 10, color: "#555", letterSpacing: 1, display: "block", textAlign: "left", marginBottom: 6 }}>PICK YOUR AVATAR</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
          {EMOJI_OPTIONS.map((e) => (
            <button key={e} onClick={() => setEmoji(e)}
              style={{ fontSize: 24, padding: 6, borderRadius: 8, border: emoji === e ? `2px solid ${t.accent}` : "2px solid #222", background: emoji === e ? `${t.accent}15` : "#111", cursor: "pointer", width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {e}
            </button>
          ))}
        </div>
      </div>
    </div>,

    // Step 1: Bio + song
    <div key="bio" style={{ textAlign: "center" }}>
      <div style={{ fontSize: 48, marginBottom: 16, animation: "fadeUp 0.5s ease" }}>{emoji}</div>
      <h2 style={{ fontSize: 22, fontFamily: "'Playfair Display', serif", marginBottom: 8, animation: "fadeUp 0.6s ease" }}>Tell us about yourself</h2>
      <p style={{ color: "#666", fontSize: 12, marginBottom: 24, animation: "fadeUp 0.7s ease" }}>Optional — you can always change this later.</p>
      <div style={{ maxWidth: 400, margin: "0 auto", animation: "fadeUp 0.8s ease" }}>
        <label style={{ fontSize: 10, color: "#555", letterSpacing: 1, display: "block", textAlign: "left", marginBottom: 6 }}>BIO (280 chars max)</label>
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="just vibing on yawp..." maxLength={280}
          style={{ width: "100%", background: "#111", border: `1px solid ${t.border}`, color: "#e8e6e1", padding: "12px 14px", borderRadius: 6, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, outline: "none", minHeight: 80, resize: "none", marginBottom: 16 }} />
        <label style={{ fontSize: 10, color: "#555", letterSpacing: 1, display: "block", textAlign: "left", marginBottom: 6 }}>PROFILE SONG (because we miss MySpace)</label>
        <input value={song} onChange={(e) => setSong(e.target.value)} placeholder="🎵 Artist — Song Title"
          style={{ width: "100%", background: "#111", border: `1px solid ${t.border}`, color: "#e8e6e1", padding: "12px 14px", borderRadius: 6, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, outline: "none" }} />
      </div>
    </div>,

    // Step 2: Theme
    <div key="theme" style={{ textAlign: "center" }}>
      <h2 style={{ fontSize: 22, fontFamily: "'Playfair Display', serif", marginBottom: 8, animation: "fadeUp 0.5s ease" }}>Pick your vibe</h2>
      <p style={{ color: "#666", fontSize: 12, marginBottom: 32, animation: "fadeUp 0.6s ease" }}>Choose a theme. You can change it anytime in the sidebar.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10, maxWidth: 460, margin: "0 auto", animation: "fadeUp 0.7s ease" }}>
        {(Object.entries(THEMES) as [ThemeKey, typeof t][]).map(([key, theme]) => (
          <button key={key} onClick={() => setSelectedTheme(key)}
            style={{ background: theme.bg, border: selectedTheme === key ? `3px solid ${theme.accent}` : `2px solid ${theme.border}`, borderRadius: 10, padding: 16, cursor: "pointer", textAlign: "left", transition: "transform 0.15s", transform: selectedTheme === key ? "scale(1.03)" : "scale(1)" }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: theme.accent, fontFamily: "'Space Mono', monospace", marginBottom: 4 }}>{theme.name}</div>
            <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
              {[theme.bg, theme.card, theme.border, theme.accent, theme.text, theme.muted].map((c, i) => (
                <div key={i} style={{ width: 14, height: 14, borderRadius: "50%", background: c, border: "1px solid #333" }} />
              ))}
            </div>
            <div style={{ fontSize: 10, color: theme.muted }}>
              {key === "terminal" && "Dark hacker vibes"}
              {key === "ocean" && "Cool & deep"}
              {key === "sunset" && "Warm & fiery"}
              {key === "vapor" && "Retro neon"}
              {key === "forest" && "Calm & natural"}
              {key === "myspace" && "Peak nostalgia"}
            </div>
          </button>
        ))}
      </div>
    </div>,

    // Step 3: Interests
    <div key="interests" style={{ textAlign: "center" }}>
      <h2 style={{ fontSize: 22, fontFamily: "'Playfair Display', serif", marginBottom: 8, animation: "fadeUp 0.5s ease" }}>What are you into?</h2>
      <p style={{ color: "#666", fontSize: 12, marginBottom: 32, animation: "fadeUp 0.6s ease" }}>Pick a few. This helps us suggest people to follow.</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", maxWidth: 500, margin: "0 auto", animation: "fadeUp 0.7s ease" }}>
        {INTEREST_OPTIONS.map((interest) => {
          const selected = selectedInterests.includes(interest);
          return (
            <button key={interest} onClick={() => toggleInterest(interest)}
              style={{ background: selected ? `${t.accent}20` : "#111", color: selected ? t.accent : "#666", border: `1px solid ${selected ? t.accent + "44" : "#2a2a2a"}`, padding: "6px 14px", borderRadius: 20, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, transition: "all 0.15s" }}>
              {interest}
            </button>
          );
        })}
      </div>
      <div style={{ fontSize: 11, color: "#333", marginTop: 16 }}>
        {selectedInterests.length} selected
      </div>
    </div>,
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "'IBM Plex Mono', monospace", color: "#e8e6e1" }}>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Space+Mono:wght@400;700&family=Playfair+Display:ital,wght@0,700;1,700&display=swap" rel="stylesheet" />

      {/* Progress */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: 3, background: "#1a1a1a", zIndex: 100 }}>
        <div style={{ height: "100%", background: t.accent, width: `${((step + 1) / steps.length) * 100}%`, transition: "width 0.4s ease", borderRadius: "0 2px 2px 0" }} />
      </div>

      {/* Step counter */}
      <div style={{ position: "fixed", top: 16, right: 20, fontSize: 10, color: "#333", letterSpacing: 1 }}>
        {step + 1} / {steps.length}
      </div>

      {/* Skip */}
      <button onClick={handleFinish}
        style={{ position: "fixed", top: 14, left: 20, background: "transparent", border: "none", color: "#333", cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>
        skip →
      </button>

      {/* Content */}
      <div style={{ maxWidth: 600, width: "100%" }}>
        {steps[step]}
      </div>

      {/* Navigation */}
      <div style={{ display: "flex", gap: 12, marginTop: 40 }}>
        {step > 0 && (
          <button onClick={() => setStep(step - 1)}
            style={{ background: "transparent", color: "#555", border: `1px solid #2a2a2a`, padding: "10px 24px", borderRadius: 6, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>
            ← BACK
          </button>
        )}
        {step < steps.length - 1 ? (
          <button onClick={() => setStep(step + 1)}
            style={{ background: t.accent, color: "#0a0a0a", border: "none", padding: "10px 32px", borderRadius: 6, cursor: "pointer", fontFamily: "'Space Mono', monospace", fontSize: 13, fontWeight: 700, letterSpacing: 0.5 }}>
            NEXT →
          </button>
        ) : (
          <button onClick={handleFinish} disabled={saving}
            style={{ background: t.accent, color: "#0a0a0a", border: "none", padding: "10px 32px", borderRadius: 6, cursor: saving ? "wait" : "pointer", fontFamily: "'Space Mono', monospace", fontSize: 13, fontWeight: 700, letterSpacing: 0.5 }}>
            {saving ? "SAVING..." : "🗣️ START YAWPING"}
          </button>
        )}
      </div>

      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        ::placeholder { color: #444; }
        ::selection { background: ${t.accent}; color: #0a0a0a; }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}
