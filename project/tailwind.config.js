/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: "#04060f",
          900: "#070a18",
          800: "#0c1024",
          700: "#131831",
          600: "#1c2347",
        },
        neon: {
          cyan: "#22d3ee",
          blue: "#3b82f6",
          pink: "#ec4899",
          magenta: "#f43f5e",
        },
      },
      fontFamily: {
        sans: ['"PingFang SC"', '"Noto Sans SC"', '"Microsoft YaHei"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        neon: "0 0 20px rgba(34,211,238,0.35), 0 0 40px rgba(34,211,238,0.15)",
        "neon-pink": "0 0 20px rgba(236,72,153,0.35), 0 0 40px rgba(236,72,153,0.15)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.35s ease-out",
        "shimmer": "shimmer 2.2s linear infinite",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: { "0%": { opacity: "0", transform: "translateY(16px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        shimmer: { "0%": { backgroundPosition: "-1000px 0" }, "100%": { backgroundPosition: "1000px 0" } },
      },
    },
  },
  plugins: [],
};
