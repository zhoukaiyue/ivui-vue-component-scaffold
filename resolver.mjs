/**
 * unplugin-vue-components 解析器
 * 配置后可实现：import { Tag } from '@ivui/vue-component-scaffold' + <vui3-tag>
 *
 * @see https://github.com/unplugin/unplugin-vue-components
 *
 * 使用方式（vite.config.js）：
 * ```js
 * import Components from 'unplugin-vue-components/vite'
 * import { Vui3Resolver } from '@ivui/vue-component-scaffold/resolver'
 *
 * export default {
 *   plugins: [
 *     Components({
 *       resolvers: [Vui3Resolver()],
 *     }),
 *   ],
 * }
 * ```
 */

function kebabCase(str) {
  return str
    .replace(/([A-Z])/g, "-$1")
    .toLowerCase()
    .replace(/^-/, "");
}

function toPascalCase(str) {
  return str
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

/**
 * Vui3* -> es/[component]，自动推断，新增组件无需改 resolver
 *
 * @param {{ importStyle?: boolean }} [options]
 * @returns {import('unplugin-vue-components').ComponentResolver}
 */
export function Vui3Resolver(options = {}) {
  const { importStyle = true } = options;

  return {
    type: "component",
    resolve: (name) => {
      if (!name.startsWith("Vui3")) return;

      const partialName = name.slice(4);
      const dirName = kebabCase(partialName);

      const stylePath = importStyle
        ? `@ivui/vue-component-scaffold/es/${dirName}/style.css`
        : undefined;

      return {
        name: toPascalCase(dirName),
        from: `@ivui/vue-component-scaffold/es/${dirName}`,
        sideEffects: stylePath,
      };
    },
  };
}
