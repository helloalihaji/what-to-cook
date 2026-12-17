import { defineConfig } from "vite";
export default defineConfig({
  base: "/what-to-cook/",
  plugins: [
    {
      name: "public-client-config",
      buildStart() {
        const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } =
          process.env;
        if (
          !!url !== !!key ||
          (key &&
            (!key.startsWith("sb_publishable_") || !url.startsWith("https://")))
        )
          throw Error(
            "Set both public Supabase variables with a publishable key, or neither for device-only mode.",
          );
      },
    },
  ],
});
