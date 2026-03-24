import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig, type PluginOption } from "vite";

const nowMs = () => Number(process.hrtime.bigint()) / 1_000_000;
const startMs = nowMs();
const marks = new Map<string, number>();

function mark(label: string): void {
  const elapsed = nowMs() - startMs;
  marks.set(label, elapsed);
  console.log(`[mre-startup] ${label} +${elapsed.toFixed(1)}ms`);
}

function startupMetricsPlugin(): PluginOption {
  return {
    name: "mre-startup-metrics",
    configResolved(config) {
      mark("configResolved");

      const wrapped = config.plugins.map((plugin) => {
        if (!plugin || typeof plugin.configureServer !== "function") {
          return plugin;
        }

        const original = plugin.configureServer;
        const pluginName = plugin.name;

        return {
          ...plugin,
          configureServer(server) {
            const t0 = nowMs();
            const result = original.call(this, server);
            const elapsed = nowMs() - t0;
            console.log(
              `[mre-startup] plugin:configureServer ${pluginName} ${elapsed.toFixed(1)}ms`,
            );
            return result;
          },
        };
      });

      config.plugins.splice(0, config.plugins.length, ...wrapped);
    },
    configureServer(server) {
      mark("metrics-plugin:configureServer");

      server.httpServer?.once("listening", () => {
        mark("http:listening");
      });
    },
    configurePreviewServer(server) {
      mark("metrics-plugin:configurePreviewServer");

      server.httpServer?.once("listening", () => {
        mark("preview:http:listening");
      });
    },
  };
}

const mode = process.env["MRE_MODE"] ?? "remote";
const shouldForceLocalBindings = mode === "local";
const autoExitMs = Number(process.env["MRE_AUTO_EXIT_MS"] ?? "0");

if (autoExitMs > 0) {
  setTimeout(() => {
    mark("auto-exit");
    process.exit(0);
  }, autoExitMs).unref();
}

mark(`startup:mode=${mode}`);

const cloudflareOptions: Record<string, unknown> = {
  viteEnvironment: { name: "ssr" },
  remoteBindings: !shouldForceLocalBindings,
};

export default defineConfig({
  plugins: [startupMetricsPlugin(), cloudflare(cloudflareOptions as any)],
});
