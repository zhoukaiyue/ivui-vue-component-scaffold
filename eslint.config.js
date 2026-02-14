/*
 * @Descripttion:
 * @version:
 * @Author: zhoukai
 * @Date: 2026-01-21 14:56:54
 * @LastEditors: zhoukai
 * @LastEditTime: 2026-01-28 16:50:02
 */
import js from "@eslint/js";
import vue from "eslint-plugin-vue";
import prettier from "eslint-config-prettier";

export default [
  // 全局忽略（构建产物/缓存等）
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/docs-dist/**",
      "docs/.vitepress/cache/**",
      "docs/.vitepress/dist/**",
      "docs/preview/dist/**",
      "package-lock.json",
    ],
  },

  // JS 基础推荐规则
  js.configs.recommended,

  // Vue 3 SFC 推荐规则（flat config）
  ...vue.configs["flat/recommended"],

  // 关闭与 Prettier 冲突的 ESLint 规则
  prettier,

  // 全局语言选项 / 全局变量
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        // 浏览器常用
        window: "readonly",
        document: "readonly",
        navigator: "readonly",
        location: "readonly",
        alert: "readonly",
        confirm: "readonly",
        prompt: "readonly",
        getComputedStyle: "readonly",
        requestAnimationFrame: "readonly",
        cancelAnimationFrame: "readonly",
        URLSearchParams: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        setInterval: "readonly",
        clearInterval: "readonly",
        console: "readonly",

        // Node 常用（构建/配置文件）
        process: "readonly",
        URL: "readonly",

        // Vue <script setup> 宏
        defineProps: "readonly",
        defineEmits: "readonly",
        defineExpose: "readonly",
        defineOptions: "readonly",
        withDefaults: "readonly",

        // docs/preview 注入的全局常量
        __PREVIEW_ENTRY__: "readonly",

        // 百度地图 JSAPI 全局变量
        BMapGL: "readonly",
      },
    },
    rules: {
      // 更贴近组件库/文档开发：允许 console
      "no-console": "off",
      // 未使用变量：允许以下划线开头的占位参数
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      // 文档 demo 里经常用单词组件名（Demo），这里不强制
      "vue/multi-word-component-names": "off",
    },
  },
];
