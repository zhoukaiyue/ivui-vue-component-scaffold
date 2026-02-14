/**
 * 构建输出目录的包描述文件，入口路径以 dist 为根
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

const rootPkg = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf-8"));

if (!fs.existsSync(distDir)) {
  console.error("dist 目录不存在，请先执行 rollup 构建");
  process.exit(1);
}

// 扫描 dist/es 下的组件，生成显式导出（兼容 Vite 等对 ./es/* 模式解析不佳的工具）
const esDir = path.join(distDir, "es");
const components = fs.existsSync(esDir)
  ? fs.readdirSync(esDir).filter((name) => {
      const full = path.join(esDir, name);
      return fs.statSync(full).isDirectory() && fs.existsSync(path.join(full, "index.js"));
    })
  : [];

const explicitEsExports = {};
const explicitDistEsExports = {};
components.forEach((comp) => {
  explicitEsExports[`./es/${comp}`] = `./es/${comp}/index.js`;
  explicitEsExports[`./es/${comp}/style.css`] = `./es/${comp}/style.css`;
  explicitDistEsExports[`./es/${comp}`] = `./dist/es/${comp}/index.js`;
  explicitDistEsExports[`./es/${comp}/style.css`] = `./dist/es/${comp}/style.css`;
});

const distPkg = {
  name: rootPkg.name,
  version: rootPkg.version,
  type: rootPkg.type,
  description: rootPkg.description,
  main: "lib/index.js",
  module: "es/index.js",
  types: "es/index.d.ts",
  style: "index.css",
  exports: {
    ".": {
      types: "./es/index.d.ts",
      import: "./es/index.js",
      require: "./lib/index.js",
      style: "./index.css",
    },
    "./index.css": "./index.css",
    ...explicitEsExports,
    "./es/*": "./es/*",
    "./lib/*": "./lib/*",
    "./resolver": {
      types: "./resolver.d.ts",
      import: "./resolver.mjs",
      require: "./resolver.mjs",
    },
  },
  sideEffects: rootPkg.sideEffects,
  peerDependencies: rootPkg.peerDependencies,
};

fs.copyFileSync(path.join(rootDir, "resolver.mjs"), path.join(distDir, "resolver.mjs"));
fs.copyFileSync(path.join(rootDir, "resolver.d.ts"), path.join(distDir, "resolver.d.ts"));
fs.writeFileSync(path.join(distDir, "package.json"), JSON.stringify(distPkg, null, 2), "utf-8");

// 同步更新根 package.json 的显式 exports（file: 指向根目录时生效）
const rootExports = rootPkg.exports || {};
const keysToRemove = Object.keys(rootExports).filter(
  (k) => k.startsWith("./es/") && k !== "./es/*",
);
keysToRemove.forEach((k) => delete rootExports[k]);
Object.assign(rootExports, explicitDistEsExports);
rootPkg.exports = rootExports;
fs.writeFileSync(path.join(rootDir, "package.json"), JSON.stringify(rootPkg, null, 2), "utf-8");

console.log("已生成 dist/package.json，已同步根 package.json exports");
