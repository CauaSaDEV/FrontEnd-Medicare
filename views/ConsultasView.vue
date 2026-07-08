<template>
  <div class="container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h1 class="h3 mb-0">Consultas</h1>

      <div class="d-flex gap-2">
        <button
          class="btn btn-outline-secondary"
          @click="$router.push('/dashboard')"
        >
          <i class="bi bi-arrow-left"></i>
          Voltar
        </button>

        <button
          class="btn btn-primary"
          @click="$router.push('/consultas/novo')"
        >
          <i class="bi bi-plus-lg"></i>
          Nova Consulta
        </button>
      </div>
    </div>

    <BaseAlert :message="successMessage" type="success" />
    <BaseAlert :message="errorMessage || storeError" type="error" />

    <DataTable
      :colunas="colunas"
      :dados="consultasFormatadas"
      :loading="loading"
      mensagem-vazio="Nenhuma consulta cadastrada."
    >
      <template #acoes="{ item }">

        <button
          class="btn btn-sm btn-outline-secondary me-2"
          @click="$router.push(`/consultas/${item.id}`)"
        >
        Editar
        </button>

        <button
          v-if="perfilUsuario === 'medico' &&
                  ['agendada','confirmada','em_atendimento'].includes(item.status)"
          class="btn btn-sm btn-outline-success me-2"
          @click="$router.push(`/consultas/${item.id}/atendimento`)"
        >
          <i class="bi bi-stethoscope"></i>
          Atender
        </button>

        <button
          class="btn btn-sm btn-outline-danger"
          @click="handleDelete(item.id)"
        >
          <i class="bi bi-trash"></i>
          Deletar
        </button>

      </template>
    </DataTable>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useStore } from 'vuex'

import BaseAlert from '@/components/BaseAlert.vue'
import DataTable from '@/components/DataTable.vue'

const store = useStore()

const successMessage = ref('')
const errorMessage = ref('')

const colunas = [
  { key: 'protocolo', label: 'Protocolo' },
  { key: 'data_formatada', label: 'Data' },
  { key: 'hora_consulta', label: 'Horário' },
  { key: 'paciente_nome', label: 'Paciente' },
  { key: 'medico_nome', label: 'Médico' },
  { key: 'tipo_formatado', label: 'Tipo' },
  { key: 'status', label: 'Status' }
]

const loading = computed(() => store.getters['consultas/loading'])
const storeError = computed(() => store.getters['consultas/error'])
const perfilUsuario = computed(() => store.getters['auth/perfil'])

const consultasFormatadas = computed(() => {
  const lista = store.getters['consultas/consultas'] || []

  const tipos = {
    primeira_consulta: 'Primeira Consulta',
    retorno: 'Retorno',
    emergencia: 'Emergência'
  }

  return lista.map(c => ({
    ...c,

    protocolo: c.protocolo,

    data_formatada: new Date(
      c.data_consulta + 'T00:00:00'
    ).toLocaleDateString('pt-BR'),

    paciente_nome: c.paciente?.nome || '-',

    medico_nome: c.medicoConsulta?.nome || '-',

    tipo_formatado: tipos[c.tipo] || c.tipo,

    status: c.status || 'Agendada'
  }))
})

onMounted(async () => {
  await store.dispatch('consultas/fetchConsultas')
})

async function handleDelete(id) {

  clearMessages()

  const confirmar = confirm(
    'Deseja realmente excluir esta consulta?'
  )

  if (!confirmar) return

  const result = await store.dispatch(
    'consultas/deletarConsulta',
    id
  )

  if (result.success) {
    successMessage.value = result.message

    await store.dispatch('consultas/fetchConsultas')

  } else {
    errorMessage.value = result.message
  }
}

function clearMessages() {
  successMessage.value = ''
  errorMessage.value = ''
}
</script>