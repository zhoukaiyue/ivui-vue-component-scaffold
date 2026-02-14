// ========================================
// 依赖导入
// ========================================

// Vue 单文件组件编译插件
import vue from "rollup-plugin-vue";
// 构建前清空输出目录
import { cleandir } from "rollup-plugin-cleandir";
// CSS 处理插件（提取、压缩）
import postcss from "rollup-plugin-postcss";
// 解析 node_modules 中的模块
import { nodeResolve } from "@rollup/plugin-node-resolve";
// 将 CommonJS 模块转为 ES6
import commonjs from "@rollup/plugin-commonjs";
// Node.js 文件系统模块
import fs from "fs";
// Node.js 路径处理模块
import path from "path";

// ========================================
// 外部依赖配置
// ========================================

/**
 * 判断模块是否为外部依赖（不打包到最终产物中）
 * @param {string} id - 模块标识符
 * @returns {boolean} - true 表示外部依赖
 */
const isExternal = (id) => {
  // Vue 及其子模块标记为外部依赖
  if (id === "vue" || id.startsWith("vue/")) return true;
  return false;
};

// ========================================
// 组件扫描
// ========================================

/**
 * 自动扫描 packages 目录下的所有组件
 * 无需手动维护组件列表，新增组件会自动被识别
 * @returns {string[]} - 组件名称数组
 */
const getComponents = () => {
  const packagesDir = "./packages"; // packages 目录路径
  const items = fs.readdirSync(packagesDir); // 读取目录下所有项
  return items.filter((item) => {
    const itemPath = path.join(packagesDir, item); // 拼接完整路径
    const stat = fs.statSync(itemPath); // 获取文件/目录状态
    const hasIndex = fs.existsSync(path.join(itemPath, "index.js"));
    // 过滤条件：必须是目录 && 有 index.js && 不是 node_modules && 不是隐藏目录
    return stat.isDirectory() && hasIndex && item !== "node_modules" && !item.startsWith(".");
  });
};

// 获取所有组件名称（如：['ellipsis', 'float-panel', ...]）
const components = getComponents();

// ========================================
// 工具函数
// ========================================

/**
 * 组件目录名（kebab-case）到导出名（PascalCase）的手动映射
 *
 * 默认的 toPascalCase 会把每个单词首字母大写，对含缩写的情况可能不符合预期。
 * 例如：baidu-map-gl -> BaiduMapGl（期望 BaiduMapGL），some-api -> SomeApi（期望 SomeAPI）
 *
 * 若组件目录名含缩写且需保持全大写，在此添加映射即可：
 *   PASCAL_OVERRIDES["baidu-map-gl"] = "BaiduMapGL";
 *   PASCAL_OVERRIDES["some-api"] = "SomeAPI";
 *
 * 映射存在时优先使用，否则走 toPascalCase 自动转换。
 */
const PASCAL_OVERRIDES = {};

/**
 * 将 kebab-case 转换为 PascalCase
 * 优先从 PASCAL_OVERRIDES 取值，若无则按「每段首字母大写」规则转换
 *
 * @param {string} str - 短横线分隔的字符串（如 tag、float-panel、baidu-map-gl）
 * @returns {string} - PascalCase 字符串（如 Tag、FloatPanel、BaiduMapGL）
 */
