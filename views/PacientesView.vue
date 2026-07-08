<template>
  <div class="container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h1 class="h3 mb-0">Pacientes</h1>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-secondary" @click="$router.push('/dashboard')">
          <i class="bi bi-arrow-left"></i> Voltar
        </button>
        <button class="btn btn-primary" @click="$router.push('/pacientes/novo')">
          <i class="bi bi-plus-lg"></i> Novo Paciente
        </button>
      </div>
    </div>

    <BaseAlert :message="successMessage" type="success" />
    <BaseAlert :message="errorMessage" type="error" />

    <DataTable :colunas="colunas" :dados="pacientes" :loading="loading" mensagem-vazio="Nenhum paciente cadastrado.">
      <template #acoes="{ item }">
        <button class="btn btn-sm btn-outline-primary me-2" @click="$router.push(`/pacientes/${item.id}/historico`)">
          <i class="bi bi-pencil"></i> Ver Historico
        </button>
        <button class="btn btn-sm btn-outline-secondary me-2" @click="$router.push(`/pacientes/${item.id}`)">
          <i class="bi bi-pencil"></i> Editar
        </button>
        <button class="btn btn-sm btn-outline-danger" @click="handleDelete(item.id)">
          <i class="bi bi-trash"></i> Deletar
        </button>
        
      </template>
    </DataTable>
  </div>
</template>


<script setup>
import { useStore } from "vuex";
import BaseAlert from '@/components/BaseAlert.vue';
import DataTable from "@/components/DataTable.vue";

import { computed,  onMounted, ref } from "vue"


const store = useStore()

const colunas = [
  { key: 'nome', label : 'Nome'},
  { key: 'cpf', label : 'CPF'},
  { key: 'convenio', label : 'Convenio'},
  { key: 'numero_convenio', label : 'Numero do Convenio'}
]

const successMessage = ref('')
const errorMessage = ref('')

const pacientes = computed(()=> store.getters['pacientes/pacientes'])
const loading = computed(()=> store.getters['pacientes/loading'])
const storeError = computed(()=> store.getters['pacientes/error'])

onMounted(async ()=> {
  await store.dispatch('pacientes/fetchPacientes')
})

async function handleDelete(id) {
  clearMessages()

  const confirmDelete = confirm('deseja realmente deletar o paciente?')
  if  (!confirmDelete){
    return
  }

  const result = await store.dispatch('pacientes/deletarPaciente', id)

  if (result.success){
    successMessage.value = result.message
   
  } else {
    errorMessage.value = result.message
 
  }
 
} 
function clearMessages() {
  successMessage.value = ''
  errorMessage.value = ''
}
</script>