"use client";

import { useState } from "react";

export default function YawpLanding() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);

  const handleSubmit = () => {
    if (!email.trim() || !email.includes("@")) return;
    setSubmitted(true);
  };

  const features = [
    { icon: "🗣️", title: "280 characters. No algorithm.", desc: "Your feed is chronological. Always. What you see is what people said, in the order they said it. No engagement farming. No rage bait optimization." },
    { icon: "🔨", title: "Assholes get banned.", desc: "Community-driven moderation with reputation scores, democratic ban voting, and zero tolerance. Your rep is public. Act accordingly." },
    { icon: "🎨", title: "Make it yours.", desc: "Profile themes, custom avatars, profile songs — the best parts of MySpace, rebuilt for people who miss when the internet had personality." },
    { icon: "✉️", title: "DMs that stay private.", desc: "No ads scanning your messages. No algorithmic suggestions based on your conversations. Just you and the person you're talking to." },
    { icon: "🔍", title: "Discover real people.", desc: "Search by hashtag, find trending topics, get suggestions for who to follow based on reputation — not engagement metrics." },
  ];

  const values = [
    { num: "01", title: "Chronological, always", text: "No algorithm decides what you see." },
    { num: "02", title: "Text-first", text: "Words matter. Say something real." },
    { num: "03", title: "Reputation is earned", text: "Be a good human or lose your voice." },
    { num: "04", title: "Community moderates itself", text: "Democracy over dictatorship." },
    { num: "05", title: "No ads. No tracking.", text: "You're a person, not a product." },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#e8e6e1", fontFamily: "'IBM Plex Mono', monospace", overflowX: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Space+Mono:wght@400;700&family=Playfair+Display:ital,wght@0,700;1,700&display=swap" rel="stylesheet" />

      {/* ─── HERO ─── */}
      <section style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", padding: "40px 20px", position: "relative" }}>
        {/* Grain overlay */}
        <div style={{ position: "absolute", inset: 0, opacity: 0.03, background: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")", pointerEvents: "none" }} />

        {/* Nav */}
        <nav style={{ position: "absolute", top: 0, left: 0, right: 0, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 40px" }}>
          <div style={{ fontSize: 20, fontFamily: "'Space Mono', monospace", fontWeight: 700, color: "#a3e635", letterSpacing: -1 }}>🗣️ YAWP</div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span style={{ fontSize: 10, color: "#444", border: "1px solid #222", padding: "4px 10px", borderRadius: 20, letterSpacing: 1 }}>BETA</span>
            <a href="/auth" style={{ fontSize: 11, color: "#a3e635", border: "1px solid #a3e63544", padding: "6px 16px", borderRadius: 4, textDecoration: "none", letterSpacing: 0.5, transition: "all 0.2s" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "#a3e635"; e.currentTarget.style.color = "#0a0a0a"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#a3e635"; }}>
              ENTER →
            </a>
          </div>
        </nav>

        <div style={{ maxWidth: 700, animation: "fadeUp 0.8s ease" }}>
          <div style={{ fontSize: 11, color: "#a3e635", letterSpacing: 3, marginBottom: 24, textTransform: "uppercase" }}>
            A social network for humans
          </div>
          <h1 style={{ fontSize: "clamp(42px, 8vw, 80px)", fontFamily: "'Playfair Display', serif", fontWeight: 700, lineHeight: 1.05, margin: "0 0 24px", color: "#e8e6e1" }}>
            I sound my<br />
            <span style={{ color: "#a3e635", fontStyle: "italic" }}>barbaric yawp</span><br />
            over the roofs<br />
            of the world.
          </h1>
          <div style={{ fontSize: 13, color: "#666", maxWidth: 420, margin: "0 auto 40px", lineHeight: 1.7 }}>
            Text-first. Chronological. No algorithm.<br />
            Be kind or be gone.
          </div>

          {/* CTA */}
          {!submitted ? (
            <div style={{ display: "flex", gap: 8, maxWidth: 400, margin: "0 auto", animation: "fadeUp 1s ease 0.2s both" }}>
              <input value={email} onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                placeholder="your@email.com"
                style={{ flex: 1, background: "#111", border: "1px solid #2a2a2a", color: "#e8e6e1", padding: "12px 16px", borderRadius: 6, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, outline: "none" }} />
              <button onClick={handleSubmit}
                style={{ background: "#a3e635", color: "#0a0a0a", border: "none", padding: "12px 24px", borderRadius: 6, fontFamily: "'Space Mono', monospace", fontSize: 13, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", transition: "transform 0.15s" }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.03)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}>
                JOIN BETA
              </button>
            </div>
          ) : (
            <div style={{ animation: "fadeUp 0.4s ease", padding: "14px 24px", background: "rgba(163,230,53,0.08)", border: "1px solid rgba(163,230,53,0.2)", borderRadius: 8, display: "inline-block" }}>
              <span style={{ color: "#a3e635", fontWeight: 600 }}>🎉 You're on the list.</span>
              <span style={{ color: "#666", marginLeft: 8 }}>We'll email you when it's your turn.</span>
            </div>
          )}

          <div style={{ fontSize: 10, color: "#333", marginTop: 16 }}>
            No spam. Unsubscribe anytime. We respect your inbox like we respect your feed.
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{ position: "absolute", bottom: 30, animation: "bounce 2s infinite" }}>
          <div style={{ fontSize: 11, color: "#333", letterSpacing: 2 }}>↓</div>
        </div>
      </section>

      {/* ─── ANTI-PITCH ─── */}
      <section style={{ padding: "100px 20px", borderTop: "1px solid #1a1a1a" }}>
        <div style={{ maxWidth: 700, margin: "0 auto", textAlign: "center" }}>
          <div style={{ fontSize: 11, color: "#a3e635", letterSpacing: 3, marginBottom: 16 }}>THE PROBLEM</div>
          <h2 style={{ fontSize: "clamp(24px, 4vw, 40px)", fontFamily: "'Playfair Display', serif", fontWeight: 700, lineHeight: 1.2, margin: "0 0 24px" }}>
            Social media became<br /><span style={{ color: "#ef4444", fontStyle: "italic" }}>antisocial</span>.
          </h2>
          <div style={{ fontSize: 14, color: "#666", lineHeight: 1.8, maxWidth: 500, margin: "0 auto" }}>
            Algorithms optimize for rage. Ads decide what you see. Trolls run free while good people leave. The platforms that were supposed to connect us turned us into products.
          </div>
          <div style={{ marginTop: 40, display: "flex", justifyContent: "center", gap: 40, flexWrap: "wrap" }}>
            {[["2.5B", "daily hours wasted on algorithmic feeds"], ["73%", "of users report increased anxiety"], ["0", "platforms that prioritize community"]].map(([num, label]) => (
              <div key={num} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 36, fontFamily: "'Space Mono', monospace", fontWeight: 700, color: "#a3e635" }}>{num}</div>
                <div style={{ fontSize: 10, color: "#555", marginTop: 4, maxWidth: 140, lineHeight: 1.4 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section style={{ padding: "100px 20px", borderTop: "1px solid #1a1a1a" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <div style={{ fontSize: 11, color: "#a3e635", letterSpacing: 3, marginBottom: 16, textAlign: "center" }}>WHAT YAWP IS</div>
          <h2 style={{ fontSize: "clamp(24px, 4vw, 36px)", fontFamily: "'Playfair Display', serif", fontWeight: 700, textAlign: "center", marginBottom: 48 }}>
            Built different. On purpose.
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {features.map((f, i) => (
              <div key={i} onClick={() => setActiveFeature(i)}
                style={{ padding: "20px 24px", borderRadius: 8, cursor: "pointer", background: activeFeature === i ? "#111" : "transparent", border: `1px solid ${activeFeature === i ? "#2a2a2a" : "transparent"}`, transition: "all 0.3s" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 24 }}>{f.icon}</span>
                  <span style={{ fontSize: 15, fontWeight: 600, color: activeFeature === i ? "#a3e635" : "#888" }}>{f.title}</span>
                </div>
                <div style={{ maxHeight: activeFeature === i ? 100 : 0, overflow: "hidden", transition: "max-height 0.4s ease, opacity 0.3s ease", opacity: activeFeature === i ? 1 : 0 }}>
                  <div style={{ fontSize: 13, color: "#666", lineHeight: 1.7, marginTop: 12, paddingLeft: 36 }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── VALUES ─── */}
      <section style={{ padding: "100px 20px", borderTop: "1px solid #1a1a1a", background: "#070707" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div style={{ fontSize: 11, color: "#a3e635", letterSpacing: 3, marginBottom: 16, textAlign: "center" }}>OUR CODE</div>
          <h2 style={{ fontSize: "clamp(24px, 4vw, 36px)", fontFamily: "'Playfair Display', serif", fontWeight: 700, textAlign: "center", marginBottom: 48 }}>
            Five non-negotiables.
          </h2>
          {values.map((v, i) => (
            <div key={i} style={{ display: "flex", gap: 20, marginBottom: 32, alignItems: "flex-start" }}>
              <div style={{ fontSize: 28, fontFamily: "'Space Mono', monospace", fontWeight: 700, color: "#1a1a1a", WebkitTextStroke: "1px #a3e635", flexShrink: 0, width: 50, textAlign: "right" }}>{v.num}</div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, color: "#e8e6e1", marginBottom: 4 }}>{v.title}</div>
                <div style={{ fontSize: 13, color: "#555", lineHeight: 1.5 }}>{v.text}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── PRICING / MONETIZATION ─── */}
      <section style={{ padding: "100px 20px", borderTop: "1px solid #1a1a1a" }}>
        <div style={{ maxWidth: 800, margin: "0 auto", textAlign: "center" }}>
          <div style={{ fontSize: 11, color: "#a3e635", letterSpacing: 3, marginBottom: 16 }}>PRICING</div>
          <h2 style={{ fontSize: "clamp(24px, 4vw, 36px)", fontFamily: "'Playfair Display', serif", fontWeight: 700, marginBottom: 12 }}>
            You're a person, not a product.
          </h2>
          <div style={{ fontSize: 13, color: "#666", marginBottom: 48, lineHeight: 1.6 }}>
            No ads. No data selling. Yawp is funded by the people who use it.
          </div>

          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            {/* Free */}
            <div style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: 12, padding: "32px 28px", width: 240, textAlign: "left" }}>
              <div style={{ fontSize: 11, color: "#666", letterSpacing: 1, marginBottom: 8 }}>FREE</div>
              <div style={{ fontSize: 28, fontFamily: "'Space Mono', monospace", fontWeight: 700, color: "#e8e6e1", marginBottom: 4 }}>$0</div>
              <div style={{ fontSize: 11, color: "#444", marginBottom: 20 }}>forever</div>
              <div style={{ fontSize: 12, color: "#888", lineHeight: 1.8 }}>
                ✓ Unlimited yawps<br />
                ✓ Chronological feed<br />
                ✓ DMs<br />
                ✓ Community moderation<br />
                ✓ Profile customization<br />
                ✓ Search & discovery
              </div>
            </div>

            {/* Yawp+ */}
            <div style={{ background: "#111", border: "2px solid #a3e635", borderRadius: 12, padding: "32px 28px", width: 240, textAlign: "left", position: "relative" }}>
              <div style={{ position: "absolute", top: -10, right: 16, background: "#a3e635", color: "#0a0a0a", fontSize: 9, fontWeight: 700, padding: "3px 10px", borderRadius: 10, letterSpacing: 0.5 }}>POPULAR</div>
              <div style={{ fontSize: 11, color: "#a3e635", letterSpacing: 1, marginBottom: 8 }}>YAWP+</div>
              <div style={{ fontSize: 28, fontFamily: "'Space Mono', monospace", fontWeight: 700, color: "#e8e6e1", marginBottom: 4 }}>$5<span style={{ fontSize: 14, color: "#666" }}>/mo</span></div>
              <div style={{ fontSize: 11, color: "#444", marginBottom: 20 }}>support the platform</div>
              <div style={{ fontSize: 12, color: "#888", lineHeight: 1.8 }}>
                ✓ Everything in Free<br />
                ✓ Custom profile themes<br />
                ✓ Extended yawps (560 chars)<br />
                ✓ Profile badge ⭐<br />
                ✓ Priority in search<br />
                ✓ Early access to features
              </div>
            </div>

            {/* Community */}
            <div style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: 12, padding: "32px 28px", width: 240, textAlign: "left" }}>
              <div style={{ fontSize: 11, color: "#facc15", letterSpacing: 1, marginBottom: 8 }}>COMMUNITY</div>
              <div style={{ fontSize: 28, fontFamily: "'Space Mono', monospace", fontWeight: 700, color: "#e8e6e1", marginBottom: 4 }}>$15<span style={{ fontSize: 14, color: "#666" }}>/mo</span></div>
              <div style={{ fontSize: 11, color: "#444", marginBottom: 20 }}>for groups & orgs</div>
              <div style={{ fontSize: 12, color: "#888", lineHeight: 1.8 }}>
                ✓ Everything in Yawp+<br />
                ✓ Private community spaces<br />
                ✓ Mod tools for your group<br />
                ✓ Custom community rules<br />
                ✓ Analytics dashboard<br />
                ✓ Invite-only spaces
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FINAL CTA ─── */}
      <section style={{ padding: "100px 20px", borderTop: "1px solid #1a1a1a", textAlign: "center" }}>
        <div style={{ maxWidth: 500, margin: "0 auto" }}>
          <div style={{ fontSize: 48, marginBottom: 20 }}>🗣️</div>
          <h2 style={{ fontSize: "clamp(24px, 4vw, 36px)", fontFamily: "'Playfair Display', serif", fontWeight: 700, marginBottom: 16 }}>
            Ready to yawp?
          </h2>
          <div style={{ fontSize: 13, color: "#666", lineHeight: 1.6, marginBottom: 32 }}>
            We're in closed beta. Join the waitlist and we'll let you in as soon as there's room.
          </div>
          {!submitted ? (
            <div style={{ display: "flex", gap: 8, maxWidth: 400, margin: "0 auto" }}>
              <input value={email} onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                placeholder="your@email.com"
                style={{ flex: 1, background: "#111", border: "1px solid #2a2a2a", color: "#e8e6e1", padding: "12px 16px", borderRadius: 6, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, outline: "none" }} />
              <button onClick={handleSubmit}
                style={{ background: "#a3e635", color: "#0a0a0a", border: "none", padding: "12px 24px", borderRadius: 6, fontFamily: "'Space Mono', monospace", fontSize: 13, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>
                JOIN BETA
              </button>
            </div>
          ) : (
            <div style={{ color: "#a3e635", fontWeight: 600, fontSize: 14 }}>🎉 You're on the list!</div>
          )}
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer style={{ borderTop: "1px solid #1a1a1a", padding: "40px 20px", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 24, marginBottom: 20, flexWrap: "wrap" }}>
          {[["Privacy Policy", "/privacy"], ["Terms of Service", "/terms"], ["Community Guidelines", "/guidelines"]].map(([label, href]) => (
            <a key={label} href={href} style={{ fontSize: 11, color: "#444", textDecoration: "none", letterSpacing: 0.5 }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#a3e635")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#444")}>
              {label}
            </a>
          ))}
        </div>
        <div style={{ fontSize: 10, color: "#222" }}>
          © 2026 Yawp. Built for humans, by humans.
        </div>
      </footer>

      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(6px); } }
        ::placeholder { color: #444; }
        ::selection { background: #a3e635; color: #0a0a0a; }
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        @media (max-width: 600px) {
          nav { padding: 16px 20px !important; }
        }
      `}</style>
    </div>
  );
}
