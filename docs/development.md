---
title: 参与开发
prev: false
next: false
---

# 参与开发

本文档面向**参与本脚手架开发**的开发者，指导如何从零开始为本项目新增/维护组件，涵盖从源码编写到文档发布的完整流程。

::: tip 核心原则
遵循 **Vue 3 组合式 API** 标准，保持组件的**单一职责**与**高可维护性**。
:::

---

## 📋 开发流程概览

```
1. 创建组件源码 (packages/)
   ├── 创建组件目录（kebab-case）
   ├── 编写组件代码（PascalCase）
   ├── 创建导出文件（index.js）
   └── 在统一入口中导出（packages/index.js）

2. 创建 Demo 组件 (docs/demos/)
   ├── 创建 demo 文件（{component-name}-demo.vue）
   ├── 定义组件名（{ComponentName}Demo）
   └── 编写演示代码

3. 创建文档 (docs/components/)
   ├── 创建文档文件（{component-name}-demo.md）
   ├── 编写使用说明
   └── 添加代码示例

4. 配置侧边栏 (docs/.vitepress/config.js)
   └── 添加导航链接

5. 测试和优化
   ├── 本地测试
   ├── 移动端测试
   └── 代码优化
```

---

## 📝 组件命名规则

### 目录和文件命名

| 类型            | 命名规范                | 示例           |
| --------------- | ----------------------- | -------------- |
| **组件目录**    | kebab-case              | `tag`          |
| **组件文件**    | PascalCase              | `Tag.vue`      |
| **Demo 文件**   | kebab-case + `-demo`    | `tag-demo.vue` |
| **Demo 组件名** | PascalCase + `Demo`     | `TagDemo`      |
| **文档文件**    | kebab-case + `-demo.md` | `tag-demo.md`  |

### 组件内部命名（Vue 3 版本）

| 类型          | 命名规范                                   | 示例                            |
| ------------- | ------------------------------------------ | ------------------------------- |
| **组件名**    | `Vui3` + PascalCase（模板用 `<vui3-tag>`） | `Vui3Tag`                       |
| **CSS Class** | `vui3-` + kebab-case + BEM                 | `vui3-tag`、`vui3-tag--primary` |
| **CSS 变量**  | `--vui3-` + kebab-case                     | `--vui3-tag-bg`                 |

**BEM 规范示例**：

```css
/* 块（Block） */
.vui3-tag {
}

/* 元素（Element） */
.vui3-tag__text {
}

/* 修饰符（Modifier） */
.vui3-tag--primary {
}
.vui3-tag--success {
}
```

::: warning 重要
所有组件必须遵循命名规范，确保：

- 组件名使用 `Vui3` 前缀（模板用 `<vui3-tag>`）
- CSS Class 使用 `vui3-` 前缀
- CSS 变量使用 `--vui3-` 前缀
- 样式使用 `scoped` 避免全局污染
  :::

---

## 🚀 详细开发步骤

### 第一步：创建组件源码

#### 1.1 创建组件目录

在 `packages/` 目录下创建组件文件夹，使用 **kebab-case** 命名：

```bash
packages/
└── button/              # 组件目录（kebab-case）
    ├── index.js         # 组件导出文件
    └── Button.vue       # 组件源码（PascalCase）
```

#### 1.2 编写组件代码

创建 `Button.vue` 文件，使用 `<script setup>` 语法：

```vue
<template>
  <button
    :class="['vui3-button', `vui3-button--${type}`, `vui3-button--${size}`]"
    :disabled="disabled"
    @click="handleClick"
  >
    <slot />
  </button>
</template>

<script setup>
import { defineOptions } from "vue";

// 定义组件名（Vui3 前缀，模板用 <vui3-button>）
defineOptions({
  name: "Vui3Button",
});

// 定义 Props
const props = defineProps({
  type: {
    type: String,
    default: "default",
    validator: (value) => ["default", "primary", "success", "warning", "danger"].includes(value),
  },
  size: {
    type: String,
    default: "medium",
    validator: (value) => ["small", "medium", "large"].includes(value),
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

// 定义 Emits
const emit = defineEmits(["click"]);

// 事件处理
const handleClick = (event) => {
  if (!props.disabled) {
    emit("click", event);
  }
};
</script>

<style scoped>
.vui3-button {
  --vui3-button-bg: #fff;
  --vui3-button-color: #606266;
  --vui3-button-border: #dcdfe6;

  padding: 8px 16px;
  border: 1px solid var(--vui3-button-border);
  border-radius: 4px;
  background: var(--vui3-button-bg);
  color: var(--vui3-button-color);
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s;
}

.vui3-button:hover:not(:disabled) {
  color: #409eff;
  border-color: #409eff;
}

.vui3-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 类型样式 */
.vui3-button--primary {
  --vui3-button-bg: #409eff;
  --vui3-button-color: #fff;
  --vui3-button-border: #409eff;
}

/* 尺寸样式 */
.vui3-button--small {
  padding: 6px 12px;
  font-size: 12px;
}

.vui3-button--large {
  padding: 12px 24px;
  font-size: 16px;
}
</style>
```

