<template>
  <form @submit.prevent="handleSubmit">
    <div class="row">
      <div class="col-md-8 mb-3">
        <label class="form-label">Nome</label>
        <input v-model="form.nome" type="text" class="form-control" required />
      </div>
      <div class="col-md-4 mb-3">
        <label class="form-label">CPF</label>
        <input v-model="form.cpf" type="text" class="form-control" required />
      </div>
    </div>

    <div class="row">
      <div class="col-md-4 mb-3">
        <label class="form-label">Data de Nascimento</label>
        <input v-model="form.data_de_nascimento" type="date" class="form-control" required />
      </div>
      <div class="col-md-4 mb-3">
        <label class="form-label">Telefone</label>
        <input v-model="form.telefone" type="text" class="form-control" />
      </div>
      <div class="col-md-4 mb-3">
        <label class="form-label">E-mail</label>
        <input v-model="form.email" type="email" class="form-control" />
      </div>
    </div>

    <div class="row">
      <div class="col-md-6 mb-3">
        <label class="form-label">Endereço</label>
        <input v-model="form.endereco" type="text" class="form-control" />
      </div>
      <div class="col-md-3 mb-3">
        <label class="form-label">Cidade</label>
        <input v-model="form.cidade" type="text" class="form-control" />
      </div>
      <div class="col-md-2 mb-3">
        <label class="form-label">Estado</label>
        <input v-model="form.estado" type="text" maxlength="2" class="form-control" />
      </div>
      <div class="col-md-1 mb-3">
        <label class="form-label">CEP</label>
        <input v-model="form.cep" type="text" class="form-control" />
      </div>
    </div>

    <div class="row">
      <div class="col-md-6 mb-3">
        <label class="form-label">Convênio</label>
        <input v-model="form.convenio" type="text" class="form-control" />
      </div>
      <div class="col-md-6 mb-3">
        <label class="form-label">Número do Convênio</label>
        <input v-model="form.numero_convenio" type="text" class="form-control" />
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
import { ref, watch } from 'vue'

const props = defineProps({
  paciente: { type: Object, default: null },
  salvando: { type: Boolean, default: false }
})

const emit = defineEmits(['submit', 'cancel'])

const obterEstadoInicial = () => ({
  nome: '',
  cpf: '',
  data_de_nascimento: '',
  telefone: '',
  email: '',
  endereco: '',
  cidade: '',
  estado: '',
  cep: '',
  convenio: '',
  numero_convenio: '',
 
})

const form = ref(obterEstadoInicial())

watch(() => props.paciente, (novoPaciente) => {
  if (novoPaciente) {
    form.value = { 
      ...obterEstadoInicial(), 
      ...novoPaciente 
    }
  } else {
    form.value = obterEstadoInicial()
  }
}, { immediate: true })

function handleSubmit() {
  emit('submit', { ...form.value })
}
</script>