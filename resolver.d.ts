/**
 * unplugin-vue-components 解析器类型声明
 * 使用时需安装 unplugin-vue-components
 */
export interface Vui3ResolverOptions {
  /** 是否自动导入组件样式，默认 true */
  importStyle?: boolean;
}

/**
 * Vui3 组件库的 unplugin-vue-components 解析器
 * 配置后可在模板中直接使用 <vui3-tag> 等，无需手动 import
 */
export function Vui3Resolver(
  options?: Vui3ResolverOptions,
): import("unplugin-vue-components").ComponentResolver;
