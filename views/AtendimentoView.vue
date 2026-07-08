<template>
  <div class="container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h1 class="h3 mb-0">Atendimento Clínico</h1>

      <div class="d-flex gap-2">
        <button class="btn btn-outline-secondary" @click="$router.push('/consultas')">
          <i class="bi bi-arrow-left"></i>
          Voltar
        </button>
      </div>
    </div>

    <BaseAlert :message="successMessage" type="success" />
    <BaseAlert :message="errorMessage || storeError" type="error" />

    <div v-if="jaRealizado" class="alert alert-warning mb-3">
      <i class="bi bi-lock-fill"></i> Este atendimento já foi finalizado e o prontuário encontra-se assinado e bloqueado para alterações.
    </div>

    <div class="card shadow-sm">
      <div class="card-body">
        <div class="row mb-3 bg-light p-3 rounded mx-1">
          <div class="col-md-6">
            <div><strong>Paciente:</strong> {{ pacienteNome || 'Carregando...' }}</div>
            <div><strong>CPF:</strong> {{ pacienteCpf || '-' }}</div>
          </div>
          <div class="col-md-6">
            <div><strong>Médico:</strong> {{ medicoNome || 'Carregando...' }}</div>
            <div><strong>Data consulta:</strong> {{ dataConsultaFormatada || '-' }}</div>
          </div>
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label fw-bold">Anamnese *</label>
              <textarea
                v-model="form.anamnese"
                class="form-control"
                :rows="textareaRowsAnamnese"
                :disabled="jaRealizado"
                required
              ></textarea>
            </div>

            <div class="col-md-6 mb-3">
              <label class="form-label fw-bold">Diagnóstico *</label>
              <textarea
                v-model="form.diagnostico"
                class="form-control"
                rows="6"
                :disabled="jaRealizado"
                required
              ></textarea>
            </div>

            <div class="col-md-6 mb-3">
              <label class="form-label fw-bold">Prescrição *</label>
              <textarea 
                v-model="form.prescricao" 
                class="form-control" 
                rows="4"
                :disabled="jaRealizado"
                required
              ></textarea>
            </div>

            <div class="col-md-6 mb-3">
              <label class="form-label fw-bold">Exames solicitados</label>
              <textarea v-model="form.exames_solicitados" class="form-control" rows="4" :disabled="jaRealizado"></textarea>
            </div>

            <div class="col-md-12 mb-3">
              <label class="form-label fw-bold">Observações</label>
              <textarea v-model="form.observacoes" class="form-control" rows="3" :disabled="jaRealizado"></textarea>
            </div>

            <div class="col-md-4 mb-3">
              <label class="form-label fw-bold">Retorno (dias)</label>
              <input
                v-model.number="form.retorno_dias"
                type="number"
                class="form-control"
                min="0"
                :disabled="jaRealizado"
              />
            </div>
          </div>

          <div v-if="!jaRealizado" class="d-flex gap-2">
            <button type="submit" class="btn btn-primary" :disabled="salvando">
              <i class="bi bi-check2-circle"></i> {{ salvando ? 'Salvando...' : 'Finalizar Atendimento' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'

import BaseAlert from '@/components/BaseAlert.vue'

const route = useRoute()
const router = useRouter()
const store = useStore()

const successMessage = ref('')
const errorMessage = ref('')
const salvando = ref(false)

const storeError = computed(() => store.getters['atendimentos/error'])
const consultaId = computed(() => route.params.id)

const form = ref({
  consultaId: '',
  anamnese: '',
  diagnostico: '',
  prescricao: '',
  observacoes: '',
  exames_solicitados: '',
  retorno_dias: null,
})

const textareaRowsAnamnese = 6

const atendimento = ref(null)
const consultaSnapshot = ref(null)

// Computed auxiliar para checar se a consulta já foi lacrada
const jaRealizado = computed(() => {
  return consultaSnapshot.value?.status === 'realizada' || atendimento.value?.consulta?.status === 'realizada'
})

const pacienteNome = computed(
  () => atendimento.value?.consulta?.paciente?.nome || consultaSnapshot.value?.paciente?.nome || '',
)
const pacienteCpf = computed(
  () => atendimento.value?.consulta?.paciente?.cpf || consultaSnapshot.value?.paciente?.cpf || '',
)
const medicoNome = computed(
  () => atendimento.value?.consulta?.medicoConsulta?.nome || consultaSnapshot.value?.medicoConsulta?.nome || '',
)

const dataConsultaFormatada = computed(() => {
  const d = atendimento.value?.consulta?.data_consulta || consultaSnapshot.value?.data_consulta
  return d ? new Date(d + 'T00:00:00').toLocaleDateString('pt-BR') : ''
})

onMounted(async () => {
  form.value.consultaId = consultaId.value

  // CORREÇÃO 2: Sempre carrega os dados básicos da consulta para garantir a exibição dos nomes no topo
  try {
    const resConsulta = await store.dispatch('consultas/buscarConsulta', consultaId.value)
    if (resConsulta?.success) {
      consultaSnapshot.value = resConsulta.data
    }
  } catch (err) {
    console.error('Erro ao buscar dados da consulta base:', err)
  }

  // Tenta carregar o atendimento caso ele já exista (Modo Leitura/Histórico)
  try {
    const result = await store.dispatch('atendimentos/fetchAtendimento', consultaId.value)
    if (result?.success && result.data) {
      atendimento.value = result.data
      form.value = {
        consultaId: result.data.consultaId,
        anamnese: result.data.anamnese,
        diagnostico: result.data.diagnostico,
        prescricao: result.data.prescricao,
        observacoes: result.data.observacoes,
        exames_solicitados: result.data.exames_solicitados,
        retorno_dias: result.data.retorno_dias,
      }
    }
  } catch (e) {
    // Segue o fluxo normal para criação caso ainda não exista
  }
})

async function handleSubmit() {
  clearMessages()

  // Garante a validação redundante no front-end antes de enviar ao back
  if (!form.value.anamnese.trim() || !form.value.prescricao.trim()) {
    errorMessage.value = 'Os campos Anamnese e Prescrição são obrigatórios.'
    return
  }

  salvando.value = true
  try {
    const payload = {
      ...form.value,
      consultaId: consultaId.value,
    }

    const result = await store.dispatch('atendimentos/criarAtendimento', payload)

    if (result.success) {
      successMessage.value = 'Atendimento registrado com sucesso!'
      // Força a transição visual do status da consulta local para travamento imediato da tela
      if (consultaSnapshot.value) consultaSnapshot.value.status = 'realizada'
      
      const r = await store.dispatch('atendimentos/fetchAtendimento', consultaId.value)
      if (r?.success) atendimento.value = r.data
    } else {
      errorMessage.value = result.message
    }
  } catch (err) {
    errorMessage.value = 'Erro inesperado ao salvar o atendimento.'
  } finally {
    salvando.value = false
  }
}

function clearMessages() {
  successMessage.value = ''
  errorMessage.value = ''
}
</script>