<template>
  <div class="tag-demo">
    <div class="tag-demo__row">
      <vui3-tag text="默认" />
      <vui3-tag text="主要" type="primary" />
      <vui3-tag text="成功" type="success" />
    </div>
    <div class="tag-demo__row">
      <vui3-tag @click="onClick">插槽内容</vui3-tag>
    </div>
  </div>
</template>

<script setup>
import { Vui3Tag } from "@ivui/vue-component-scaffold";

defineOptions({ name: "TagDemo" });

const onClick = () => console.log("tag clicked");
</script>

<style scoped>
.tag-demo {
  padding: 20px;
}
.tag-demo__row {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}
</style>
