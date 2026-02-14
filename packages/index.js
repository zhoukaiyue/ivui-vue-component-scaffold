import { Tag } from "./tag";

const components = [Tag];

const install = (app) => {
  components.forEach((comp) => {
    if (comp && comp.name) {
      app.component(comp.name, comp);
    }
  });
};

export { Tag, Vui3Tag } from "./tag";

export default { install };
