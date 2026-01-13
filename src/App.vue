<template>
  <Home />
</template>

<script setup>
import Home from './components/Home.vue'
</script>

<style>
/* 这里可以放一些全局重置，但大部分工作由 Tailwind 完成 */
body {
  margin: 0;
  overflow: hidden; /* 防止 body 出现双重滚动条 */
}
</style>