**组件开发要点**：

- ✅ 使用 `<script setup>` 语法
- ✅ 使用 `defineOptions` 定义组件名（`Vui3` 前缀）
- ✅ Props 使用 `validator` 验证
- ✅ 事件命名使用 kebab-case
- ✅ 样式使用 `scoped` 避免污染
- ✅ CSS 变量使用 `--vui3-` 前缀
- ✅ CSS Class 使用 `vui3-` 前缀和 BEM 规范

#### 1.3 创建导出文件

创建 `index.js` 文件：

```javascript
import Button from "./Button.vue";

export { Button };
```

#### 1.4 在统一入口中导出

编辑 `packages/index.js`，添加新组件导出：

```javascript
import { Tag } from "./tag";
import { Button } from "./button"; // 新增

const components = [Tag, Button]; // 新增

const install = (app) => {
  components.forEach((comp) => {
    if (comp && comp.name) {
      app.component(comp.name, comp);
    }
  });
};

// 导出时使用 Vui3 前缀，保持命名规范一致性
export { Tag, Button }; // 新增
export default { install };
```

---

### 第二步：创建 Demo 组件

#### 2.1 创建 Demo 文件

在 `docs/demos/` 目录下创建 demo 文件，命名使用 **kebab-case + `-demo`**：

**简单组件**：直接创建文件

```bash
docs/demos/
└── button-demo.vue
```

**复杂组件**：创建文件夹，包含多个 demo

```bash
docs/demos/
└── button/
    ├── basic.vue      # 基础用法 → ButtonBasicDemo
    ├── type.vue       # 不同类型 → ButtonTypeDemo
    ├── size.vue       # 不同尺寸 → ButtonSizeDemo
    └── disabled.vue   # 禁用状态 → ButtonDisabledDemo
```

#### 2.2 编写 Demo 代码

创建 `button-demo.vue`：

```vue
<template>
  <div class="button-demo">
    <h3>基础用法</h3>
    <vui3-button>默认按钮</vui3-button>
    <Vui3Button type="primary">主要按钮</vui3-button>
    <Vui3Button type="success">成功按钮</vui3-button>

    <h3>不同尺寸</h3>
    <Vui3Button size="small">小按钮</vui3-button>
    <Vui3Button size="medium">中等按钮</vui3-button>
    <Vui3Button size="large">大按钮</vui3-button>

    <h3>禁用状态</h3>
    <Vui3Button disabled>禁用按钮</vui3-button>
    <Vui3Button type="primary" disabled>禁用主要按钮</vui3-button>

    <h3>点击事件</h3>
    <Vui3Button @click="handleClick">点击我</vui3-button>
  </div>
</template>

<script setup>
import { defineOptions } from "vue";
import { Button } from "@ivui/vue-component-scaffold"; // 使用包名导入，遵循 Vui3 前缀

// 定义组件名（用于在文档中引用）
defineOptions({
  name: "ButtonDemo", // PascalCase + Demo
});

// 事件处理
const handleClick = () => {
  alert("按钮被点击了！");
};
</script>

<style scoped>
.vui3-button-demo h3 {
  margin: 20px 0 10px;
  font-size: 16px;
  font-weight: 600;
}

.vui3-button-demo > * {
  margin-right: 10px;
  margin-bottom: 10px;
}
</style>
```

**Demo 开发要点**：

- ✅ 使用包名 `@ivui/vue-component-scaffold` 导入
- ✅ 使用 `defineOptions` 定义组件名（`{ComponentName}Demo`）
- ✅ 展示多种用法和配置
- ✅ 包含交互示例
- ✅ 样式使用 `scoped`
- ✅ Demo 中的样式类名也应使用 `vui3-` 前缀，保持命名规范一致

---

### 第三步：创建文档

#### 3.1 创建文档文件

在 `docs/components/` 目录下创建文档文件，命名使用 **kebab-case + `-demo.md`**：

```bash
docs/components/
└── button-demo.md
```

#### 3.2 编写文档内容

创建 `button-demo.md`：

````markdown
# 按钮 Button

按钮用于触发一个操作。

<DemoContainer component="ButtonDemo">

<template #doc>

## 引入方式

