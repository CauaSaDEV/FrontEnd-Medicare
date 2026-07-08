<template>
  <div class="container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="h3 mb-0">Prontuário do Paciente</h1>
      <button class="btn btn-outline-secondary" @click="$router.push('/pacientes')">
        <i class="bi bi-arrow-left"></i> Voltar
      </button>
    </div>

    <div v-if="carregando" class="text-center py-4">
      <div class="spinner-border text-primary"></div>
    </div>

    <BaseAlert :message="errorMessage" type="error" />

    <div v-if="paciente && !carregando">
      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <h5 class="card-title fw-bold text-dark">{{ paciente.nome }}</h5>
          <div class="row mt-3">
            <div class="col-md-3"><strong>CPF:</strong> {{ paciente.cpf }}</div>
            <div class="col-md-3"><strong>Nascimento:</strong> {{ dataNascimentoFormatada }}</div>
            <div class="col-md-3"><strong>Telefone:</strong> {{ paciente.telefone || '-' }}</div>
            <div class="col-md-3"><strong>Convênio:</strong> {{ paciente.convenio || 'Particular' }}</div>
          </div>
        </div>
      </div>

      <h2 class="h5 mb-3 fw-bold text-secondary">Histórico de Consultas (Ordem Cronológica)</h2>

      <div v-if="historicoOrdenado.length === 0" class="text-muted">
        Nenhuma consulta registrada para este paciente.
      </div>

      <div v-for="consulta in historicoOrdenado" :key="consulta.id" class="card mb-3 shadow-sm">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start flex-wrap gap-2">
            <div>
              <span class="badge mb-2" :class="badgeStatus(consulta.status)">{{ consulta.status.toUpperCase() }}</span>
              <p class="mb-1"><strong>Protocolo:</strong> {{ consulta.protocolo || '-' }}</p>
              <p class="mb-1">
                <strong>Médico:</strong> {{ consulta.medicoConsulta?.nome || 'Não informado' }} 
                <span v-if="consulta.medicoConsulta?.especialidade" class="text-muted">
                  ({{ consulta.medicoConsulta.especialidade }})
                </span>
              </p>
              <p class="mb-1">
                <strong>Data da consulta:</strong> {{ dataConsultaFormatada(consulta.data_consulta) }} às {{ consulta.hora_consulta }}
              </p>
              <p class="mb-0"><strong>Tipo:</strong> {{ consulta.tipo }}</p>
            </div>

            <div v-if="perfilUsuario === 'medico' && consulta.status === 'realizada'">
              <button 
                class="btn btn-sm btn-outline-primary"
                @click="$router.push(`/consultas/${consulta.id}/atendimento`)"
              >
                <i class="bi bi-file-earmark-medical"></i> Ver Prontuário Completo
              </button>
            </div>
          </div>

          <div v-if="perfilUsuario === 'medico' && consulta.atendimento" class="border-top mt-3 pt-3 bg-light p-2 rounded">
            <p class="mb-1"><strong>Diagnóstico:</strong> {{ consulta.atendimento.diagnostico }}</p>
            <p class="mb-1"><strong>Prescrição:</strong> {{ consulta.atendimento.prescricao }}</p>
          </div>
          <div v-else-if="perfilUsuario !== 'medico' && consulta.status === 'realizada'" class="border-top mt-2 pt-2 text-muted small">
            <i class="bi bi-lock-fill"></i> Dados clínicos visíveis apenas para médicos.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import BaseAlert from '@/components/BaseAlert.vue'
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'

const route = useRoute()
const router = useRouter()
const store = useStore()

const carregando = ref(false)
const errorMessage = ref('')
const paciente = ref(null)

const perfilUsuario = computed(() => store.getters['auth/user']?.perfil || store.getters['auth/perfil'])

const historicoRaw = computed(() => store.getters['pacientes/historico'] || [])

const historicoOrdenado = computed(() => {
  return [...historicoRaw.value].sort((a, b) => {
    const dataA = new Date(`${a.data_consulta}T${a.hora_consulta}`)
    const dataB = new Date(`${b.data_consulta}T${b.hora_consulta}`)
    return dataB - dataA
  })
})

const dataNascimentoFormatada = computed(() => {
  if (!paciente.value?.data_nascimento) return '-'
  return new Date(paciente.value.data_nascimento + 'T00:00:00').toLocaleDateString('pt-BR')
})

function dataConsultaFormatada(dataStr) {
  if (!dataStr) return '-'
  return new Date(dataStr + 'T00:00:00').toLocaleDateString('pt-BR')
}

function badgeStatus(status) {
  const cores = {
    agendada: 'bg-warning text-dark',
    confirmada: 'bg-info text-dark',
    em_atendimento: 'bg-primary text-white',
    realizada: 'bg-success text-white',
    cancelada: 'bg-secondary text-white',
    faltou: 'bg-danger text-white',
  }
  return cores[status] || 'bg-secondary'
}

async function carregarDados() {
  carregando.value = true
  errorMessage.value = ''

  // 1. Busca os dados cadastrais do Paciente (Obrigatório)
  try {
    const resultPaciente = await store.dispatch('pacientes/buscarPaciente', route.params.id)
    if (resultPaciente && resultPaciente.success) {
      paciente.value = resultPaciente.data
    } else {
      errorMessage.value = resultPaciente?.message || 'Erro ao localizar dados do paciente.'
      carregando.value = false
      return
    }
  } catch (err) {
    console.error('Erro fatal ao buscar paciente:', err)
    errorMessage.value = 'Falha de comunicação ao buscar dados do paciente.'
    carregando.value = false
    return
  }

  // 2. Busca o Histórico Clínico (Isolado para não quebrar a tela se der 404)
  try {
    await store.dispatch('pacientes/fetchHistoricoByid', route.params.id)
  } catch (err) {
    // Intercepta o 404 do backend de forma silenciosa
    console.warn('Aviso: O histórico disparou uma resposta vazia ou erro esperado da API.', err)
  } finally {
    // Força a limpeza de erros globais das duas stores envolvidas para limpar o layout
    if (store.commit) {
      store.commit('pacientes/SET_ERROR', null)
      try { store.commit('atendimentos/SET_ERROR', null) } catch(e){}
    }
    // Desliga o spinner para o HTML ser renderizado na tela
    carregando.value = false
  }
}
onMounted(carregarDados)
</script>