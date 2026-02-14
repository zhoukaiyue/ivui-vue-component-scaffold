<template>
  <div class="component-page">
    <div class="component-page-left">
      <slot name="doc" />
    </div>
    <div class="component-page-right">
      <Simulator :component="componentName">
        <slot name="demo" />
      </Simulator>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import Simulator from "./Simulator.vue";

const props = defineProps({
  component: {
    type: String,
    default: "",
  },
});

const slots = defineSlots();

// 从插槽中提取组件名
const componentName = computed(() => {
  if (props.component) {
    return props.component;
  }

  const demoSlot = slots.demo;
  if (demoSlot) {
    try {
      const vnodes = demoSlot();
      if (vnodes && vnodes.length > 0) {
        const firstVNode = Array.isArray(vnodes) ? vnodes[0] : vnodes;
        if (firstVNode && firstVNode.type && firstVNode.type.name) {
          return firstVNode.type.name;
        }
      }
    } catch (e) {
      // 忽略错误
    }
  }
  return "";
});
</script>