function toPascalCase(str) {
  if (PASCAL_OVERRIDES[str]) return PASCAL_OVERRIDES[str];
  return str
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

// ========================================
// 入口文件生成器
// ========================================

/**
 * 生成 dist/es/index.js 或 dist/lib/index.js 的内容
 * 这些文件只是重新导出各个组件，不包含实际代码（体积仅 1KB）
 * @param {string} type - 'es' 或 'lib'
 * @returns {string} - 生成的文件内容
 */
const generateIndexContent = (type) => {
  // 每个组件导出 Tag 与 Vui3Tag 两种名称；Vui3Tag 可直接用 <vui3-tag> 无需注册
  const pascalName = (c) => (PASCAL_OVERRIDES[c] ? PASCAL_OVERRIDES[c] : toPascalCase(c));
  const vui3Name = (c) => `Vui3${pascalName(c)}`;
  const imports = components
    .map((comp) => `export { ${pascalName(comp)}, ${vui3Name(comp)} } from "./${comp}";`)
    .join("\n");

  // 生成所有组件的 import 语句
  const installImports = components
    .map((comp) => `import { ${pascalName(comp)} } from "./${comp}";`)
    .join("\n");

  // 生成组件列表数组元素
  const componentsList = components.map((comp) => pascalName(comp)).join(",\n  ");

  // ESM 格式：使用 export default
  if (type === "es") {
    return `${installImports}

const components = [
  ${componentsList},
];

const install = (app) => {
  components.forEach((comp) => {
    if (comp && comp.name) {
      app.component(comp.name, comp);
    }
  });
};

export default { install };

${imports}
`;
  } else {
    // CJS 格式：使用 module.exports
    return `${installImports}

const components = [
  ${componentsList},
];

const install = (app) => {
  components.forEach((comp) => {
    if (comp && comp.name) {
      app.component(comp.name, comp);
    }
  });
};

module.exports = { install };
module.exports.default = { install };

${components
  .map(
    (comp) =>
      `module.exports.${pascalName(comp)} = ${pascalName(comp)}; module.exports.${vui3Name(comp)} = ${pascalName(comp)};`,
  )
  .join("\n")}
`;
  }
};

// ========================================
// Rollup 自定义插件
// ========================================

/**
 * CSS 合并插件
 * 将各个组件的 style.css 合并成一个 index.css
 * 用于全量导入时只需引入一个 CSS 文件
 * @returns {Object} - Rollup 插件对象
 */
const mergeCssPlugin = () => {
  return {
    name: "merge-css", // 插件名称
    // writeBundle 钩子：在文件写入磁盘后执行
    async writeBundle(options) {
      const outputDir = options.dir; // 获取输出目录

      // 只处理 dist/es 和 dist/lib 目录
      if (!outputDir || (!outputDir.includes("dist/es") && !outputDir.includes("dist/lib"))) return;

      // 收集所有组件的 style.css 文件路径
      const cssFiles = [];
      for (const comp of components) {
        const cssPath = path.join(outputDir, comp, "style.css");
        // 检查文件是否存在
        if (fs.existsSync(cssPath)) {
          cssFiles.push(cssPath);
        }
      }

      // 如果有 CSS 文件，则合并它们
      if (cssFiles.length > 0) {
        // 读取所有 CSS 文件内容并用换行符连接
        const allCss = cssFiles.map((filePath) => fs.readFileSync(filePath, "utf-8")).join("\n");

        // 写入合并后的 index.css
        const indexCssPath = path.join(outputDir, "index.css");
        fs.writeFileSync(indexCssPath, allCss);
      }
    },
  };
};

/**
 * 入口文件生成插件
 * 生成 dist/es/index.js 或 dist/lib/index.js
 * 这些文件只是重新导出，不包含实际代码
 * @param {string} type - 'es' 或 'lib'
 * @returns {Object} - Rollup 插件对象
 */
const generateIndexPlugin = (type) => {
  return {
    name: `generate-index-${type}`, // 插件名称
    // writeBundle 钩子：在文件写入磁盘后执行
    async writeBundle(options) {
      const outputDir = options.dir; // 获取输出目录
      // 只处理对应格式的目录
      if (!outputDir || !outputDir.includes(`dist/${type}`)) return;

      // 生成 index.js 文件路径
      const indexPath = path.join(outputDir, "index.js");
      // 生成文件内容
      const content = generateIndexContent(type);
      // 写入文件
      fs.writeFileSync(indexPath, content);
    },
  };
};

// ========================================
// Rollup 构建配置
// ========================================

export default [
  // ========================================
  // 配置 1: UMD 全量打包
  // ========================================
  // 用于浏览器直接引入：<script src="dist/index.umd.js"></script>
  {
    input: "packages/index.js", // 入口文件：所有组件的汇总文件
    output: {
      file: "dist/index.umd.js", // 输出文件路径
      format: "umd", // UMD 格式（支持 AMD、CommonJS 和全局变量）
      name: "Vui3", // 全局变量名
      globals: { vue: "Vue" }, // 外部依赖的全局变量映射
    },
    external: isExternal, // 外部依赖判断函数
    plugins: [
      cleandir("./dist"), // 构建前清空 dist，移除已删除组件的旧产物
      nodeResolve(), // 解析 node_modules 中的模块
      commonjs(), // 转换 CommonJS 为 ES6
      vue(), // 编译 Vue 单文件组件
      postcss({ extract: "index.css", minimize: true }), // 提取并压缩 CSS 到 index.css
    ],
  },

  // ========================================
  // 配置 2: ESM 按需加载 - 单个组件构建
  // ========================================
  // 为每个组件生成独立的 ES 模块文件
  // 输出：dist/es/[component]/index.js + style.css
  ...components.map((comp) => ({
    input: `packages/${comp}/index.js`, // 单个组件的入口文件
    output: {
      file: `dist/es/${comp}/index.js`, // 输出路径
      format: "es", // ES Module 格式
    },
    external: isExternal, // 标记外部依赖
    plugins: [
      nodeResolve(), // 解析依赖
      commonjs(), // 转换 CommonJS
      vue(), // 编译 Vue 组件
      postcss({
        extract: `style.css`, // 提取 CSS 到组件目录下的 style.css
        minimize: true, // 压缩 CSS
      }),
    ],
  })),

  // ========================================
  // 配置 3: CJS 按需加载 - 单个组件构建
  // ========================================
  // 为每个组件生成独立的 CommonJS 模块文件
  // 输出：dist/lib/[component]/index.js + style.css
  ...components.map((comp) => ({
    input: `packages/${comp}/index.js`, // 单个组件的入口文件
    output: {
      file: `dist/lib/${comp}/index.js`, // 输出路径
      format: "cjs", // CommonJS 格式
      exports: "named", // 使用命名导出
    },
    external: isExternal, // 标记外部依赖
    plugins: [
      nodeResolve(), // 解析依赖
      commonjs(), // 转换 CommonJS
      vue(), // 编译 Vue 组件
      postcss({
        extract: `style.css`, // 提取 CSS 到组件目录下的 style.css
        minimize: true, // 压缩 CSS
      }),
    ],
  })),

  // ========================================
  // 配置 4: ESM 入口文件生成
  // ========================================
  // 生成 dist/es/index.js（仅 1KB）
  // 该文件只重新导出各个组件，不包含实际代码
  {
    input: "packages/index.js", // 入口文件
    output: {
      dir: "dist/es", // 输出目录
      format: "es", // ES Module 格式
      entryFileNames: "index.js", // 入口文件名
    },
    // 自定义外部依赖判断：将本地组件标记为外部依赖
    external: (id) => {
      // 如果是本地组件，标记为外部依赖（不打包）
      if (components.some((comp) => id.includes(`packages/${comp}`))) return true;
      // 其他依赖使用标准判断
      return isExternal(id);
    },
    plugins: [
      nodeResolve(), // 解析依赖
      commonjs(), // 转换 CommonJS
      vue(), // 编译 Vue 组件
      postcss({ extract: false, minimize: true }), // 不提取 CSS（因为组件各自有 CSS）
      generateIndexPlugin("es"), // 生成 index.js 文件
      mergeCssPlugin(), // 合并所有组件的 CSS 到 index.css
    ],
  },

  // ========================================
  // 配置 5: CJS 入口文件生成
  // ========================================
  // 生成 dist/lib/index.js（仅 1KB）
  // 该文件只重新导出各个组件，不包含实际代码
  {
    input: "packages/index.js", // 入口文件
    output: {
      dir: "dist/lib", // 输出目录
      format: "cjs", // CommonJS 格式
      entryFileNames: "index.js", // 入口文件名
    },
    // 自定义外部依赖判断：将本地组件标记为外部依赖
    external: (id) => {
      // 如果是本地组件，标记为外部依赖（不打包）
      if (components.some((comp) => id.includes(`packages/${comp}`))) return true;
      // 其他依赖使用标准判断
      return isExternal(id);
    },
    plugins: [
      nodeResolve(), // 解析依赖
      commonjs(), // 转换 CommonJS
      vue(), // 编译 Vue 组件
      postcss({ extract: false, minimize: true }), // 不提取 CSS（因为组件各自有 CSS）
      generateIndexPlugin("lib"), // 生成 index.js 文件
      mergeCssPlugin(), // 合并所有组件的 CSS 到 index.css
    ],
  },
];
