export default function Guidelines() {
  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#e8e6e1", fontFamily: "'IBM Plex Mono', monospace", padding: "60px 20px" }}>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600;700&family=Space+Mono:wght@700&family=Playfair+Display:ital,wght@0,700;1,700&display=swap" rel="stylesheet" />
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <a href="/" style={{ fontSize: 18, fontFamily: "'Space Mono', monospace", fontWeight: 700, color: "#a3e635", textDecoration: "none" }}>🗣️ YAWP</a>
        <h1 style={{ fontSize: 28, fontFamily: "'Playfair Display', serif", marginTop: 32, marginBottom: 8 }}>Community Guidelines</h1>
        <p style={{ fontSize: 13, color: "#666", marginBottom: 40, lineHeight: 1.6 }}>
          Yawp exists because we believe social media can be better. These guidelines exist to keep it that way.
        </p>

        <div style={{ fontSize: 13, color: "#aaa", lineHeight: 1.9 }}>
          <div style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: 8, padding: 24, marginBottom: 40 }}>
            <div style={{ fontSize: 18, fontFamily: "'Playfair Display', serif", fontStyle: "italic", color: "#a3e635", marginBottom: 8 }}>The One Rule</div>
            <div style={{ fontSize: 15, color: "#e8e6e1", fontWeight: 600 }}>Don't be an asshole.</div>
            <div style={{ fontSize: 12, color: "#666", marginTop: 8 }}>Everything below is just that rule applied to specific situations.</div>
          </div>

          <Section title="✓ What Yawp Is For" color="#a3e635">
            <Item>Sharing your thoughts, ideas, and creativity</Item>
            <Item>Having real conversations with real people</Item>
            <Item>Discovering interesting humans and their perspectives</Item>
            <Item>Building genuine community around shared interests</Item>
            <Item>Disagreeing respectfully — debate is welcome, cruelty is not</Item>
          </Section>

          <Section title="✗ What Gets You Banned" color="#ef4444">
            <Item>Harassment, bullying, threats, or intimidation of any kind</Item>
            <Item>Hate speech targeting race, gender, sexuality, religion, disability, or national origin</Item>
            <Item>Doxxing or sharing someone's private information without consent</Item>
            <Item>Spam, bots, or any form of automated manipulation</Item>
            <Item>Content that sexualizes minors in any way</Item>
            <Item>Impersonating real people or organizations</Item>
            <Item>Coordinated abuse (brigading, mass-flagging, ban vote manipulation)</Item>
            <Item>Evading a ban by creating new accounts</Item>
          </Section>

          <Section title="How Reputation Works" color="#facc15">
            Every user starts with a reputation of 50. Your rep goes up when people like, echo, and follow you. It goes down when your content gets flagged.
            <br /><br />
            <strong style={{ color: "#e8e6e1" }}>80–100:</strong> You're a trusted community member. Green badge.<br />
            <strong style={{ color: "#e8e6e1" }}>50–79:</strong> You're in good standing. Yellow badge.<br />
            <strong style={{ color: "#e8e6e1" }}>20–49:</strong> You're on thin ice. Community is watching.<br />
            <strong style={{ color: "#e8e6e1" }}>Below 20:</strong> Your yawps are auto-muted. Time to reflect.
          </Section>

          <Section title="How Moderation Works" color="#38bdf8">
            <strong style={{ color: "#e8e6e1" }}>Flagging:</strong> Anyone can flag a yawp. It takes 3 flags for a post to enter review.
            <br /><br />
            <strong style={{ color: "#e8e6e1" }}>Ban Voting:</strong> When a post is in review, the community can vote to ban the author. 5 votes triggers an automatic permanent ban. This is democracy in action — use your vote wisely.
            <br /><br />
            <strong style={{ color: "#e8e6e1" }}>Moderator Action:</strong> Moderators (trusted community members promoted by admins) can remove posts and issue immediate bans for severe violations without waiting for a vote.
            <br /><br />
            <strong style={{ color: "#e8e6e1" }}>Blocking:</strong> You can always block individual users. This is personal and private — they won't know, and you won't see their content.
          </Section>

          <Section title="Disagreement vs. Abuse" color="#e879f9">
            We encourage vigorous debate. You can disagree with someone's ideas passionately. What you cannot do is attack the person. The line between disagreement and abuse is this:
            <br /><br />
            <span style={{ color: "#a3e635" }}>✓ "I think that policy is wrong because..."</span><br />
            <span style={{ color: "#ef4444" }}>✗ "You're an idiot for believing..."</span>
            <br /><br />
            Attack ideas, not people.
          </Section>

          <Section title="Appeals">
            If you've been banned and believe it was unjust, email <span style={{ color: "#a3e635" }}>appeals@yawp.social</span> with your handle and a clear explanation. We review every appeal.
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 36 }}>
      <h2 style={{ fontSize: 16, fontWeight: 700, color, marginBottom: 10, fontFamily: "'Space Mono', monospace" }}>{title}</h2>
      <div>{children}</div>
    </div>
  );
}

function Item({ children }: { children: React.ReactNode }) {
  return <div style={{ paddingLeft: 16, marginBottom: 6, position: "relative" }}><span style={{ position: "absolute", left: 0 }}>—</span> {children}</div>;
}
