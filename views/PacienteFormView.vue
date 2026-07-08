<template>
  <div class="container mt-4">
    <h1 class="h3 mb-4">{{ editando ? 'Editar Paciente' : 'Novo Paciente' }}</h1>

    <BaseAlert :message="errorMessage" type="error" />

    <div v-if="carregando" class="text-center py-4">
      <div class="spinner-border text-primary"></div>
    </div>

    <PacienteForm
      v-else
      :paciente="pacienteAtual"
      :salvando="salvando"
      @submit="salvar"
      @cancel="$router.push('/pacientes')"
    />
  </div>
</template>

<script setup>
import BaseAlert from '@/components/BaseAlert.vue'
import PacienteForm from '@/components/PacienteForm.vue'
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'

const router = useRouter()
const route = useRoute()
const store = useStore()

const editando = computed(() => !!route.params.id)
const carregando = ref(false)
const salvando = ref(false)
const errorMessage = ref('')
const pacienteAtual = ref(null)

async function carregarPaciente() {
  carregando.value = true
  const result = await store.dispatch('pacientes/buscarPaciente', route.params.id)

  if (result.success) {
    pacienteAtual.value = result.data
  } else {
    errorMessage.value = result.message
  }

  carregando.value = false
}

async function salvar(dadosForm) {
  salvando.value = true
  errorMessage.value = ''

  const action = editando.value ? 'pacientes/updatePaciente' : 'pacientes/createPacientes'
  const dados = editando.value ? { ...dadosForm, id: route.params.id } : dadosForm

  const result = await store.dispatch(action, dados)

  if (result.success) {
    router.push('/pacientes')
  } else {
    errorMessage.value = result.message
  }

  salvando.value = false
}

onMounted(() => {
  if (editando.value) carregarPaciente()
})
</script>