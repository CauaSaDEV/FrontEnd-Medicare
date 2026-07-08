<template>
  <form @submit.prevent="handleSubmit">
    <div class="row">
      <div class="col-md-6 mb-3">
        <label class="form-label">Nome</label>
        <input v-model="form.nome" type="text" class="form-control" required />
      </div>
      <div class="col-md-6 mb-3">
        <label class="form-label">E-mail</label>
        <input v-model="form.email" type="email" class="form-control" required />
      </div>
      <div class="col-md-6 mb-3">
        <label class="form-label">Senha</label>
        <input v-model="form.senha" type="text" class="form-control" placeholder="Deixe em branco, se não quiser alterar a senha." required />
      </div>
    </div>

    <div class="row">
      <div class="col-md-4 mb-3">
        <label class="form-label">Perfil</label>
        <select v-model="form.perfil" class="form-select" required>
          <option value="" disabled>Selecione...</option>
          <option value="admin">Administrador</option>
          <option value="medico">Médico</option>
          <option value="recepcionista">Recepcionista</option>
        </select>
      </div>

      <div class="col-md-4 mb-3" v-if="form.perfil === 'medico'">
        <label class="form-label">CRM</label>
        <input v-model="form.crm" type="text" class="form-control" />
      </div>

      <div class="col-md-4 mb-3" v-if="form.perfil === 'medico'">
        <label class="form-label">Especialidade</label>
        <input v-model="form.especialidade" type="text" class="form-control" />
      </div>
      <div class="col-md-4 mb-3" v-if="form.perfil === 'medico'">
        <label class="form-label">Horário de início de expediente</label>
        <input v-model="form.horario_inicio" type="text" class="form-control" />
      </div>
      <div class="col-md-4 mb-3" v-if="form.perfil === 'medico'">
        <label class="form-label">Horário de fim de expediente</label>
        <input v-model="form.horario_fim" type="text" class="form-control" />
      </div>

      <div class="col-md-12 mb-3" v-if="form.perfil === 'medico'">
        <label class="form-label d-block">Dias de Disponibilidade</label>

        <div class="form-check form-check-inline">
          <input
            class="form-check-input"
            type="checkbox"
            id="seg"
            :checked="form.dias_disponiveis.includes('seg')"
            @change="alterarDia('seg')"
          />
          <label class="form-check-label" for="seg">Segunda</label>
        </div>

        <div class="form-check form-check-inline">
          <input
            class="form-check-input"
            type="checkbox"
            id="ter"
            :checked="form.dias_disponiveis.includes('ter')"
            @change="alterarDia('ter')"
          />
          <label class="form-check-label" for="ter">Terça</label>
        </div>

        <div class="form-check form-check-inline">
          <input
            class="form-check-input"
            type="checkbox"
            id="qua"
            :checked="form.dias_disponiveis.includes('qua')"
            @change="alterarDia('qua')"
          />
          <label class="form-check-label" for="qua">Quarta</label>
        </div>

        <div class="form-check form-check-inline">
          <input
            class="form-check-input"
            type="checkbox"
            id="qui"
            :checked="form.dias_disponiveis.includes('qui')"
            @change="alterarDia('qui')"
          />
          <label class="form-check-label" for="qui">Quinta</label>
        </div>

        <div class="form-check form-check-inline">
          <input
            class="form-check-input"
            type="checkbox"
            id="sex"
            :checked="form.dias_disponiveis.includes('sex')"
            @change="alterarDia('sex')"
          />
          <label class="form-check-label" for="sex">Sexta</label>
        </div>
      </div>
    </div>
    <div class="d-flex gap-2">
      <button type="submit" class="btn btn-primary" :disabled="salvando">
        {{ salvando ? 'Salvando...' : 'Salvar' }}
      </button>
      <button type="button" class="btn btn-outline-secondary" @click="$emit('cancel')">
        Cancelar
      </button>
    </div>
  </form>
</template>

<script setup>
import { ref, watch, computed } from 'vue'

const props = defineProps({
  profissional: { type: Object, default: null },
  salvando: { type: Boolean, default: false },
})

const emit = defineEmits(['submit', 'cancel'])

const editando = computed(() => !!props.profissional)

const obterEstadoInicial = () => ({
  nome: '',
  email: '',
  senha: '',
  perfil: '',
  crm: '',
  especialidade: '',
  dias_disponiveis: '',
  horario_inicio: '',
  horario_fim: '',
})

const form = ref(obterEstadoInicial())

watch(
  () => props.profissional,
  (novoProfissional) => {
    if (novoProfissional) {
      form.value = {
        ...obterEstadoInicial(),
        ...novoProfissional,
        senha: '',
        dias_disponiveis: novoProfissional.dias_disponiveis || '',
      }
    } else {
      form.value = obterEstadoInicial()
    }
  },
  { immediate: true }
)


function alterarDia(dia) {

  let dias = form.value.dias_disponiveis
    ? form.value.dias_disponiveis.split(',')
    : []

  dias = dias
    .map(d => d.trim())
    .filter(Boolean)


  if (dias.includes(dia)) {
    dias = dias.filter(d => d !== dia)
  } else {
    dias.push(dia)
  }

  form.value.dias_disponiveis = dias.join(',')
}


function handleSubmit() {

  const dados = {
    ...form.value,
    dias_disponiveis: form.value.dias_disponiveis || ''
  }


  if (editando.value && !dados.senha) {
    delete dados.senha
  }

  emit('submit', dados)
}
</script>