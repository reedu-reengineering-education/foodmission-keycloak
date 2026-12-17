import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { keycloakify } from "keycloakify/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { buildEmailTheme } from "keycloakify-emails";
import { readdir, writeFile } from "node:fs/promises";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Email languages: one src/keycloak-theme/email/locales/<locale>.json each.
// Keycloak locale codes (Greek is "el").
const emailLocales = ["de", "el", "en", "es", "fr", "it", "nl", "no", "pl", "sl"];

/**
 * keycloakify-emails writes html/<name>.ftl and text/<name>.ftl as
 * `<#include "./" + locale + "/<name>.ftl">`, which fails (and the email is
 * not sent) for a user whose locale has no translation, e.g. "cs" or "pt-BR".
 * Rewrite them to use the language part of the locale and fall back to "en".
 */
async function addEmailLocaleFallback(emailThemeDir: string) {
  const supported = emailLocales.map((l) => `"${l}"`).join(", ");
  for (const type of ["html", "text"]) {
    const dir = path.join(emailThemeDir, type);
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (!entry.isFile() || !entry.name.endsWith(".ftl")) continue;
      await writeFile(
        path.join(dir, entry.name),
        `<#assign emailLang = ("" + locale)?keep_before("_")>` +
          `<#if [${supported}]?seq_contains(emailLang)>` +
          `<#include "./" + emailLang + "/${entry.name}">` +
          `<#else><#include "./en/${entry.name}"></#if>`
      );
    }
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    keycloakify({
      accountThemeImplementation: "none",
      startKeycloakOptions: {
        // Built by `npm run dev:keycloak` before Keycloak starts.
        extensionJars: [
          "./welcome-email-listener/target/foodmission-welcome-email-listener.jar",
        ],
      },
      postBuild: async (buildContext) => {
        const { config: loadConfig } = await import("./jsx-email.config.js");

        const config = await loadConfig;

        await buildEmailTheme({
          templatesSrcDirPath: path.join(
            buildContext.themeSrcDirPath,
            "email",
            "templates"
          ),
          i18nSourceFile: path.join(
            buildContext.themeSrcDirPath,
            "email",
            "i18n.ts"
          ),
          themeNames: buildContext.themeNames,
          keycloakifyBuildDirPath: buildContext.keycloakifyBuildDirPath,
          locales: emailLocales,
          esbuild: config.esbuild,
          cwd: import.meta.dirname,
        });

        for (const themeName of buildContext.themeNames) {
          await addEmailLocaleFallback(
            path.join(
              buildContext.keycloakifyBuildDirPath,
              "resources",
              "theme",
              themeName,
              "email"
            )
          );
        }
      },
    }),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 3000,
    host: true,
    hmr: {
      overlay: true,
    },
    fs: {
      strict: false,
    },
  },
  // build: {
  //   sourcemap: true,
  //   rollupOptions: {
  //     output: {
  //       manualChunks: {
  //         vendor: ["react", "react-dom"],
  //         keycloakify: ["keycloakify"],
  //       },
  //       assetFileNames: (assetInfo) => {
  //         const info = assetInfo.name.split(".");
  //         const ext = info[info.length - 1];
  //         if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
  //           return `assets/images/[name]-[hash][extname]`;
  //         }
  //         if (/css/i.test(ext)) {
  //           return `assets/css/[name]-[hash][extname]`;
  //         }
  //         return `assets/[name]-[hash][extname]`;
  //       },
  //       chunkFileNames: "assets/js/[name]-[hash].js",
  //       entryFileNames: "assets/js/[name]-[hash].js",
  //     },
  //   },
  //   assetsInlineLimit: 4096, // Inline assets smaller than 4kb
  // },
});
