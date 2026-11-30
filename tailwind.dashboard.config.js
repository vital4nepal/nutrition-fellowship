// Config of the dashboard only. src/dashboard/styles/dashboard.css loads it with @config.
// The tokens copy tailwind.config.js, so the dashboard matches the site. Keep both files in step.
module.exports = {
  content: ["./src/dashboard/**/*.{js,jsx}"],
  // Every utility becomes ".nf-dashboard .utility", so none can reach a site page.
  important: ".nf-dashboard",
  // The site stylesheet already carries the preflight. The `container` rule is in dashboard.css,
  // because the important selector does not scope the core plugin.
  corePlugins: { preflight: false, container: false },
  theme: {
    colors: {
      transparent: "transparent", current: "currentColor", inherit: "inherit",
      paper: "#F6F4EE", surface: "#FCFBF8", ink: "#1D2420", muted: "#545B55",
      line: "#D8D3C7", "line-strong": "#8A877E",
      green: "#265728", deep: "#183A1B", accent: "#B15219", meadow: "#A5CA8E",
      danger: "#B3261E",
      "chart-pos-strong": "#265728", "chart-pos": "#7DB56A", "chart-neutral": "#CFCBBE",
      "chart-neg": "#E8A46C", "chart-neg-strong": "#B8561B",
    },
    // Square corners everywhere. "full" stays for the round status dots.
    borderRadius: { none: "0px", DEFAULT: "0px", full: "9999px" },
    boxShadow: { none: "none" },
    fontFamily: {
      sans: ['"Public Sans Variable"', '"Public Sans Fallback"', "system-ui", "sans-serif"],
      serif: ['"Source Serif 4 Variable"', '"Source Serif 4 Fallback"', "Georgia", "serif"],
    },
    // No text is smaller than 15px.
    fontSize: {
      xs: ["0.9375rem", { lineHeight: "1.5" }],
      sm: ["0.9375rem", { lineHeight: "1.5" }],
      base: ["1.0625rem", { lineHeight: "1.6" }],
      lg: ["1.1875rem", { lineHeight: "1.4" }],
      xl: ["1.375rem", { lineHeight: "1.3" }],
      "2xl": ["1.625rem", { lineHeight: "1.25", letterSpacing: "-0.01em" }],
      "3xl": ["2rem", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
    },
    extend: {
      maxWidth: { content: "77.5rem" },
      transitionDuration: { DEFAULT: "180ms" },
      transitionTimingFunction: { DEFAULT: "cubic-bezier(0.2, 0, 0, 1)" },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        fadeIn: "fadeIn 0.4s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
