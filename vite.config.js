import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base: './' and a flat assetsDir keep every built file sitting directly
// next to index.html. Vercel's drag-and-drop zip upload has been observed
// to flatten/lose nested folders (e.g. dist/assets/), which causes 404s on
// /assets/*.js. Keeping everything at one flat level sidesteps that.
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    assetsDir: ".",
  },
});
