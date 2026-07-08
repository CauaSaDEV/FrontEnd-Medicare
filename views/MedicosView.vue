<template>
  <div class="container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h1 class="h3 mb-0">Medicos</h1>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-secondary" @click="$router.push('/dashboard')">
          <i class="bi bi-arrow-left"></i> Voltar
        </button>
      </div>
    </div>

    <BaseAlert :message="successMessage" type="success" />
    <BaseAlert :message="errorMessage" type="error" />

    <DataTable :colunas="colunas" :dados="medicos" :loading="loading" mensagem-vazio="Nenhum medico cadastrado.">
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
  { key: 'nome', label: 'Nome' },
  { key: 'crm', label: 'CRM' },
  { key: 'especialidade', label: 'Especialidade' }]



const successMessage = ref('')
const errorMessage = ref('')

const medicos = computed(() => store.getters['medicos/medicos'])
const loading = computed(()=> store.getters['medicos/loading'])

onMounted(async ()=> {
  await store.dispatch('medicos/fetchMedicos')
})

</script>