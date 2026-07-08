<template>
  <div class="container-fluid px-4 py-4">
    
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1 fw-bold text-dark">Painel Estatístico</h1>
        <p class="text-muted small mb-0">Cálculos baseados em dados obtidos pelo sistema.</p>
      </div>
    </div>

    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>
      <p class="text-muted mt-2">Processando indicadores locais...</p>
    </div>

    <div v-else>
      <div class="row g-3 mb-4">
        <div class="col-12 col-sm-6 col-md-3">
          <div class="card shadow-sm border-0 h-100 bg-light">
            <div class="card-body">
              <h6 class="text-uppercase text-muted small fw-bold mb-2">Total Geral</h6>
              <h2 class="fw-bold text-dark m-0">{{ resumoEst.total }}</h2>
            </div>
          </div>
        </div>
        
        <div class="col-12 col-sm-6 col-md-3">
          <div class="card shadow-sm border-0 border-start border-success border-4 h-100">
            <div class="card-body">
              <h6 class="text-uppercase text-success small fw-bold mb-2">Realizadas</h6>
              <h2 class="fw-bold text-success m-0">{{ resumoEst.realizadas }}</h2>
            </div>
          </div>
        </div>
        
        <div class="col-12 col-sm-6 col-md-3">
          <div class="card shadow-sm border-0 border-start border-warning border-4 h-100">
            <div class="card-body">
              <h6 class="text-uppercase text-warning small fw-bold mb-2">Em Atendimento</h6>
              <h2 class="fw-bold text-warning m-0">{{ resumoEst.emAtendimento }}</h2>
            </div>
          </div>
        </div>
        
        <div class="col-12 col-sm-6 col-md-3">
          <div class="card shadow-sm border-0 border-start border-danger border-4 h-100">
            <div class="card-body">
              <h6 class="text-uppercase text-danger small fw-semibold mb-2">Canceladas</h6>
              <h2 class="fw-bold text-danger m-0">{{ resumoEst.canceladas }}</h2>
            </div>
          </div>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-lg-5">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-header bg-white border-0 pt-3 fw-bold text-dark">
              Volumetria por Tipo de Consulta
            </div>
            <div class="card-body pt-1">
              <ul class="list-group list-group-flush">
                <li v-for="t in resumoTipos" :key="t.tipo" class="list-group-item d-flex justify-content-between align-items-center px-0 py-2">
                  <span class="text-secondary fw-medium text-capitalize">{{ t.tipo.replace('_', ' ') }}</span>
                  <span class="badge bg-primary rounded-pill px-3">{{ t.quantidade }}</span>
                </li>
                <li v-if="!resumoTipos.length" class="text-muted text-center py-3 small">
                  Nenhum tipo de consulta encontrado.
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div class="col-lg-7">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-header bg-white border-0 pt-3 fw-bold text-dark">
              Ranking de Frequência de Pacientes (Top 5)
            </div>
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light small text-uppercase text-secondary">
                  <tr>
                    <th class="ps-3">Paciente</th>
                    <th>CPF</th>
                    <th class="text-center">Consultas Totais</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in rankingPacientes" :key="p.id">
                    <td class="ps-3 fw-bold text-dark">{{ p.nome }}</td>
                    <td class="text-muted small">{{ p.cpf || '-' }}</td>
                    <td class="text-center fw-bold text-success">{{ p.total }}</td>
                  </tr>
                  <tr v-if="!rankingPacientes.length">
                    <td colspan="3" class="text-center py-4 text-muted">Nenhum histórico encontrado.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useStore } from 'vuex'

const store = useStore()

// Lemos os Getters de dentro do namespace 'relatorios'
const consultasBrutas = computed(() => store.getters['relatorios/listaGeral'] || [])
const loading = computed(() => store.getters['relatorios/isLoading'] || false)

// 1. COMPUTED: Estatísticas de Status
const resumoEst = computed(() => {
  const lista = consultasBrutas.value
  return {
    total: lista.length,
    realizadas: lista.filter(c => c.status === 'realizada').length,
    emAtendimento: lista.filter(c => c.status === 'em_atendimento').length,
    canceladas: lista.filter(c => c.status === 'cancelada').length
  }
})

// 2. COMPUTED: Tipos de consulta agrupados dinamicamente
const resumoTipos = computed(() => {
  const contagem = {}
  consultasBrutas.value.forEach(c => {
    if (c.tipo) {
      contagem[c.tipo] = (contagem[c.tipo] || 0) + 1
    }
  })
  return Object.keys(contagem).map(key => ({
    tipo: key,
    quantidade: contagem[key]
  })).sort((a, b) => b.quantidade - a.quantidade)
})

// 3. COMPUTED: Mapeamento de Frequência de Pacientes do seu JSON
const rankingPacientes = computed(() => {
  const mapaPacientes = {}
  consultasBrutas.value.forEach(c => {
    const objPaciente = c.paciente
    if (!objPaciente) return

    if (!mapaPacientes[objPaciente.id]) {
      mapaPacientes[objPaciente.id] = {
        id: objPaciente.id,
        nome: objPaciente.nome,
        cpf: objPaciente.cpf,
        total: 0
      }
    }
    mapaPacientes[objPaciente.id].total++
  })
  return Object.values(mapaPacientes).sort((a, b) => b.total - a.total).slice(0, 5)
})

function sincronizar() {
  store.dispatch('relatorios/carregarTodosOsRelatorios')
}

onMounted(() => {
  sincronizar()
})
</script>