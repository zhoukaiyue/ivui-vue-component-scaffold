/*
 * @Descripttion:
 * @version:
 * @Author: zhoukai
 * @Date: 2026-01-15 20:53:32
 * @LastEditors: zhoukai
 * @LastEditTime: 2026-02-12 16:02:37
 */
import { fileURLToPath } from "url";
import { resolve } from "path";
import { loadEnv } from "vite";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

const mode = process.env.NODE_ENV === "production" ? "production" : "development";
const env = loadEnv(mode, process.cwd(), "");

const docsBase = (env.DOCS_BASE || "/").trim();
const docsOutDir = (env.DOCS_OUT_DIR || "").trim();
const previewEntry = (env.PREVIEW_ENTRY || "").trim();

const withBase = (p) => {
  const base = docsBase.endsWith("/") ? docsBase : `${docsBase}/`;
  const path = p.startsWith("/") ? p.slice(1) : p;
  return `${base}${path}`;
};

export default {
  base: docsBase,
  outDir: docsOutDir ? resolve(process.cwd(), docsOutDir) : "docs-dist",
  title: "Vue 组件库脚手架",
  description: "基于 @ivui/vui3 抽离的 Vue 3 组件库开发脚手架",
  head: [["link", { rel: "icon", href: withBase("logo.png") }]],
  vite: {
    server: {
      host: "0.0.0.0", // 允许局域网真机访问（配合扫码预览）
      port: 6065, // 在这里修改你想要的端口号
      strictPort: true, // 如果端口被占用直接报错，而不是自动尝试下一个可用端口
    },
    define: {
      // 让主题/组件运行时拿到 preview 入口（来自 .env.* 的 PREVIEW_ENTRY）
      __PREVIEW_ENTRY__: JSON.stringify(previewEntry),
    },
    resolve: {
      alias: {
        // 直接使用包名，在 VitePress 中指向本地 packages（使用时可改为自己的包名）
        "@ivui/vue-component-scaffold": resolve(__dirname, "../../packages"),
      },
    },
  },
  themeConfig: {
    logo: withBase("logo.png"),
    nav: [
      {
        text: "指南",
        link: "/",
        activeMatch:
          "^/($|quickstart|deploy|component-usage|local-testing|faq|how-to-write-component)",
      },
      { text: "组件", link: "/components/tag-demo", activeMatch: "^/components/" },
    ],
    search: {
      provider: "local",
    },
    sidebar: {
      "/": [
        { text: "介绍", link: "/" },
        { text: "快速上手", link: "/quickstart" },
        { text: "组件使用方式", link: "/component-usage" },
        { text: "本地测试组件库", link: "/local-testing" },
        { text: "文档部署", link: "/deploy" },
        {
          text: "参与开发",
          collapsed: false,
          items: [
            { text: "如何写一个组件", link: "/how-to-write-component" },
            { text: "常见问题", link: "/faq" },
          ],
        },
      ],
      "/quickstart": [
        { text: "介绍", link: "/" },
        { text: "快速上手", link: "/quickstart" },
        { text: "组件使用方式", link: "/component-usage" },
        { text: "本地测试组件库", link: "/local-testing" },
        { text: "文档部署", link: "/deploy" },
        {
          text: "参与开发",
          collapsed: false,
          items: [
            { text: "如何写一个组件", link: "/how-to-write-component" },
            { text: "常见问题", link: "/faq" },
          ],
        },
      ],
      "/deploy": [
        { text: "介绍", link: "/" },
        { text: "快速上手", link: "/quickstart" },
        { text: "组件使用方式", link: "/component-usage" },
        { text: "本地测试组件库", link: "/local-testing" },
        { text: "文档部署", link: "/deploy" },
        {
          text: "参与开发",
          collapsed: false,
          items: [
            { text: "如何写一个组件", link: "/how-to-write-component" },
            { text: "常见问题", link: "/faq" },
          ],
        },
      ],
      "/faq": [
        { text: "介绍", link: "/" },
        { text: "快速上手", link: "/quickstart" },
        { text: "组件使用方式", link: "/component-usage" },
        { text: "本地测试组件库", link: "/local-testing" },
        { text: "文档部署", link: "/deploy" },
        {
          text: "参与开发",
          collapsed: false,
          items: [
            { text: "如何写一个组件", link: "/how-to-write-component" },
            { text: "常见问题", link: "/faq" },
          ],
        },
      ],
      "/how-to-write-component": [
        { text: "介绍", link: "/" },
        { text: "快速上手", link: "/quickstart" },
        { text: "组件使用方式", link: "/component-usage" },
        { text: "本地测试组件库", link: "/local-testing" },
        { text: "文档部署", link: "/deploy" },
        {
          text: "参与开发",
          collapsed: false,
          items: [
            { text: "如何写一个组件", link: "/how-to-write-component" },
            { text: "常见问题", link: "/faq" },
          ],
        },
      ],
      "/components/": [
        {
          text: "基础组件",
          collapsed: false,
          items: [{ text: "Tag 标签", link: "/components/tag-demo" }],
        },
      ],
    },
  },
};
