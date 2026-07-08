<template>
  <form @submit.prevent="handleSubmit" class="card shadow-sm p-4">
    <div class="row">
      <div class="col-md-6 mb-3">
        <label class="form-label fw-bold"> Paciente </label>

        <div class="position-relative" @click.stop>
          <input
            type="text"
            class="form-control"
            v-model="pacienteBusca"
            @focus="mostrarPacientes = true"
            @input="onPacienteInput"
            placeholder="Digite o nome do paciente..."
            autocomplete="off"
          />

          <div
            v-if="mostrarPacientes && pacientesFiltrados.length"
            class="list-group position-absolute w-100"
            style="z-index: 1000"
          >
            <button
              type="button"
              class="list-group-item list-group-item-action"
              v-for="p in pacientesFiltrados"
              :key="p.id"
              @click="selecionarPaciente(p)"
            >
              {{ p.nome }} - CPF: {{ p.cpf }}
            </button>
          </div>
        </div>
      </div>

      <div class="col-md-6 mb-3">
        <label class="form-label fw-bold"> Médico </label>

        <div class="position-relative" @click.stop>
          <input
            type="text"
            class="form-control"
            v-model="medicoBusca"
            @focus="mostrarMedicos = true"
            @input="onMedicoInput"
            placeholder="Digite o nome do médico..."
            autocomplete="off"
          />
          <div
            v-if="mostrarMedicos && medicosFiltrados.length"
            class="list-group position-absolute w-100"
            style="z-index: 1000"
          >
            <button
              type="button"
              class="list-group-item list-group-item-action"
              v-for="m in medicosFiltrados"
              :key="m.id"
              @click="selecionarMedico(m)"
            >
              {{ m.nome }} - {{ m.especialidade }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="row">
      <div class="col-md-4 mb-3">
        <label class="form-label fw-bold"> Data </label>

        <input
          v-model="form.data_consulta"
          type="date"
          class="form-control"
          :min="dataMinima"
          required
        />
      </div>

      <div class="col-md-4 mb-3">
        <label class="form-label fw-bold"> Horário </label>

        <input v-model="form.hora_consulta" type="time" class="form-control" required />
      </div>

      <div class="col-md-4 mb-3">
        <label class="form-label fw-bold"> Tipo </label>

        <select v-model="form.tipo" class="form-select" required>
          <option value="" disabled>Selecione...</option>
          <option value="primeira_consulta">Primeira Consulta</option>
          <option value="retorno">Retorno</option>
          <option value="emergencia">Emergência</option>
        </select>
      </div>
    </div>

    <div class="mb-4">
      <label class="form-label fw-bold"> Motivo da Consulta </label>
      <textarea v-model="form.motivo" class="form-control" rows="4" required></textarea>
    </div>

    <div class="d-flex gap-2">
      <button type="submit" class="btn btn-primary" :disabled="salvando">
        {{
          salvando
            ? editando
              ? 'Atualizando...'
              : 'Salvando...'
            : editando
              ? 'Salvar Alterações'
              : 'Agendar Consulta'
        }}
      </button>

      <button type="button" class="btn btn-outline-secondary" @click="$emit('cancel')">
        Cancelar
      </button>
    </div>
  </form>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  consulta: {
    type: Object,
    default: null,
  },
  pacientes: {
    type: Array,
    default: () => [],
  },
  medicos: {
    type: Array,
    default: () => [],
  },
  dataMinima: {
    type: String,
    default: '',
  },
  salvando: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['submit', 'cancel'])

const editando = computed(() => !!props.consulta)

const obterEstadoInicial = () => ({
  pacienteId: '',
  medicoId: '',
  data_consulta: '',
  hora_consulta: '',
  tipo: '',
  motivo: '',
})

const form = ref(obterEstadoInicial())

const pacienteBusca = ref('')
const medicoBusca = ref('')

const mostrarPacientes = ref(false)
const mostrarMedicos = ref(false)

const pacientesFiltrados = computed(() => {
  const busca = pacienteBusca.value.trim().toLowerCase()
  return props.pacientes.filter((p) => {
    if (!busca) return true
    return p.nome.toLowerCase().includes(busca) || p.cpf?.includes(busca)
  })
})

const medicosFiltrados = computed(() => {
  const busca = (medicoBusca.value || '').trim().toLowerCase()
  return props.medicos.filter((m) => {
    if (!busca) return true
    return m.nome.toLowerCase().includes(busca) || m.especialidade?.toLowerCase().includes(busca)
  })
})

function selecionarPaciente(paciente) {
  form.value.pacienteId = paciente.id
  pacienteBusca.value = paciente.nome
  mostrarPacientes.value = false
}

function selecionarMedico(medico) {
  form.value.medicoId = medico.id
  medicoBusca.value = medico.nome
  mostrarMedicos.value = false
}

function fecharListas() {
  mostrarPacientes.value = false
  mostrarMedicos.value = false
}

onMounted(() => {
  document.addEventListener('click', fecharListas)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', fecharListas)
})

watch(
  [() => props.consulta, () => props.pacientes, () => props.medicos],
  ([consulta]) => {
    if (!consulta) {
      form.value = obterEstadoInicial()
      pacienteBusca.value = ''
      medicoBusca.value = ''
      return
    }

    form.value = {
      ...obterEstadoInicial(),
      ...consulta,
    }

    if (consulta.paciente?.nome) {
      pacienteBusca.value = consulta.paciente.nome
    } else {
      const paciente = props.pacientes.find((p) => String(p.id) === String(consulta.pacienteId))
      if (paciente) pacienteBusca.value = paciente.nome
    }

    if (consulta.medicoConsulta?.nome) {
      medicoBusca.value = consulta.medicoConsulta.nome
    } else {
      const medico = props.medicos.find((m) => String(m.id) === String(consulta.medicoId))
      if (medico) medicoBusca.value = medico.nome
    }
  },
  { immediate: true },
)

function handleSubmit() {
  if (!form.value.pacienteId) {
    alert('Selecione um paciente válido da lista.')
    return
  }

  if (!form.value.medicoId) {
    alert('Selecione um médico válido da lista.')
    return
  }

  emit('submit', {
    pacienteId: form.value.pacienteId,
    medicoId: form.value.medicoId,
    data_consulta: form.value.data_consulta,
    hora_consulta: form.value.hora_consulta,
    tipo: form.value.tipo,
    motivo: form.value.motivo,
  })
}

function onPacienteInput() {
  form.value.pacienteId = ''
  mostrarPacientes.value = true
}

function onMedicoInput() {
  form.value.medicoId = ''
  mostrarMedicos.value = true
}
</script>