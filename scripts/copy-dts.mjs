/**
 * 将 dist/es 下的 .d.ts 文件复制到 dist/lib，保持目录结构一致
 * 以便 CJS 按需导入时也能获得类型支持
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const esDir = path.join(rootDir, "dist", "es");
const libDir = path.join(rootDir, "dist", "lib");

function copyDtsRecursive(dir, base = "") {
  if (!fs.existsSync(dir)) return;
  const items = fs.readdirSync(dir);
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const relPath = base ? path.join(base, item) : item;
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      copyDtsRecursive(fullPath, relPath);
    } else if (item.endsWith(".d.ts")) {
      const targetDir = path.join(libDir, path.dirname(relPath));
      fs.mkdirSync(targetDir, { recursive: true });
      fs.copyFileSync(fullPath, path.join(libDir, relPath));
      console.log(`  Copied ${relPath}`);
    }
  }
}

if (!fs.existsSync(esDir)) {
  console.error("dist/es 目录不存在，请先执行 rollup 构建");
  process.exit(1);
}

console.log("复制 .d.ts 到 dist/lib ...");
copyDtsRecursive(esDir);
console.log("完成");
