/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#006565",
        "primary-container": "#008080",
        "on-primary": "#ffffff",
        "on-primary-container": "#e3fffe",
        secondary: "#4e6073",
        "on-surface": "#191c1e",
        "surface-container-lowest": "#ffffff",
        "surface-container-high": "#e6e8ea",
        surface: "#f7f9fb",
        "outline-variant": "#bdc9c8",
        "on-surface-variant": "#3e4949",
        error: "#ba1a1a",
      },
      fontFamily: {
        "body-md": ["Hanken Grotesk", "sans-serif"],
        "label-md": ["Hanken Grotesk", "sans-serif"],
        "headline-md": ["Hanken Grotesk", "sans-serif"],
      },
      fontSize: {
        "body-md": ["14px", { lineHeight: "20px", fontWeight: "400" }],
        "label-md": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.05em", fontWeight: "600" },
        ],
        "headline-md": [
          "24px",
          { lineHeight: "32px", letterSpacing: "-0.01em", fontWeight: "600" },
        ],
      },
      spacing: {
        xs: "4px",
        sm: "12px",
        base: "8px",
        md: "16px",
        lg: "24px",
        xl: "32px",
        gutter: "16px",
      },
      borderRadius: {
        xl: "0.75rem",
      },
    },
  },
  plugins: [],
};
