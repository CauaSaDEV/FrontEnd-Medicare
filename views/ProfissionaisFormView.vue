<template>
  <div class="container mt-4">
    <h1 class="h3 mb-4">{{ editando ? 'Editar Profissional' : 'Novo Profissional' }}</h1>

    <BaseAlert :message="errorMessage" type="error" />

    <div v-if="carregando" class="text-center py-4">
      <div class="spinner-border text-primary"></div>
    </div>

    <ProfissionalForm
      v-else
      :profissional="profissionalAtual"
      :salvando="salvando"
      @submit="salvar"
      @cancel="$router.push('/profissionais')"
    />
  </div>
</template>

<script setup>
import BaseAlert from '@/components/BaseAlert.vue'
import ProfissionalForm from '@/components/ProfissionalForm.vue'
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
const profissionalAtual = ref(null)

async function carregarProfissional() {
  carregando.value = true
  const result = await store.dispatch('profissionais/buscarProfissional', route.params.id)

  if (result.success) {
    profissionalAtual.value = result.data
  } else {
    errorMessage.value = result.message
  }

  carregando.value = false
}

async function salvar(dadosForm) {
  salvando.value = true
  errorMessage.value = ''

  const action = editando.value ? 'profissionais/updateProfissional' : 'profissionais/createProfissional'
  const dados = editando.value ? { ...dadosForm, id: route.params.id } : dadosForm

  const result = await store.dispatch(action, dados)

  if (result.success) {
    router.push('/profissionais')
  } else {
    errorMessage.value = result.message
  }

  salvando.value = false
}

onMounted(() => {
  if (editando.value) carregarProfissional()
})
</script>