```javascript
import { Button } from "@ivui/vue-component-scaffold";
```

## 基础用法

使用 `type` 属性来定义按钮的样式。

## API

### Props

| 参数     | 说明     | 类型    | 可选值                                         | 默认值  |
| -------- | -------- | ------- | ---------------------------------------------- | ------- |
| type     | 按钮类型 | string  | default / primary / success / warning / danger | default |
| size     | 按钮尺寸 | string  | small / medium / large                         | medium  |
| disabled | 是否禁用 | boolean | —                                              | false   |

### Events

| 事件名 | 说明           | 回调参数            |
| ------ | -------------- | ------------------- |
| click  | 点击按钮时触发 | (event: MouseEvent) |

### Slots

| 插槽名  | 说明     |
| ------- | -------- |
| default | 按钮内容 |

## 示例代码

### 基础用法

```vue
<template>
  <vui3-button>默认按钮</vui3-button>
  <Vui3Button type="primary">主要按钮</vui3-button>
</template>

<script setup>
import { Button } from "@ivui/vue-component-scaffold";
</script>
```

### 不同尺寸

```vue
<template>
  <Vui3Button size="small">小按钮</vui3-button>
  <Vui3Button size="medium">中等按钮</vui3-button>
  <Vui3Button size="large">大按钮</vui3-button>
</template>
```

</template>

<template #demo>
<ButtonDemo />
</template>

</DemoContainer>
````

**文档编写要点**：

- ✅ 使用 `DemoContainer` 实现左右布局
- ✅ 传递 `component` prop 指定组件名
- ✅ 包含完整的 API 文档（Props、Events、Slots）
- ✅ 提供代码示例
- ✅ 使用标准 Markdown 语法

---

### 第四步：配置侧边栏

编辑 `docs/.vitepress/config.js`，添加导航链接：

```javascript
export default {
  // ... 其他配置
  themeConfig: {
    sidebar: [
      {
        text: "组件",
        items: [
          { text: "标签", link: "/components/tag-demo" },
          { text: "按钮", link: "/components/button-demo" }, // 新增
        ],
      },
      {
        text: "开发指南",
        items: [{ text: "组件开发指南", link: "/development" }],
      },
    ],
  },
};
```

---

## 📁 开发组件需要更新的文件清单

开发一个新组件时，需要创建或更新以下文件：

### 必须创建的文件

| 文件路径                                        | 说明         | 命名规范                |
| ----------------------------------------------- | ------------ | ----------------------- |
| `packages/{component-name}/index.js`            | 组件导出文件 | kebab-case              |
| `packages/{component-name}/{ComponentName}.vue` | 组件源码     | PascalCase              |
| `docs/demos/{component-name}-demo.vue`          | Demo 组件    | kebab-case + `-demo`    |
| `docs/components/{component-name}-demo.md`      | 组件文档     | kebab-case + `-demo.md` |

### 必须更新的文件

| 文件路径                    | 更新内容                                                         |
| --------------------------- | ---------------------------------------------------------------- |
| `packages/index.js`         | 添加组件导出：`export { ComponentName } from './component-name'` |
| `docs/.vitepress/config.js` | 在侧边栏中添加导航链接                                           |

### 文件命名示例

以 `Button` 组件为例：

```
packages/
└── button/                    # kebab-case
    ├── index.js
    └── Button.vue             # PascalCase

docs/
├── demos/
│   └── button-demo.vue        # kebab-case + -demo
└── components/
    └── button-demo.md         # kebab-case + -demo.md
```

---

## ✅ 开发检查清单

完成组件开发后，请检查以下事项：

### 组件源码

- [ ] 组件目录使用 kebab-case 命名
- [ ] 组件文件使用 PascalCase 命名
- [ ] 组件名与导出名一致（`defineOptions`）
- [ ] CSS Class 使用 `vui3-` 前缀和 BEM 规范
- [ ] CSS 变量使用 `--vui3-` 前缀
- [ ] Props 有完整的类型定义和验证
- [ ] 事件命名使用 kebab-case
- [ ] 样式使用 `scoped`，避免污染
- [ ] 在 `packages/index.js` 中导出

### Demo 组件

- [ ] 使用包名 `@ivui/vue-component-scaffold` 导入
- [ ] 定义了组件名（`defineOptions`，格式：`{ComponentName}Demo`）
- [ ] 展示了主要用法
- [ ] 包含交互示例
- [ ] 样式不影响其他组件

### 文档

- [ ] 文档文件名使用 kebab-case + `-demo.md`
- [ ] 文档内容完整清晰
- [ ] 包含引入方式说明
- [ ] API 文档完整（Props、Events、Slots）
- [ ] 提供代码示例
- [ ] 使用 `DemoContainer` 并传递 `component` prop
- [ ] 预览正常显示

