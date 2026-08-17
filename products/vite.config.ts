import { federation } from "@module-federation/vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { dependencies } from "./package.json";

export default defineConfig(() => ({
  server: {
    port: 5001,
    strictPort: true,
  },
  build: {
    target: "chrome89",
  },
  plugins: [
    federation({
      name: "products",
      filename: "remoteEntry.js",
      exposes: {
        "./App": "./src/App.tsx",
      },
      dts: true,
      shared: {
        react: {
          requiredVersion: dependencies.react,
          singleton: true,
        },
        "react-dom": {
          requiredVersion: dependencies["react-dom"],
          singleton: true,
        },
      },
      dev: {
        disableDynamicRemoteTypeHints: true,
        remoteHmr: true,
      },
    }),
    react(),
    tailwindcss(),
  ],
}));