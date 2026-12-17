import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Relative paths, so the build also works from a subfolder on GitHub Pages
  base: "./",
  plugins: [react()],
});
