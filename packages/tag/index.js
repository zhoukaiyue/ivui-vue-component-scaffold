import TagComponent from "./Tag.vue";

TagComponent.install = (app) => {
  app.component("Vui3Tag", TagComponent);
};

// Tag：需 app.use(Tag) 后才可用 <vui3-tag>
// Vui3Tag：直接 import 即可用 <vui3-tag>，无需注册
export { TagComponent as Tag, TagComponent as Vui3Tag };