### 配置

- [ ] 在 `docs/.vitepress/config.js` 中添加侧边栏链接
- [ ] 链接路径与文档文件路径一致

### 测试

- [ ] 本地开发环境测试通过
- [ ] 所有 Props 测试通过
- [ ] 所有事件测试通过
- [ ] 移动端预览正常
- [ ] 样式在不同尺寸下正常
- [ ] 无控制台错误

---

## 🔧 测试和优化

### 本地测试

1. **启动开发服务器**：

   ```bash
   npm run dev
   ```

2. **启动预览服务器**（另一个终端）：

   ```bash
   npm run dev:preview
   ```

3. **访问文档**：
   - 打开浏览器访问 `http://127.0.0.1:6065`
   - 导航到新组件页面
   - 检查文档显示是否正确
   - 测试右侧预览区域

### 功能测试

- ✅ 测试所有 props 的不同值
- ✅ 验证 props 验证器是否正常工作
- ✅ 检查默认值是否正确
- ✅ 测试所有事件是否正常触发
- ✅ 验证事件参数是否正确传递

### 移动端测试

- ✅ 使用浏览器开发者工具切换到移动设备模式
- ✅ 测试不同屏幕尺寸
- ✅ 检查触摸交互
- ✅ 在真实移动设备上测试

---

## ❓ 常见问题

### Q: Demo 组件没有自动注册？

**A:** 检查以下几点：

1. 文件是否在 `docs/demos/` 目录下
2. 文件扩展名是否为 `.vue`
3. 是否定义了组件名（`defineOptions`）
4. 组件名格式是否正确（`{ComponentName}Demo`）
5. 重启开发服务器

### Q: 组件样式不生效？

**A:** 检查以下几点：

1. 样式是否使用了 `scoped`
2. CSS Class 是否使用了 `vui3-` 前缀
3. CSS 选择器是否正确
4. 是否有样式冲突
5. 浏览器开发者工具检查样式是否加载

### Q: 预览区域不显示？

**A:** 检查以下几点：

1. Demo 组件是否正确注册
2. 文档中使用的组件名是否正确
3. 是否在 `<template #demo>` 中使用
4. `DemoContainer` 是否传递了 `component` prop
5. 浏览器控制台是否有错误

### Q: 组件名冲突？

**A:** 确保：

1. 组件名使用 `Vui3` 前缀
2. CSS Class 使用 `vui3-` 前缀
3. 所有样式使用 `scoped`

---

## 📚 完整示例

### 示例：开发一个 Button 组件

#### 1. 创建组件源码

**packages/button/Button.vue**：

```vue
<template>
  <button :class="['vui3-button', `vui3-button--${type}`]">
    <slot />
  </button>
</template>

<script setup>
defineOptions({
  name: "Button",
});

const props = defineProps({
  type: {
    type: String,
    default: "default",
    validator: (v) => ["default", "primary"].includes(v),
  },
});
</script>

<style scoped>
.vui3-button {
  padding: 8px 16px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
}
</style>
```

**packages/button/index.js**：

```javascript
import Button from "./Button.vue";

export { Button };
```

**packages/index.js**：

```javascript
import { Button } from "./button";
// ... 其他导入
export { Vui3Button };
```

#### 2. 创建 Demo

**docs/demos/button-demo.vue**：

```vue
<template>
  <Vui3Button type="primary">主要按钮</vui3-button>
</template>

<script setup>
import { defineOptions } from "vue";
import { Button } from "@ivui/vue-component-scaffold";

defineOptions({
  name: "ButtonDemo",
});
</script>
```

#### 3. 创建文档

**docs/components/button-demo.md**：

````markdown
# 按钮 Button

<DemoContainer component="ButtonDemo">
<template #doc>
## 引入方式
```javascript
import { Button } from '@ivui/vue-component-scaffold'
```
</template>
<template #demo>
  <ButtonDemo />
</template>
</DemoContainer>
````

#### 4. 配置侧边栏

**docs/.vitepress/config.js**：

```javascript
sidebar: [
  {
    text: "组件",
    items: [{ text: "按钮", link: "/components/button-demo" }],
  },
];
```

---

## 🎯 下一步

完成组件开发后，可以：

1. **构建组件库**：运行 `npm run build:lib` 构建组件库
2. **更新文档**：确保所有文档完整准确
3. **收集反馈**：让团队成员测试并提供反馈
4. **持续优化**：根据使用反馈持续改进组件

---

**提示**：开发过程中遇到问题，可以参考现有组件的实现（如 `Tag`）或查看命名规范文档。
