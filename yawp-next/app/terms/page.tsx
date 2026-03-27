export default function TermsOfService() {
  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#e8e6e1", fontFamily: "'IBM Plex Mono', monospace", padding: "60px 20px" }}>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600;700&family=Space+Mono:wght@700&family=Playfair+Display:wght@700&display=swap" rel="stylesheet" />
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <a href="/" style={{ fontSize: 18, fontFamily: "'Space Mono', monospace", fontWeight: 700, color: "#a3e635", textDecoration: "none" }}>🗣️ YAWP</a>
        <h1 style={{ fontSize: 28, fontFamily: "'Playfair Display', serif", marginTop: 32, marginBottom: 8 }}>Terms of Service</h1>
        <p style={{ fontSize: 11, color: "#555", marginBottom: 40 }}>Last updated: March 2026</p>

        <div style={{ fontSize: 13, color: "#aaa", lineHeight: 1.9 }}>
          <Section title="The Plain English Version">
            Yawp is a social platform. You own your content. Don't be an asshole. If you are, we'll ban you. These terms exist to protect the community.
          </Section>

          <Section title="Your Account">
            You must be at least 13 years old to use Yawp. You're responsible for your account and everything posted from it. Keep your password secure. One person per account — no bots, no shared accounts.
          </Section>

          <Section title="Your Content">
            You own everything you post on Yawp. By posting, you give us a license to display it on the platform (obviously — that's how it works). You can delete your content at any time, and it will be removed from the platform within 24 hours.
            <br /><br />
            We will never use your content for advertising, sell it to third parties, or use it to train AI models.
          </Section>

          <Section title="Community Guidelines">
            By using Yawp, you agree to:<br /><br />
            <strong style={{ color: "#a3e635" }}>Do:</strong><br />
            — Be a real human being<br />
            — Treat others with basic decency<br />
            — Report content that violates these terms<br />
            — Participate in community moderation honestly<br /><br />
            <strong style={{ color: "#ef4444" }}>Don't:</strong><br />
            — Harass, bully, threaten, or intimidate anyone<br />
            — Post hate speech, slurs, or content promoting violence<br />
            — Spam, use bots, or artificially manipulate engagement<br />
            — Impersonate other people or organizations<br />
            — Post illegal content (CSAM, piracy, fraud, etc.)<br />
            — Doxx or share others' private information<br />
            — Abuse the moderation system (false flagging, vote manipulation)<br />
            — Evade bans by creating new accounts
          </Section>

          <Section title="Moderation & Bans">
            Yawp uses a community-driven moderation system. Your reputation score reflects how the community perceives your behavior. Here's how enforcement works:<br /><br />
            — <strong style={{ color: "#e8e6e1" }}>Reputation below 20:</strong> Your yawps are auto-muted (visible but dimmed)<br />
            — <strong style={{ color: "#e8e6e1" }}>3+ flags on a post:</strong> Post goes to review<br />
            — <strong style={{ color: "#e8e6e1" }}>5 community ban votes:</strong> Automatic permanent ban<br />
            — <strong style={{ color: "#e8e6e1" }}>Moderator ban:</strong> Immediate removal for severe violations<br /><br />
            Bans are permanent. If you believe a ban was unjust, email <span style={{ color: "#a3e635" }}>appeals@yawp.social</span>.
          </Section>

          <Section title="Intellectual Property">
            The Yawp name, logo, and platform code are our property. Your content is your property. We respect that both ways.
          </Section>

          <Section title="Limitation of Liability">
            Yawp is provided "as is." We do our best to keep the platform running and your data safe, but we can't guarantee 100% uptime or zero bugs. We're not liable for content posted by other users, temporary service interruptions, or any indirect damages from using the platform.
          </Section>

          <Section title="Termination">
            You can delete your account at any time. We can terminate your account if you violate these terms. Upon termination, your data is deleted within 30 days per our Privacy Policy.
          </Section>

          <Section title="Changes">
            We may update these terms. We'll notify you at least 30 days before significant changes take effect. Continued use after changes means you accept the new terms.
          </Section>

          <Section title="Governing Law">
            These terms are governed by the laws of the United States. Any disputes will be resolved through binding arbitration, not class-action lawsuits, because we're a small team and we'd rather talk it out.
          </Section>

          <Section title="Contact">
            Questions about these terms? Email <span style={{ color: "#a3e635" }}>legal@yawp.social</span>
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
