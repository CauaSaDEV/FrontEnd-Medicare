<template>
  <div class="login-page">
    <div class="card shadow-sm login-card">
      <div class="card-body p-4">
        <div class="text-center mb-4">
          <div class="login-icon mb-2">
            <i class="bi bi-heart-pulse"></i>
          </div>
          <h1 class="h4 mb-0">MediCare Clinic</h1>
          <p class="text-muted small">Acesse sua conta</p>
        </div>

        <BaseAlert :message="error" type="error" />

        <form @submit.prevent="handleLogin">
          <div class="mb-3">
            <label class="form-label">E-mail</label>
            <input
              v-model="credentials.email"
              type="email"
              class="form-control"
              placeholder="seu@email.com"
              required
            />
          </div>

          <div class="mb-4">
            <label class="form-label">Senha</label>
            <input
              v-model="credentials.senha"
              type="password"
              class="form-control"
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" class="btn btn-primary w-100" :disabled="loading">
            <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
            {{ loading ? 'Entrando...' : 'Entrar' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
<script setup>
import BaseAlert from '@/components/BaseAlert.vue';
import { reactive, ref } from 'vue'
import { useStore } from "vuex";
import { useRouter } from "vue-router";

const store = useStore()
const router = useRouter()

const loading = ref(false)
const error = ref('')

const credentials = reactive({
    email:'',
    senha:'',
})

async function handleLogin() {
    loading.value = true
    error.value = ''

    const result = await store.dispatch('auth/login', credentials)
    if (result.success){
        router.push('/dashboard')
    } else {
        error.value = result.message
    }

    loading.value = false
    
}
</script>
<style scoped>
.login-page {
  min-height: 100vh;
  background: #f5f5f5;
  display: flex;
  justify-content: center;
  align-items: center;
}
.login-card {
  width: 100%;
  max-width: 380px;
  border: none;
}
.login-icon {
  width: 56px;
  height: 56px;
  background: #e7f1ff;
  color: #0d6efd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  margin: 0 auto;
}
</style>