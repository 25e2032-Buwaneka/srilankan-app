import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The build output goes to the dist folder (same as assets.directory in wrangler.jsonc)
export default defineConfig({ plugins: [react()], build: { outDir: "dist" } });
