// 自动导入所有 demo 组件
const demos = import.meta.glob("../../demos/**/*.vue", { eager: true });

// 将文件名转换为组件名（PascalCase）
// card-demo.vue -> CardDemo
// card.vue -> CardDemo
// button/basic.vue -> ButtonBasicDemo
// button/color.vue -> ButtonColorDemo
function getComponentName(path) {
  // 移除路径前缀和后缀
  let name = path.replace("../../demos/", "").replace(/\.vue$/, "");

  // 处理文件夹结构：button/basic -> button-basic
  name = name.replace(/\//g, "-");

  // 转换为 PascalCase
  const componentName = name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");

  // 统一添加 Demo 后缀（无论原文件名是什么）
  return componentName + "Demo";
}

// 注册所有 demo 组件
export function registerDemos(app) {
  Object.keys(demos).forEach((path) => {
    const component = demos[path].default;
    // 优先使用组件内部定义的 name，如果没有则从文件名推导
    const componentName = component.name || getComponentName(path);
    app.component(componentName, component);
  });
}
