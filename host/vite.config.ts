import { federation } from "@module-federation/vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { dependencies } from "./package.json";

export default defineConfig(() => ({
  server: {
    port: 5000,
    strictPort: true,
  },
  build: {
    target: "chrome89",
  },
  plugins: [
    federation({
      name: "host",
      filename: "remoteEntry.js",
      exposes: {},
      remotes: {
        products: {
          type: "module",
          name: "products",
          entry: "http://localhost:5001/remoteEntry.js",
          entryGlobalName: "products",
          shareScope: "default",
        },
        cart: {
          type: "module",
          name: "cart",
          entry: "http://localhost:5002/remoteEntry.js",
          entryGlobalName: "cart",
          shareScope: "default",
        },
      },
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