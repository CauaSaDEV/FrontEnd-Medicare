<template>
  <Navbar @toggle-menu="abrirMenu" />

  <div class="d-flex">
    <Sidebar v-if="menuAberto" />

    <main class="flex-grow-1 p-4">
      <router-view />
    </main>
  </div>
</template>
 
<script setup>

import { ref } from 'vue'
import Navbar from '@/components/Navbar.vue'
import Sidebar from '@/components/Sidebar.vue'

const menuAberto = ref(false)

function abrirMenu() {
  menuAberto.value = !menuAberto.value
}
</script>

<style scoped>
main {
  background-color: #f8f9fa;
  min-height: calc(100vh - 70px);
}
</style>