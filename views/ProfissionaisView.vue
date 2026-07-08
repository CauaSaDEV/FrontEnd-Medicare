<template>
  <div class="container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h1 class="h3 mb-0">Profissionais</h1>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-secondary" @click="$router.push('/dashboard')">
          <i class="bi bi-arrow-left"></i> Voltar
        </button>
        <button class="btn btn-primary" @click="$router.push('/profissionais/novo')">
          <i class="bi bi-plus-lg"></i> Novo Profissional
        </button>
      </div>
    </div>

    <BaseAlert :message="successMessage" type="success" />
    <BaseAlert :message="errorMessage" type="error" />

    <DataTable :colunas="colunas" :dados="profissionais" :loading="loading" mensagem-vazio="Nenhum profissional cadastrado.">
      <template #acoes="{ item }">
        <button class="btn btn-sm btn-outline-secondary me-2" @click="$router.push(`/profissionais/${item.id}`)">
          <i class="bi bi-pencil"></i> Editar
        </button>
        <button class="btn btn-sm btn-outline-danger" @click="handleDelete(item.id)">
          <i class="bi bi-trash"></i> Desativar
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
  { key: 'email', label : 'E-mail'},
  { key: 'crm', label : 'CRM'},
  { key: 'perfil', label: 'Perfil' },
]

const successMessage = ref('')
const errorMessage = ref('')

const profissionais = computed(()=> store.getters['profissionais/profissionais'])
const loading = computed(()=> store.getters['profissionais/loading'])
const storeError = computed(()=> store.getters['profissionais/error'])

onMounted(async ()=> {
  await store.dispatch('profissionais/fetchProfissionais')
})

async function handleDelete(id) {
  clearMessages()

  const confirmDelete = confirm('Atenção: esta ação é permanente e não pode ser desfeita. Deseja realmente excluir este profissional?')
  if (!confirmDelete) {
    return
  }

  const result = await store.dispatch('profissionais/deletarProfissional', id)

}
function clearMessages() {
  successMessage.value = ''
  errorMessage.value = ''
}
</script>