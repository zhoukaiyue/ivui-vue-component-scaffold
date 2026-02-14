/// <reference types="vite/client" />
import { createApp, h } from "vue";
import Vui3 from "../../packages";
import "@vant/touch-emulator";

// 从 URL 参数获取要渲染的组件名
const urlParams = new URLSearchParams(window.location.search);
const componentName = urlParams.get("component");

// 动态导入所有 demo 组件
/** @type {Record<string, { default: any }>} */
const demos = import.meta.glob("../demos/**/*.vue", { eager: true });

// 获取组件
function getComponent(name) {
  for (const path in demos) {
    const component = demos[path].default;
    if (component.name === name || getComponentNameFromPath(path) === name) {
      return component;
    }
  }
  return null;
}

function getComponentNameFromPath(path) {
  let name = path.replace("../demos/", "").replace(/\.vue$/, "");
  name = name.replace(/\//g, "-");
  const componentName = name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
  return componentName + "Demo";
}

// 库组件名称 fallback：packages/tag/Tag.vue -> TagDemo
// 创建 Vue 应用
const app = createApp({
  setup() {
    // 检查组件名是否提供
    if (!componentName) {
      return () => {
        return h(
          "div",
          {
            style: "padding: 40px 20px; text-align: center; color: #666;",
          },
          [
            h("h3", { style: "margin: 0 0 12px; color: #f56c6c;" }, "组件名未指定"),
            h("p", { style: "margin: 0; line-height: 1.6;" }, [
              "请在文档中使用 ",
              h(
                "code",
                { style: "padding: 2px 6px; background: #f5f5f5; border-radius: 3px;" },
                '<DemoContainer component="ComponentName">',
              ),
              " 并传递 component prop",
            ]),
          ],
        );
      };
    }

    const Component = getComponent(componentName);

    if (!Component) {
      return () => {
        return h(
          "div",
          {
            style: "padding: 40px 20px; text-align: center; color: #666;",
          },
          [
            h(
              "h3",
              { style: "margin: 0 0 12px; color: #f56c6c;" },
              `组件 "${componentName}" 未找到`,
            ),
            h("p", { style: "margin: 0 0 8px; line-height: 1.6;" }, "可能的原因："),
            h(
              "ul",
              { style: "margin: 0; padding-left: 20px; text-align: left; display: inline-block;" },
              [
                h("li", "Demo 组件未在 docs/demos/ 目录下创建"),
                h("li", "Demo 组件未定义组件名（defineOptions）"),
                h("li", "组件名与传递的 component prop 不一致"),
              ],
            ),
          ],
        );
      };
    }

    return () => {
      return h(Component);
    };
  },
});

// 使用组件库（自动注册所有 packages 下的组件）
app.use(Vui3);

// 注册所有 demo 组件
Object.keys(demos).forEach((path) => {
  const component = demos[path].default;
  const componentName = component.name || getComponentNameFromPath(path);
  app.component(componentName, component);
});

// 挂载应用
app.mount("#app");
