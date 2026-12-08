/** @type {import('tailwindcss').Config} */
import daisyui from "daisyui";

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172333",
        muted: "#778394",
        canvas: "#f5f6f8",
        brand: "#df762e",
        "brand-dark": "#b95719",
      },
      boxShadow: {
        panel: "0 10px 35px rgba(27, 39, 53, .055)",
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        wazir: {
          primary: "#df762e",
          "primary-content": "#ffffff",
          secondary: "#1d3145",
          accent: "#4b8f76",
          neutral: "#172333",
          "base-100": "#ffffff",
          "base-200": "#f5f6f8",
          "base-300": "#e9edf1",
          "base-content": "#172333",
          info: "#4c86b8",
          success: "#3d8b67",
          warning: "#d99b37",
          error: "#c75d55",
        },
      },
    ],
  },
};
