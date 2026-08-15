import { federation } from "@module-federation/vite";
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
        remoteProducts: {
          type: "module",
          name: "remoteProducts",
          entry: "http://localhost:5001/remoteEntry.js",
          entryGlobalName: "remoteProducts",
          shareScope: "default",
        },
        remoteCart: {
          type: "module",
          name: "remoteCart",
          entry: "http://localhost:5002/remoteEntry.js",
          entryGlobalName: "remoteCart",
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
  ],
}));