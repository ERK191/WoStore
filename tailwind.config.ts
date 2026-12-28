import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#111827", paper: "#f7f8fa", brand: "#2563eb" }, boxShadow: { soft: "0 8px 30px rgba(15,23,42,.06)" } } },
  plugins: []
};
export default config;
