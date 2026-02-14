<template>
  <span class="vui3-tag" :class="`vui3-tag--${type}`" @click="onClick">
    <slot>{{ text }}</slot>
  </span>
</template>

<script setup>
defineProps({
  /** 展示文字 */
  text: { type: String, default: "" },
  /** 类型：default / primary / success */
  type: { type: String, default: "default" },
});

const emit = defineEmits(["click"]);

const onClick = (e) => emit("click", e);

defineOptions({ name: "Vui3Tag" });
</script>

<style scoped>
.vui3-tag {
  display: inline-block;
  padding: 2px 8px;
  font-size: 12px;
  border-radius: 4px;
  cursor: pointer;
}

.vui3-tag--default {
  background: #f0f0f0;
  color: #333;
}

.vui3-tag--primary {
  background: #1989fa;
  color: #fff;
}

.vui3-tag--success {
  background: #07c160;
  color: #fff;
}
</style>
