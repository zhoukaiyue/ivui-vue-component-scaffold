<template>
  <div class="simulator-container">
    <div class="simulator-phone">
      <div class="phone-status-bar">
        <span>{{ currentTime }}</span>
        <div class="camera"></div>
        <div class="status-actions">
          <DeviceQrPreview :url="devicePreviewUrl" />
          <span class="battery">🔋</span>
        </div>
      </div>
      <div class="simulator-content">
        <iframe class="simulator-iframe" :src="previewUrl" frameborder="0"></iframe>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import DeviceQrPreview from "./DeviceQrPreview.vue";

const props = defineProps({
  component: {
    type: String,
    default: "",
  },
});

const currentTime = ref("");

// 组件名，用于构建预览 URL
const componentName = computed(() => {
  if (!props.component) {
    console.warn("[Simulator] 组件名未指定，请在 DemoContainer 中传递 component prop");
  }
  return props.component || "";
});

// 预览页面 URL
const previewUrl = computed(() => {
  const component = componentName.value;

  // 开发：保持现有体验（preview 本地 6066）
  if (import.meta?.env?.DEV) {
    const host =
      typeof window !== "undefined" && window.location && window.location.hostname
        ? window.location.hostname
        : "127.0.0.1";
    return `http://${host}:6066/?component=${component}`;
  }

  // 生产/测试：来自 VitePress 配置注入的 PREVIEW_ENTRY（例如 /mobile/ 或 https://xx/mobile/）
  const entry = (typeof __PREVIEW_ENTRY__ === "string" ? __PREVIEW_ENTRY__ : "").trim();
  if (!entry) {
    // 没配置就退回同域 /mobile/
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/mobile/?component=${component}`;
  }

  // entry 可能是相对路径（/mobile/）或完整 URL（https://xx/mobile/）
  if (entry.startsWith("http://") || entry.startsWith("https://")) {
    return `${entry.replace(/\/+$/, "")}/?component=${component}`;
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const path = entry.startsWith("/") ? entry : `/${entry}`;
  const normalizedPath = path.endsWith("/") ? path : `${path}/`;
  return `${origin}${normalizedPath}?component=${component}`;
});

// 真机扫码预览 URL（尽量使用当前页面的 hostname，避免 localhost/127.0.0.1 扫码不可达）
const devicePreviewUrl = computed(() => {
  const raw = (previewUrl.value || "").trim();
  if (!raw) return "";
  if (typeof window === "undefined") return raw;

  try {
    const url = new URL(raw, window.location.href);
    const currentHost = window.location.hostname;
    if (
      (url.hostname === "127.0.0.1" || url.hostname === "localhost") &&
      currentHost &&
      currentHost !== "127.0.0.1" &&
      currentHost !== "localhost"
    ) {
      url.hostname = currentHost;
    }
    return url.toString();
  } catch (e) {
    return raw;
  }
});

const updateTime = () => {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  currentTime.value = `${hours}:${minutes}`;
};

let timer = null;

onMounted(() => {
  updateTime();
  timer = setInterval(updateTime, 60000);
});

onUnmounted(() => {
  if (timer) {
    clearInterval(timer);
  }
});
</script>

<style scoped>
.simulator-phone {
  width: 375px;
  height: min(667px, calc(100vh - 140px));
  background: #f7f8fa;
  border: 12px solid #333;
  border-radius: 40px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.phone-status-bar {
  height: 30px;
  background: #333;
  color: white;
  font-size: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  flex-shrink: 0;
  z-index: 1;
}

.status-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.battery {
  line-height: 1;
}

.camera {
  width: 50px;
  height: 8px;
  background: #1a1a1a;
  border-radius: 10px;
}

.simulator-content {
  flex: 1;
  overflow: hidden;
  background: #fff;
  position: relative;
}

.simulator-iframe {
  width: 100%;
  height: 100%;
  border: none;
  display: block;
}

/* 隐藏模拟器内部的滚动条 */
.simulator-content::-webkit-scrollbar {
  display: none;
}
</style>
