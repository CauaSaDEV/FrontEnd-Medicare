<template>
  <div class="container mt-4">
    <div class="row justify-content-center">
      <div class="col-lg-10 col-xl-8">
        <div class="card shadow">
          <div class="card-header bg-primary text-white">
            <h4 class="mb-0">Agenda de Consultas</h4>
          </div>
          <div class="card-body">
            <FullCalendar ref="calendar" :options="calendarOptions" />
          </div>
        </div>
      </div>
    </div>
  </div>

  <div 
    class="offcanvas offcanvas-end" 
    :class="{ 'show': isOffcanvasOpen }" 
    :style="{ visibility: isOffcanvasOpen ? 'visible' : 'hidden' }"
    tabindex="-1"
  >
    <div class="offcanvas-header bg-light">
      <h5 class="offcanvas-title fw-bold">Consultas em {{ dataSelecionada }}</h5>
      <button type="button" class="btn-close" @click="fecharAgenda" aria-label="Close"></button>
    </div>
    
    <div class="offcanvas-body">
      <div v-if="consultasDia.length === 0" class="alert alert-info">
        Nenhuma consulta agendada para este dia.
      </div>

      <div v-for="consulta in consultasDia" :key="consulta.id" class="card shadow-sm mb-3">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <h5 class="card-title text-primary mb-0 fw-bold">{{ consulta.hora_consulta }}</h5>
            <span :class="badgeStatus(consulta.status)">{{ consulta.status }}</span>
          </div>
          <p class="mb-1"><strong>Paciente:</strong> {{ consulta.paciente?.nome || '-' }}</p>
          <p class="mb-1"><strong>Médico:</strong> {{ consulta.medicoConsulta?.nome || '-' }}</p>
          <p class="mb-1"><strong>Tipo:</strong> {{ consulta.tipo }}</p>
          <p class="mb-1"><strong>Motivo:</strong> {{ consulta.motivo }}</p>
          <div v-if="consulta.motivo_cancelamento" class="text-danger small mb-1">
            <strong>Motivo Cancelamento:</strong> {{ consulta.motivo_cancelamento }}
          </div>

          <div class="d-flex gap-2 mt-3">
            <button 
              v-if="consulta.status === 'agendada' && perfilUsuario !== 'medico'"
              class="btn btn-sm btn-success w-100" 
              @click="handleConfirmar(consulta.id)"
            >
              <i class="bi bi-check-lg"></i> Confirmar
            </button>

            <button 
              v-if="perfilUsuario === 'medico' && ['confirmada', 'em_atendimento'].includes(consulta.status)"
              class="btn btn-sm btn-outline-success w-100" 
              @click="handleAtender(consulta)"
            >
              <i class="bi bi-stethoscope"></i> Atender
            </button>

            <button 
              v-if="['agendada', 'confirmada'].includes(consulta.status)"
              class="btn btn-sm btn-outline-danger w-100" 
              @click="handleCancelar(consulta.id)"
            >
              <i class="bi bi-x-circle"></i> Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div 
    v-if="isOffcanvasOpen" 
    class="offcanvas-backdrop fade show" 
    @click="fecharAgenda"
  ></div>
</template>

<script>
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'

export default {
  components: {
    FullCalendar,
  },

  data() {
    return {
      consultasDia: [],
      dataSelecionada: '',
      diaSelecionado: null,
      isOffcanvasOpen: false,

      calendarOptions: {
        plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
        initialView: 'dayGridMonth',
        locale: 'pt-br',
        events: [],
        dateClick: (info) => this.abrirAgenda(info),
        dayCellDidMount: (info) => this.estilizarDia(info),
      },
    }
  },

  computed: {
    perfilUsuario() {
      return this.$store.getters['auth/user']?.perfil || this.$store.getters['auth/perfil']
    }
  },

  async mounted() {
    await this.atualizarAgendaCompleta()
  },

  methods: {
    async atualizarAgendaCompleta() {
      await this.$store.dispatch('consultas/fetchConsultas')
      this.carregarEventos()
      if (this.diaSelecionado) {
        const consultas = this.$store.getters['consultas/consultas'] || []
        this.consultasDia = consultas.filter((c) => c.data_consulta === this.diaSelecionado)
      }
    },

    carregarEventos() {
      const consultas = this.$store.getters['consultas/consultas'] || []
      const agrupadas = {}

      consultas.forEach((consulta) => {
        if (!agrupadas[consulta.data_consulta]) {
          agrupadas[consulta.data_consulta] = []
        }
        agrupadas[consulta.data_consulta].push(consulta)
      })

      this.calendarOptions.events = Object.entries(agrupadas).map(
        ([data, lista]) => ({
          start: data,
          allDay: true,
          title: `${lista.length} consulta${lista.length > 1 ? 's' : ''}`,
        })
      )
    },

    estilizarDia(info) {
      const hoje = new Date().toISOString().split('T')[0]
      const data = info.date.toISOString().split('T')[0]

      if (data === hoje) {
        info.el.style.backgroundColor = '#fff3cd'
        info.el.style.fontWeight = 'bold'
      }
    },

    abrirAgenda(info) {
      const consultas = this.$store.getters['consultas/consultas'] || []
      this.dataSelecionada = new Date(info.dateStr + 'T00:00:00').toLocaleDateString('pt-BR')
      this.diaSelecionado = info.dateStr
      this.consultasDia = consultas.filter((c) => c.data_consulta === info.dateStr)
      this.isOffcanvasOpen = true
    },

    fecharAgenda() {
      this.isOffcanvasOpen = false
    },

    badgeStatus(status) {
      const classes = {
        agendada: 'badge bg-secondary',
        confirmada: 'badge bg-info text-dark',
        em_atendimento: 'badge bg-warning text-dark',
        realizada: 'badge bg-success',
        cancelada: 'badge bg-danger'
      }
      return classes[status] || 'badge bg-light text-dark'
    },

    async handleConfirmar(id) {
      const res = await this.$store.dispatch('consultas/atualizarStatusConsulta', { id, status: 'confirmada' })
      if (res.success) {
        await this.atualizarAgendaCompleta()
      } else {
        alert(res.message)
      }
    },

    async handleAtender(consulta) {
      if (consulta.status === 'confirmada') {
        await this.$store.dispatch('consultas/atualizarStatusConsulta', { id: consulta.id, status: 'em_atendimento' })
      }
      this.fecharAgenda()
      this.$router.push(`/consultas/${consulta.id}/atendimento`)
    },

    async handleCancelar(id) {
      const motivo = prompt('Digite o motivo do cancelamento (Obrigatório):')
      if (!motivo) return

      const res = await this.$store.dispatch('consultas/cancelarConsulta', { id, motivo_cancelamento: motivo })
      if (res.success) {
        await this.atualizarAgendaCompleta()
      } else {
        alert(res.message) // Exibe o erro das 4 horas caso ocorra
      }
    }
  },
}
</script>