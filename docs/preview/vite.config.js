import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { loadEnv } from "vite";
import { resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const base = (env.PREVIEW_BASE || "/").trim();
  const outDir = (env.PREVIEW_OUT_DIR || "").trim();

  return {
    // 确保从仓库根执行 build 也能找到 docs/preview/index.html
    root: resolve(process.cwd(), "docs/preview"),
    // 复用 docs/public 静态资源（供 iframe 预览使用）
    publicDir: resolve(process.cwd(), "docs/public"),
    base,
    plugins: [vue()],
    resolve: {
      alias: {
        "@ivui/vue-component-scaffold": resolve(__dirname, "../../packages"),
      },
    },
    server: {
      port: 6066,
      host: "0.0.0.0", // 允许局域网真机访问（配合扫码预览）
    },
    build: {
      outDir: outDir ? resolve(process.cwd(), outDir) : "docs-dist",
      emptyOutDir: true,
    },
  };
});
