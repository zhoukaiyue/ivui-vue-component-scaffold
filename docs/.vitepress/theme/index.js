// 引入 VitePress 的默认主题
import DefaultTheme from "vitepress/theme";
// 预览容器
import Simulator from "./containers/Simulator.vue";
import DemoContainer from "./containers/DemoContainer.vue";
// 容器里面的内容（demo 注册逻辑）
import { registerDemos } from "./content/demos.js";
// 样式
import "./styles/preview.css";
import "./styles/intro-hero.css";
// 触摸模拟（桌面端调试手势类组件）
import "@vant/touch-emulator";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // 注册预览容器组件
    app.component("Simulator", Simulator);
    app.component("DemoContainer", DemoContainer);

    // 注册所有 demo 组件（容器里面的内容）
    registerDemos(app);
  },
};
