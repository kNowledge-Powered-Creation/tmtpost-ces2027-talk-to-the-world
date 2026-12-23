<script setup lang="ts">
/**
 * 嘉宾详情路由 `/speaker/:name`（中文）与 `/en/speaker/:name`（英文）。
 *
 * 语言前缀由 i18n 路由机制统一加在路径前，页面实现与语言无关；
 * 首屏由服务端直出嘉宾姓名、职务与头像（见 `SpeakerDetailContract`）。
 */
import SpeakerView from '~/views/SpeakerView.vue'
</script>

<template>
  <SpeakerView />
</template>
