import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-current)",
          "var(--font-satoshi)",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
        satoshi: ["var(--font-satoshi)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "var(--font-space-grotesk)", "monospace"],
        display: [
          "var(--font-current)",
          "var(--font-satoshi)",
          "var(--font-space-grotesk)",
          "sans-serif",
        ],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          hover: "var(--primary-hover)",
          foreground: "var(--primary-foreground)",
          muted: "var(--primary-muted)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        border: "var(--border)",
        "border-subtle": "var(--border-subtle)",
        ring: "var(--ring)",
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        tenpo: {
          surface: "var(--surface)",
          border: "var(--border)",
          card: "var(--card)",
          accent: "var(--primary)",
          gold: "var(--gold)",
          emerald: "var(--emerald)",
          crimson: "var(--crimson)",
        },
        palette: {
          midnight: "#190019",
          violet: "#2B124C",
          velvet: "#522B5B",
          mauve: "#854F6C",
          blush: "#DFB6B2",
          cream: "#FBE4D8",
        },
      },
      transitionTimingFunction: {
        spring: "cubic-bezier(0.16, 1, 0.3, 1)",
        smooth: "cubic-bezier(0.2, 0, 0, 1)",
      },
      transitionDuration: {
        fast: "150ms",
        medium: "250ms",
        slow: "400ms",
      },
      backdropBlur: {
        xs: "2px",
      },
      spacing: {
        // Strict 4px base scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64
        '18': '4.5rem',
        '88': '22rem',
        '100': '25rem',
        '112': '28rem',
      },
      borderRadius: {
        // Concentric radius scale: outerRadius = innerRadius + padding
        'xs': '4px',
        'sm': '6px',
        'md': '8px',
        'lg': '10px',
        'xl': '12px',
        '2xl': '16px',
        '3xl': '24px',
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
        "scale-up": "scaleUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
        "slide-left": "slideLeft 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
        "slide-right": "slideRight 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
        "badge-pulse": "badgePulse 1.2s cubic-bezier(0.16, 1, 0.3, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleUp: {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        slideLeft: {
          "0%": { transform: "translateX(-100%)", opacity: "0.5" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        slideRight: {
          "0%": { transform: "translateX(100%)", opacity: "0.5" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        badgePulse: {
          "0%, 100%": { transform: "scale(1)", filter: "drop-shadow(0 0 10px var(--ring))" },
          "50%": { transform: "scale(1.05)", filter: "drop-shadow(0 0 20px var(--primary))" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
