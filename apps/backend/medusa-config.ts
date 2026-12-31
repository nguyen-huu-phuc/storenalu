import { QUOTE_MODULE } from "./src/modules/quote";
import { APPROVAL_MODULE } from "./src/modules/approval";
import { COMPANY_MODULE } from "./src/modules/company";
import { loadEnv, defineConfig, Modules } from "@medusajs/framework/utils";

loadEnv(process.env.NODE_ENV || "development", process.cwd());

const backendBaseUrl = (
  process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"
).replace(/\/+$/, "");
const fileBackendUrl = backendBaseUrl.endsWith("/static")
  ? backendBaseUrl
  : `${backendBaseUrl}/static`;

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
  },
  admin: {
    backendUrl: "",
    // Work around @medusajs/admin-bundler + Vite 8 (Rolldown): top-level `define`
    // entries are not applied to pre-bundled deps (@medusajs/dashboard, plugins),
    // leaving __BACKEND_URL__/__BASE__/__AUTH_TYPE__ undefined in the browser.
    // Force empty backendUrl so the Admin SDK always uses window.location.origin
    // (works on both localhost and LAN IPs).
    vite: (config) => {
      const define: Record<string, string> = {};
      for (const [key, value] of Object.entries(config.define ?? {})) {
        if (key === "process.env") continue;
        define[key] = value === undefined ? "undefined" : String(value);
      }
      define.__BACKEND_URL__ = JSON.stringify("");
      return {
        define: {
          __BACKEND_URL__: JSON.stringify(""),
        },
        optimizeDeps: {
          rolldownOptions: {
            transform: {
              define,
            },
          },
        },
      };
    },
  },
  modules: {
    [COMPANY_MODULE]: {
      resolve: "./modules/company",
    },
    [QUOTE_MODULE]: {
      resolve: "./modules/quote",
    },
    [APPROVAL_MODULE]: {
      resolve: "./modules/approval",
    },
    [Modules.FILE]: {
      resolve: "@medusajs/medusa/file",
      options: {
        providers: [
          {
            resolve: "@medusajs/file-local",
            id: "local",
            options: {
              backend_url: fileBackendUrl,
            },
          },
        ],
      },
    },
  },
});
