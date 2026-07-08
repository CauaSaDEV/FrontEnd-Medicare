<template>
  <div class="container mt-4">
    <h1 class="h3 mb-4">
      {{ editando ? 'Editar Consulta' : 'Nova Consulta' }}
    </h1>

    <BaseAlert :message="errorMessage" type="error" />

    <div v-if="carregando" class="text-center py-4">
      <div class="spinner-border text-primary"></div>
    </div>

    <ConsultaForm
      v-else
      :consulta="consultaAtual"
      :pacientes="store.state.pacientes.pacientes"
      :medicos="store.state.medicos.medicos"
      :dataMinima="new Date().toISOString().split('T')[0]"
      :salvando="salvando"
      @submit="salvar"
      @cancel="router.push('/consultas')"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'

import BaseAlert from '@/components/BaseAlert.vue'
import ConsultaForm from '@/components/ConsultaForm.vue'

const router = useRouter()
const route = useRoute()
const store = useStore()

const editando = computed(() => !!route.params.id)

const carregando = ref(false)
const salvando = ref(false)
const errorMessage = ref('')
const consultaAtual = ref(null)

// Função de carga limpa e sem concorrência de estados de loading
async function carregarConsulta() {
  try {
    const resultado = await store.dispatch('consultas/buscarConsulta', route.params.id)
    
    if (resultado && resultado.success) {
      consultaAtual.value = resultado.data
    } else {
      errorMessage.value = resultado?.message || 'Consulta não encontrada.'
    }
  } catch (err) {
    console.error('Erro ao carregar consulta:', err)
    errorMessage.value = 'Erro ao carregar os detalhes da consulta.'
  }
}

// O ciclo onMounted unificado controla o fluxo do início ao fim
onMounted(async () => {
  carregando.value = true
  errorMessage.value = ''

  try {
    // 1. Carrega as dependências de médicos e pacientes primeiro
    await Promise.all([
      store.dispatch('pacientes/fetchPacientes'),
      store.dispatch('medicos/fetchMedicos'),
    ])

    // 2. Só busca a consulta se de fato estiver no modo de edição
    if (editando.value) {
      await carregarConsulta()
    }
  } catch (err) {
    console.error('Erro na inicialização dos dados:', err)
    errorMessage.value = 'Erro ao inicializar o formulário.'
  } finally {
    // 3. Desliga o esqueleto/spinner da tela uma única vez quando tudo estiver pronto
    carregando.value = false
  }
})

async function salvar(dados) {
  salvando.value = true
  errorMessage.value = '' 

  try {
    let resultado

    if (editando.value) {
      resultado = await store.dispatch('consultas/updateConsulta', {
        id: route.params.id,
        ...dados,
      })
    } else {
      resultado = await store.dispatch('consultas/agendarConsulta', dados)
    }

    if (resultado && resultado.success === false) {
      errorMessage.value = resultado.message 
      return
    }

    router.push('/consultas')
  } catch (err) {
    errorMessage.value = 'Erro inesperado ao salvar consulta.'
  } finally {
    salvando.value = false
  }
}

onMounted(async () => {
  carregando.value = true

  try {
    await Promise.all([
      store.dispatch('pacientes/fetchPacientes'),
      store.dispatch('medicos/fetchMedicos'),
    ])

    if (editando.value) {
      await carregarConsulta()
    }
  } finally {
    carregando.value = false
  }
})
</script>
