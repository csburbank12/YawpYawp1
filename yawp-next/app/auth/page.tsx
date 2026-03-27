"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Mode = "login" | "signup" | "forgot";

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [handle, setHandle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async () => {
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/api/auth/callback`,
        });
        if (resetError) throw resetError;
        setSuccess("Check your email for a password reset link.");
        setLoading(false);
        return;
      }

      if (mode === "signup") {
        if (!handle.trim()) { setError("Handle is required."); setLoading(false); return; }
        const cleanHandle = handle.startsWith("@") ? handle : `@${handle}`;
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { handle: cleanHandle, display_name: handle.replace("@", "") },
          },
        });
        if (signUpError) throw signUpError;
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
      }
      router.push("/feed");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (newMode: Mode) => {
    setMode(newMode);
    setError(null);
    setSuccess(null);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0d0d0d", padding: 20 }}>
      <div style={{ maxWidth: 400, width: "100%" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 48, fontFamily: "'Space Mono', monospace", fontWeight: 700, color: "#a3e635", letterSpacing: -2 }}>🗣️ YAWP</div>
          <div style={{ fontSize: 13, color: "#555", marginTop: 8, fontStyle: "italic", lineHeight: 1.5 }}>
            "I sound my barbaric yawp over the roofs of the world."
          </div>
          <div style={{ fontSize: 11, color: "#333", marginTop: 4 }}>— Walt Whitman</div>
        </div>

        {/* Form */}
        <div style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: 8, padding: 24 }}>
          {mode !== "forgot" ? (
            <>
              {/* Login / Signup toggle */}
              <div style={{ display: "flex", gap: 0, marginBottom: 20 }}>
                {(["login", "signup"] as const).map((m) => (
                  <button key={m} onClick={() => switchMode(m)}
                    style={{ flex: 1, padding: "8px 0", background: mode === m ? "#a3e635" : "transparent", color: mode === m ? "#0d0d0d" : "#555", border: "1px solid #2a2a2a", borderRadius: m === "login" ? "4px 0 0 4px" : "0 4px 4px 0", cursor: "pointer", fontSize: 12, fontWeight: 600, letterSpacing: 1, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {m === "login" ? "LOG IN" : "SIGN UP"}
                  </button>
                ))}
              </div>

              {mode === "signup" && (
                <input value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="@yourhandle"
                  style={{ width: "100%", background: "#0d0d0d", border: "1px solid #2a2a2a", color: "#e8e6e1", padding: "10px 12px", borderRadius: 4, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, marginBottom: 10 }} />
              )}

              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email"
                style={{ width: "100%", background: "#0d0d0d", border: "1px solid #2a2a2a", color: "#e8e6e1", padding: "10px 12px", borderRadius: 4, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, marginBottom: 10 }} />

              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password"
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                style={{ width: "100%", background: "#0d0d0d", border: "1px solid #2a2a2a", color: "#e8e6e1", padding: "10px 12px", borderRadius: 4, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, marginBottom: 16 }} />

              {mode === "login" && (
                <div style={{ textAlign: "right", marginTop: -10, marginBottom: 12 }}>
                  <button onClick={() => switchMode("forgot")}
                    style={{ background: "transparent", border: "none", color: "#555", fontSize: 11, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", textDecoration: "underline" }}>
                    Forgot password?
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Forgot password */}
              <div style={{ fontSize: 14, fontWeight: 600, color: "#e8e6e1", marginBottom: 6 }}>Reset your password</div>
              <div style={{ fontSize: 12, color: "#555", marginBottom: 16, lineHeight: 1.5 }}>
                Enter your email and we'll send you a link to reset your password.
              </div>

              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email"
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                style={{ width: "100%", background: "#0d0d0d", border: "1px solid #2a2a2a", color: "#e8e6e1", padding: "10px 12px", borderRadius: 4, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, marginBottom: 16 }} />
            </>
          )}

          {error && (
            <div style={{ color: "#ef4444", fontSize: 12, marginBottom: 12, padding: "6px 10px", background: "rgba(239,68,68,0.1)", borderRadius: 4, border: "1px solid rgba(239,68,68,0.2)" }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{ color: "#4ade80", fontSize: 12, marginBottom: 12, padding: "6px 10px", background: "rgba(74,222,128,0.1)", borderRadius: 4, border: "1px solid rgba(74,222,128,0.2)" }}>
              {success}
            </div>
          )}

          <button onClick={handleSubmit} disabled={loading}
            style={{ width: "100%", background: loading ? "#2a2a2a" : "#a3e635", color: loading ? "#555" : "#0d0d0d", border: "none", padding: "10px 0", borderRadius: 4, fontFamily: "'Space Mono', monospace", fontSize: 14, fontWeight: 700, letterSpacing: 1, cursor: loading ? "wait" : "pointer" }}>
            {loading ? "..." : mode === "login" ? "🗣️ ENTER THE YAWP" : mode === "signup" ? "🗣️ JOIN THE YAWP" : "📧 SEND RESET LINK"}
          </button>

          {mode === "forgot" && (
            <button onClick={() => switchMode("login")}
              style={{ width: "100%", background: "transparent", color: "#555", border: "1px solid #2a2a2a", padding: "8px 0", borderRadius: 4, fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, cursor: "pointer", marginTop: 8 }}>
              ← Back to login
            </button>
          )}
        </div>

        <div style={{ textAlign: "center", marginTop: 20, fontSize: 11, color: "#333", lineHeight: 1.6 }}>
          text-first · chronological · no algorithms<br />be kind or be gone
        </div>
      </div>

      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />
    </div>
  );
}
