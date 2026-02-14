<template>
  <div class="device-qr">
    <button class="device-qr-btn" type="button" @click="toggle">真机预览</button>

    <div v-if="open" class="device-qr-mask" @click.self="open = false">
      <div class="device-qr-card">
        <div class="device-qr-header">
          <div class="device-qr-title">{{ title }}</div>
          <button class="device-qr-close" type="button" @click="open = false">×</button>
        </div>

        <div class="device-qr-body">
          <div class="device-qr-code">
            <img
              v-if="dataUrl"
              :src="dataUrl"
              :width="size"
              :height="size"
              alt="real-device-preview-qrcode"
            />
            <div v-else class="device-qr-placeholder">
              {{ errorText || "二维码生成中…" }}
            </div>
          </div>

          <div class="device-qr-url" :title="url">{{ url }}</div>

          <div class="device-qr-actions">
            <button class="device-qr-link device-qr-link-btn" type="button" @click="copyUrl">
              {{ copied ? "已复制" : "复制链接" }}
            </button>
            <a class="device-qr-link" :href="url" target="_blank" rel="noreferrer">新窗口打开</a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watchEffect } from "vue";
import QRCode from "qrcode";

const props = defineProps({
  url: { type: String, default: "" },
  title: { type: String, default: "真机扫码预览" },
  size: { type: Number, default: 220 },
  errorCorrectionLevel: { type: String, default: "M" }, // L/M/Q/H
});

const open = ref(false);
const dataUrl = ref("");
const errorText = ref("");
const copied = ref(false);

const toggle = () => {
  if (!props.url) return;
  open.value = !open.value;
};

watchEffect(async () => {
  const u = (props.url || "").trim();
  dataUrl.value = "";
  errorText.value = "";
  copied.value = false;

  if (!u) return;
  try {
    dataUrl.value = await QRCode.toDataURL(u, {
      width: props.size,
      margin: 1,
      errorCorrectionLevel: props.errorCorrectionLevel,
    });
  } catch (e) {
    errorText.value = e?.message ? String(e.message) : String(e);
  }
});

const copyUrl = async () => {
  const u = (props.url || "").trim();
  if (!u) return;

  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(u);
    } else {
      // fallback
      const textarea = document.createElement("textarea");
      textarea.value = u;
      textarea.setAttribute("readonly", "readonly");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    copied.value = true;
    setTimeout(() => (copied.value = false), 1200);
  } catch (e) {
    copied.value = false;
    errorText.value = "复制失败，请手动复制链接。";
  }
};
</script>

<style scoped>
.device-qr {
  display: inline-flex;
  align-items: center;
}

.device-qr-btn {
  height: 20px;
  padding: 0 8px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  cursor: pointer;
  font-size: 12px;
  line-height: 18px;
}

.device-qr-btn:hover {
  background: rgba(255, 255, 255, 0.16);
}

.device-qr-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.device-qr-card {
  width: min(92vw, 360px);
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
  overflow: hidden;
}

.device-qr-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 12px;
  border-bottom: 1px solid #eee;
}

.device-qr-title {
  font-size: 14px;
  font-weight: 600;
  color: #111;
}

.device-qr-close {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 22px;
  line-height: 28px;
  color: #666;
}

.device-qr-body {
  padding: 12px;
}

.device-qr-code {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 0;
}

.device-qr-placeholder {
  width: 220px;
  height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f6f7f9;
  color: #666;
  border-radius: 8px;
  text-align: center;
  padding: 12px;
  font-size: 12px;
}

.device-qr-url {
  margin-top: 8px;
  font-size: 12px;
  color: #333;
  word-break: break-all;
  background: #f6f7f9;
  padding: 8px;
  border-radius: 8px;
}

.device-qr-actions {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-top: 10px;
}

.device-qr-link {
  font-size: 12px;
  color: #3e6ff5;
  text-decoration: none;
}

.device-qr-link-btn {
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 0;
}
</style>
