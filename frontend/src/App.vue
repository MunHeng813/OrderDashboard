<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import AuthPanel from './components/AuthPanel.vue';
import OrdersDashboard from './components/OrdersDashboard.vue';
import { AUTH_EXPIRED_EVENT } from './api/http';
import { useAuthStore } from './stores/auth.store';

const authStore = useAuthStore();

const handleSessionExpired = (): void => {
  authStore.expireSession();
};

onMounted(() => {
  window.addEventListener(AUTH_EXPIRED_EVENT, handleSessionExpired);
});

onUnmounted(() => {
  window.removeEventListener(AUTH_EXPIRED_EVENT, handleSessionExpired);
});
</script>

<template>
  <main class="app">
    <h1>Production Order Dashboard</h1>
    <AuthPanel v-if="!authStore.isAuthenticated" />
    <OrdersDashboard v-else />
  </main>
</template>