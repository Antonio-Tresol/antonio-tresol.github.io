import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// User-site (antonio-tresol.github.io) deploys at the root of the domain,
// so the base path is "/".
export default defineConfig({
  plugins: [react()],
  base: "/",
  // Month and year of the build, shown in the footer.
  define: {
    __BUILD_DATE__: JSON.stringify(
      new Date().toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" })
    ),
  },
  server: {
    port: 4003,
  },
});
