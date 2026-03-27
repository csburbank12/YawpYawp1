/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ["IBM Plex Mono", "Courier New", "monospace"],
        display: ["Space Mono", "monospace"],
      },
      colors: {
        yawp: {
          bg: "var(--yawp-bg)",
          card: "var(--yawp-card)",
          border: "var(--yawp-border)",
          accent: "var(--yawp-accent)",
          text: "var(--yawp-text)",
          muted: "var(--yawp-muted)",
        },
      },
    },
  },
  plugins: [],
};
