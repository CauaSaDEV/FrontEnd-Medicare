<template>
  <div class="container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-0">Olá, {{ user?.nome }}</h1>
        <p class="text-muted">Perfil: {{ perfilFormatado }}</p>
      </div>
      <button class="btn btn-outline-danger" @click="handleLogout">Sair</button>
    </div>

    <div class="row g-3">
      <div class="col-md-3" v-if="podeVer('pacientes')">
        <router-link to="/pacientes" class="card text-decoration-none h-100">
          <div class="card-body text-center">
            <i class="bi bi-people fs-1 text-primary"></i>
            <p class="mt-2 mb-0">Pacientes</p>
          </div>
        </router-link>
      </div>

      <div class="col-md-3" v-if="podeVer('medicos')">
        <router-link to="/medicos" class="card text-decoration-none h-100">
          <div class="card-body text-center">
            <i class="bi bi-person-badge fs-1 text-success"></i>
            <p class="mt-2 mb-0">Médicos</p>
          </div>
        </router-link>
      </div>

      <div class="col-md-3" v-if="podeVer('agenda')">
        <router-link to="/agenda" class="card text-decoration-none h-100">
          <div class="card-body text-center">
            <i class="bi bi-calendar3 fs-1 text-warning"></i>
            <p class="mt-2 mb-0">Agenda</p>
          </div>
        </router-link>
      </div>

      <div class="col-md-3" v-if="podeVer('consultas')">
        <router-link to="/consultas" class="card text-decoration-none h-100">
          <div class="card-body text-center">
            <i class="bi bi-clipboard2-pulse fs-1 text-danger"></i>
            <p class="mt-2 mb-0">Consultas</p>
          </div>
        </router-link>
      </div>
      <div class="col-md-3" v-if="podeVer('profissionais')">
        <router-link to="/profissionais" class="card text-decoration-none h-100">
          <div class="card-body text-center">
            <i class="bi bi-clipboard2-pulse fs-1 text-danger"></i>
            <p class="mt-2 mb-0">Profissionais</p>
          </div>
        </router-link>
      </div>
      <div class="col-md-3" v-if="podeVer('relatorios')">
        <router-link to="/relatorios" class="card text-decoration-none h-100">
          <div class="card-body text-center">
            <i class="bi bi-clipboard2-pulse fs-1 text-danger"></i>
            <p class="mt-2 mb-0">Relatorios</p>
          </div>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import profissionais from '@/store/modules/profissionais'

const store = useStore()
const router = useRouter()

const user = computed(() => store.getters['auth/user'])
const perfil = computed(() => store.getters['auth/perfil'])

const perfilFormatado = computed(() => {
  const nomes = { admin: 'Administrador', medico: 'Médico', recepcionista: 'Recepcionista' }
  return nomes[perfil.value] || perfil.value
})

// controla quais cards aparecem por perfil
const permissoes = {
  pacientes: ['admin', 'medico', 'recepcionista'],
  medicos: ['admin','medicos','recepcionista'],
  agenda: ['admin', 'medico', 'recepcionista'],
  consultas: ['admin', 'medico', 'recepcionista'],
  profissionais: ['admin'],
  relatorios: ['admin', 'medico']
}

function podeVer(secao) {
  return permissoes[secao]?.includes(perfil.value)
}

async function handleLogout() {
  await store.dispatch('auth/logout')
  await router.push('/login')
}
</script>

<style scoped>
.card {
  transition:
    transform 0.15s,
    box-shadow 0.15s;
}
.card:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}
</style>
