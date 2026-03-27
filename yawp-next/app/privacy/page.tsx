export default function PrivacyPolicy() {
  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#e8e6e1", fontFamily: "'IBM Plex Mono', monospace", padding: "60px 20px" }}>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600;700&family=Space+Mono:wght@700&family=Playfair+Display:wght@700&display=swap" rel="stylesheet" />
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <a href="/" style={{ fontSize: 18, fontFamily: "'Space Mono', monospace", fontWeight: 700, color: "#a3e635", textDecoration: "none" }}>🗣️ YAWP</a>
        <h1 style={{ fontSize: 28, fontFamily: "'Playfair Display', serif", marginTop: 32, marginBottom: 8 }}>Privacy Policy</h1>
        <p style={{ fontSize: 11, color: "#555", marginBottom: 40 }}>Last updated: March 2026</p>

        <div style={{ fontSize: 13, color: "#aaa", lineHeight: 1.9 }}>
          <Section title="The Short Version">
            We collect the minimum data needed to run Yawp. We don't sell it. We don't show you ads. We don't track you across the web. Your data is yours.
          </Section>

          <Section title="What We Collect">
            <strong style={{ color: "#e8e6e1" }}>Account data:</strong> Email address, password (hashed, we never see it), handle, display name, and profile information you choose to share (bio, interests, profile song, avatar).
            <br /><br />
            <strong style={{ color: "#e8e6e1" }}>Content:</strong> Yawps you post, direct messages you send, likes, echoes, and follows. Your DMs are stored encrypted at rest in our database.
            <br /><br />
            <strong style={{ color: "#e8e6e1" }}>Usage data:</strong> Basic analytics (page views, feature usage) to improve the product. We do not use third-party tracking scripts. No Google Analytics. No Facebook Pixel. No fingerprinting.
            <br /><br />
            <strong style={{ color: "#e8e6e1" }}>We never collect:</strong> Your location, contacts, browsing history, device identifiers, or any data from other apps.
          </Section>

          <Section title="How We Use Your Data">
            — To provide the Yawp service (displaying your yawps, delivering DMs, showing your profile)<br />
            — To calculate reputation scores (based on community interactions)<br />
            — To enforce community guidelines and moderation<br />
            — To send you notifications you've opted into<br />
            — To improve the product based on aggregate, anonymized usage patterns
          </Section>

          <Section title="What We Never Do">
            — Sell your data to anyone, ever<br />
            — Show you targeted advertising<br />
            — Share your data with data brokers<br />
            — Use your DMs for any purpose other than delivering them<br />
            — Train AI models on your content<br />
            — Track you across other websites
          </Section>

          <Section title="Data Storage & Security">
            Your data is stored on Supabase (hosted on AWS) with encryption at rest and in transit. Passwords are hashed using bcrypt. We use Row Level Security on every database table to ensure users can only access their own data.
          </Section>

          <Section title="Your Rights (GDPR & CCPA)">
            You have the right to:<br />
            — <strong style={{ color: "#e8e6e1" }}>Access</strong> all data we hold about you<br />
            — <strong style={{ color: "#e8e6e1" }}>Export</strong> your data in a machine-readable format<br />
            — <strong style={{ color: "#e8e6e1" }}>Delete</strong> your account and all associated data<br />
            — <strong style={{ color: "#e8e6e1" }}>Correct</strong> any inaccurate information<br />
            — <strong style={{ color: "#e8e6e1" }}>Object</strong> to any processing you disagree with<br /><br />
            To exercise any of these rights, email <span style={{ color: "#a3e635" }}>privacy@yawp.social</span>. We'll respond within 30 days.
          </Section>

          <Section title="Data Retention">
            We keep your data as long as your account is active. When you delete your account, we delete all your data within 30 days. Yawps, DMs, likes, follows — everything goes.
          </Section>

          <Section title="Cookies">
            We use a single essential cookie to keep you logged in. That's it. No tracking cookies. No third-party cookies. No cookie banner needed because we're not doing anything shady.
          </Section>

          <Section title="Children">
            Yawp is not intended for users under 13. If we learn a child under 13 has created an account, we will delete it immediately.
          </Section>

          <Section title="Changes">
            If we change this policy, we'll notify you via email and post a notice on the platform at least 30 days before changes take effect.
          </Section>

          <Section title="Contact">
            Questions? Email <span style={{ color: "#a3e635" }}>privacy@yawp.social</span>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <h2 style={{ fontSize: 16, fontWeight: 700, color: "#e8e6e1", marginBottom: 8, fontFamily: "'Space Mono', monospace" }}>{title}</h2>
      <div>{children}</div>
    </div>
  );
}
