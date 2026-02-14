/**
 * 在 build:docs / build:preview 之前清除对应的构建产物
 * 输出目录来自 .env.production 的 DOCS_OUT_DIR、PREVIEW_OUT_DIR（可配）
 * 用法: node scripts/clean-docs-build.mjs docs|preview
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { rimrafSync } from "rimraf";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function loadEnvFile(filePath) {
  const env = {};
  if (!fs.existsSync(filePath)) return env;
  const content = fs.readFileSync(filePath, "utf-8");
  content.split("\n").forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const eq = trimmed.indexOf("=");
      if (eq > 0) {
        const key = trimmed.slice(0, eq).trim();
        const val = trimmed.slice(eq + 1).trim();
        env[key] = val;
      }
    }
  });
  return env;
}

const target = process.argv[2]; // "docs" | "preview"
const env = {
  ...loadEnvFile(path.join(rootDir, ".env")),
  ...loadEnvFile(path.join(rootDir, ".env.production")),
};

const docsOutDir = (env.DOCS_OUT_DIR || "").trim();
const previewOutDir = (env.PREVIEW_OUT_DIR || "").trim();

let dirToRemove;
if (target === "docs") {
  dirToRemove = docsOutDir ? path.resolve(rootDir, docsOutDir) : path.resolve(rootDir, "docs-dist");
} else if (target === "preview") {
  dirToRemove = previewOutDir
    ? path.resolve(rootDir, previewOutDir)
    : path.resolve(rootDir, "docs-dist");
} else {
  console.error("用法: node scripts/clean-docs-build.mjs docs|preview");
  process.exit(1);
}

if (fs.existsSync(dirToRemove)) {
  console.log("rimraf:", dirToRemove);
  rimrafSync(dirToRemove);
}
console.log(`${target} 构建目录已清理`);
