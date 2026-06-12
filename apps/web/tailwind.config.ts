import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "var(--color-primary, #5c4084)",
        "primary-light": "var(--color-primary-light, #7b5ea7)",
        "primary-dark": "var(--color-primary-dark, #3d2a5c)",
        secondary: "var(--color-secondary, #d88a8a)",
        accent: "var(--color-accent, #e2a87c)",
        success: "#2d9d78",
        "success-dark": "#1a7a5a",
        warning: "#e5a43a",
        danger: "#d45050",
        surface: "var(--color-surface, #FDFBF8)",
        "surface-warm": "var(--color-surface-warm, #F8F3EE)",
        ink: "#1A1523",
        "ink-light": "#4a4358"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["Playfair Display", "Georgia", "serif"]
      },
      boxShadow: {
        soft: "0 4px 24px rgba(92, 64, 132, 0.06)",
        "soft-lg": "0 8px 32px rgba(92, 64, 132, 0.08)",
        glow: "0 0 20px rgba(92, 64, 132, 0.12)",
        card: "0 1px 3px rgba(26, 21, 35, 0.04), 0 4px 16px rgba(92, 64, 132, 0.04)",
        "card-hover": "0 8px 30px rgba(92, 64, 132, 0.10)"
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.25rem"
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" }
        },
        "slide-in": {
          from: { opacity: "0", transform: "translateX(12px)" },
          to: { opacity: "1", transform: "translateX(0)" }
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" }
        },
        "shimmer": {
          from: { backgroundPosition: "-200% 0" },
          to: { backgroundPosition: "200% 0" }
        }
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out both",
        "slide-in": "slide-in 0.35s ease-out both",
        "scale-in": "scale-in 0.3s ease-out both",
        "shimmer": "shimmer 2.5s ease-in-out infinite"
      }
    }
  },
  plugins: []
} satisfies Config;
